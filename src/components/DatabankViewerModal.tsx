import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  ExternalLink,
  FileText,
  ListChecks,
  Lock,
  Search,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import type { AssetVaultSlotKey, CloudAssetsMap } from '../lib/assetVaultSlots';
import {
  buildCanonical119Checklist,
  downloadCardWithExactFilename,
  getChecklistAsset,
  isHiddenUnfilledSlot,
  resolveVaultBookPage,
  sortRewardsNaturally,
} from '../lib/box2Vault';
import {
  RelicVaultBackCoverSvg,
  RelicVaultCoverSvg,
  RelicVaultIntroSvg,
  SUBTERRANEAN_RELICS,
  SUBTERRANEAN_RELIC_ZONES,
  SubterraneanRelicSvg,
  type SubterraneanRelicDef,
} from '../lib/subterraneanRelics';
import { soundEngine } from '../lib/soundEngine';
import {
  REWARD_RARITIES,
  type Box2VaultState,
  type HorizonShipState,
  type RewardCardDoc,
  type RewardRarity,
} from '../types/horizon';

export type DatabankModalTab = 'ledger' | 'compendium' | 'relics';
export type ActiveBookModal = 'none' | 'compendium' | 'resonance_ledger' | 'relic_vault';
type ChecklistFilterMode = 'all' | 'unowned' | 'owned' | 'unlocked' | 'locked';

interface FlipPageItem {
  id: string;
  sectionLabel: string;
  title: string;
  subtitle: string;
  kind:
    | 'image'
    | 'collection_summary'
    | 'compendium_zone_grid'
    | 'relic_cover'
    | 'relic_intro'
    | 'relic_card'
    | 'relic_back_cover';
  dataUrl: string;
  fileName: string;
  pageNumber?: number;
  pageCards?: RewardCardDoc[];
  collectionUnlocked?: boolean;
  zoneCreatures?: Array<{
    slug: string;
    creatureName: string;
    dataUrl: string;
    unlocked: boolean;
  }>;
  relic?: SubterraneanRelicDef;
  relicUnlocked?: boolean;
}

interface DatabankViewerModalProps {
  open: boolean;
  activeBookModal?: ActiveBookModal;
  initialTab: DatabankModalTab;
  initialLedgerView?: 'pages' | 'checklist' | 'checklist_pdf';
  sandboxBypassLock?: boolean;
  showLedgerToScott?: boolean;
  showCompendiumToScott?: boolean;
  showRelicBookToScott?: boolean;
  shipState: HorizonShipState;
  vaultAssets: CloudAssetsMap;
  box2: Box2VaultState;
  hideUnfilled78And83?: boolean;
  onClose: () => void;
  onTogglePhysicalCollected?: (card: RewardCardDoc) => Promise<void> | void;
  onToggleRewardUnlocked?: (card: RewardCardDoc) => Promise<void> | void;
  onToggleRelicUnlocked?: (relicId: string) => Promise<void> | void;
  onTogglePrioritizeUnownedToys?: (next: boolean) => Promise<void> | void;
  onOpenCreatureLab?: () => void;
  hasBioScanVideo?: boolean;
  onPlayBioScanVideo?: () => void;
}

const COMPENDIUM_ZONE_DIVIDERS: Array<{
  slotKey: AssetVaultSlotKey;
  zoneNum: number;
  title: string;
  fileName: string;
  unlockKey?: 'abyssal' | 'nova' | 'geode' | 'vault';
}> = [
  {
    slotKey: 'glowfin_divider',
    zoneNum: 1,
    title: 'Zone 1 · Glowfin Lagoon Divider Sheet',
    fileName: '01 - Glowfin Lagoon Divider.jpg',
  },
  {
    slotKey: 'verdant_divider',
    zoneNum: 2,
    title: 'Zone 2 · Verdant Shoals Divider Sheet',
    fileName: '02 - Verdant Shoals Divider.jpg',
  },
  {
    slotKey: 'crystal_reef_divider',
    zoneNum: 3,
    title: 'Zone 3 · Crystal Reef Divider Sheet',
    fileName: '03 - Crystal Reef Divider.jpg',
  },
  {
    slotKey: 'tidecaller_divider',
    zoneNum: 4,
    title: "Zone 4 · Tidecaller's Sanctum Divider Sheet",
    fileName: '04 - Tidecallers Sanctum Divider.jpg',
  },
  {
    slotKey: 'shipyard_divider',
    zoneNum: 5,
    title: 'Zone 5 · Shipyard Sector Divider Sheet',
    fileName: '05 - Shipyard Sector Divider.jpg',
  },
  {
    slotKey: 'liminal_divider',
    zoneNum: 6,
    title: 'Zone 6 · Liminal Labyrinth Divider Sheet',
    fileName: '06 - Liminal Labyrinth Divider.jpg',
  },
  {
    slotKey: 'abyssal_divider',
    zoneNum: 7,
    title: 'Zone 7 · Abyssal Frontier Divider Sheet',
    fileName: '07 - Abyssal Frontier Divider.jpg',
    unlockKey: 'abyssal',
  },
  {
    slotKey: 'nova_gloom_divider',
    zoneNum: 8,
    title: 'Zone 8 · Nova Gloom Divider Sheet',
    fileName: '08 - Nova Gloom Divider.jpg',
    unlockKey: 'nova',
  },
  {
    slotKey: 'lucent_geode_divider',
    zoneNum: 9,
    title: 'Zone 9 · Lucent Geode Cavern Divider Sheet',
    fileName: '09 - Lucent Geode Divider.jpg',
    unlockKey: 'geode',
  },
  {
    slotKey: 'luminous_vault_divider',
    zoneNum: 10,
    title: 'Zone 10 · The Luminous Vault Divider Sheet',
    fileName: '10 - Luminous Vault Divider.jpg',
    unlockKey: 'vault',
  },
];

export const DatabankViewerModal: React.FC<DatabankViewerModalProps> = ({
  open,
  activeBookModal,
  initialTab,
  initialLedgerView = 'pages',
  sandboxBypassLock = false,
  showLedgerToScott,
  showCompendiumToScott,
  showRelicBookToScott,
  shipState,
  vaultAssets,
  box2,
  hideUnfilled78And83 = true,
  onClose,
  onTogglePhysicalCollected,
  onToggleRewardUnlocked,
  onToggleRelicUnlocked,
  onTogglePrioritizeUnownedToys,
}) => {
  const [activeTab, setActiveTab] = useState<DatabankModalTab>(initialTab);
  const [ledgerViewMode, setLedgerViewMode] = useState<'pages' | 'checklist' | 'checklist_pdf'>(
    initialLedgerView
  );
  const [rarityFilter, setRarityFilter] = useState<'All' | RewardRarity>('All');
  const [statusFilter, setStatusFilter] = useState<ChecklistFilterMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [pageIndex, setPageIndex] = useState(0);
  const [hideUnfilledSlots, setHideUnfilledSlots] = useState(hideUnfilled78And83);
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    setHideUnfilledSlots(hideUnfilled78And83);
  }, [hideUnfilled78And83]);

  const unlockedRewardSet = useMemo(
    () => new Set(shipState.unlockedRewardIds ?? []),
    [shipState.unlockedRewardIds]
  );
  const unlockedCreatureSet = useMemo(
    () => new Set(shipState.unlockedCreatureIds ?? []),
    [shipState.unlockedCreatureIds]
  );
  const unlockedRelicSet = useMemo(
    () => new Set(shipState.unlockedRelicIds ?? shipState.unlockedRelics ?? []),
    [shipState.unlockedRelicIds, shipState.unlockedRelics]
  );

  const rewardsEarnedCount = unlockedRewardSet.size;
  const isLedgerOpen =
    Boolean(sandboxBypassLock) ||
    Boolean(showLedgerToScott ?? (Boolean(shipState.ledgerUnlocked) || rewardsEarnedCount >= 1));
  const isCompendiumOpen =
    Boolean(sandboxBypassLock) ||
    Boolean(showCompendiumToScott ?? (shipState.compendiumUnlocked && shipState.streakDays >= 7));
  const isRelicVaultOpen =
    Boolean(sandboxBypassLock) ||
    Boolean(
      showRelicBookToScott ??
        (Boolean(shipState.relicBookUnlocked) ||
          (Boolean(shipState.novaGloomUnlocked) && unlockedRelicSet.size >= 1))
    );

  useEffect(() => {
    if (open) {
      const explicitTab: DatabankModalTab =
        activeBookModal === 'relic_vault'
          ? 'relics'
          : activeBookModal === 'compendium'
            ? 'compendium'
            : activeBookModal === 'resonance_ledger'
              ? 'ledger'
              : initialTab;
      // Strictly preserve the requested book modal — NEVER fall back from 'relics' to 'ledger'
      setActiveTab(explicitTab);
      setLedgerViewMode(initialLedgerView);
      setPageIndex(0);
    }
  }, [open, activeBookModal, initialTab, initialLedgerView]);

  const canonicalChecklist = useMemo(
    () =>
      buildCanonical119Checklist(box2.rewards)
        .filter((c) => !isHiddenUnfilledSlot(c.itemId, box2.rewards, hideUnfilledSlots))
        .map((c) => ({
          ...c,
          unlocked: sandboxBypassLock ? Boolean(c.dataUrl) : unlockedRewardSet.has(c.itemId),
        })),
    [box2.rewards, hideUnfilledSlots, unlockedRewardSet, sandboxBypassLock]
  );

  const filteredChecklist = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return canonicalChecklist.filter((card) => {
      if (rarityFilter !== 'All' && card.rarity !== rarityFilter) return false;
      if (statusFilter === 'unowned' && card.physicalCollected) return false;
      if (statusFilter === 'owned' && !card.physicalCollected) return false;
      if (statusFilter === 'unlocked' && !card.unlocked) return false;
      if (statusFilter === 'locked' && card.unlocked) return false;
      if (q) {
        const canRevealMeta =
          card.unlocked || Boolean(sandboxBypassLock) || Boolean(shipState.showFullChecklistNames);
        const hay = canRevealMeta
          ? `${card.itemId} ${card.title} ${card.rarity}`.toLowerCase()
          : `${card.itemId}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    canonicalChecklist,
    rarityFilter,
    statusFilter,
    searchQuery,
    sandboxBypassLock,
    shipState.showFullChecklistNames,
  ]);

  const checklistGroupedByPage = useMemo(() => {
    const map = new Map<number, RewardCardDoc[]>();
    filteredChecklist.forEach((card) => {
      const pg = Math.max(1, Math.min(23, card.pageNumber || 1));
      const list = map.get(pg) ?? [];
      list.push(card);
      map.set(pg, list);
    });
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [filteredChecklist]);

  const checklistAsset = useMemo(() => getChecklistAsset(box2.bookPages), [box2.bookPages]);

  // Convert base64 PDF data URL into Blob ObjectURL so Microsoft Edge renders inline PDFs cleanly without blocking
  useEffect(() => {
    if (
      !checklistAsset?.dataUrl ||
      !(checklistAsset.mimeType === 'application/pdf' || /\.pdf$/i.test(checklistAsset.fileName))
    ) {
      setPdfBlobUrl(null);
      return;
    }

    const src = checklistAsset.dataUrl;
    if (!src.startsWith('data:')) {
      setPdfBlobUrl(src);
      return;
    }

    let createdUrl: string | null = null;
    try {
      const commaIdx = src.indexOf(',');
      const b64 = commaIdx >= 0 ? src.slice(commaIdx + 1) : src;
      const binaryStr = window.atob(b64);
      const bytes = new Uint8Array(binaryStr.length);
      for (let i = 0; i < binaryStr.length; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: 'application/pdf' });
      createdUrl = URL.createObjectURL(blob);
      setPdfBlobUrl(createdUrl);
    } catch {
      setPdfBlobUrl(null);
    }

    return () => {
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [checklistAsset?.dataUrl, checklistAsset?.fileName, checklistAsset?.mimeType]);

  // Build In-App Self-Updating Resonance Capsule Ledger Sequential Flipbook:
  // Ledger Front Cover -> Ledger Intro Page -> 23 Collection Card Summary Pages -> All Unlocked Reward Cards (#001-119+) -> Ledger Back Cover
  const ledgerPages = useMemo<FlipPageItem[]>(() => {
    if (!isLedgerOpen) return [];
    const items: FlipPageItem[] = [];

    const front = box2.bookPages.ledger_front;
    if (front) {
      items.push({
        id: 'ledger_front',
        sectionLabel: 'Resonance Capsule Ledger · Cover',
        title: 'Resonance Capsule Ledger — Front Cover',
        subtitle: front.fileName,
        kind: 'image',
        dataUrl: front.dataUrl,
        fileName: front.fileName,
      });
    }

    const intro = box2.bookPages.ledger_intro;
    if (intro) {
      items.push({
        id: 'ledger_intro',
        sectionLabel: 'Resonance Capsule Ledger · Introduction',
        title: 'Aurelia Blue Resonance Intro Page',
        subtitle: intro.fileName,
        kind: 'image',
        dataUrl: intro.dataUrl,
        fileName: intro.fileName,
      });
    }

    // 23 Collection Card Summary Pages (in sequence, highlighting earned items)
    for (let pg = 1; pg <= 23; pg++) {
      const collectionPg = box2.collectionPages[pg];
      const pageCards = canonicalChecklist.filter((c) => c.pageNumber === pg);
      const earnedOnPage = pageCards.filter((c) => c.unlocked).length;

      items.push({
        id: `collection_summary_${pg}`,
        sectionLabel: `Collection Page ${String(pg).padStart(2, '0')} of 23 · ${earnedOnPage}/${pageCards.length} Earned`,
        title: `Collection Card Summary — Page ${String(pg).padStart(2, '0')}`,
        subtitle:
          collectionPg?.fileName || `Summary of Items on Page ${String(pg).padStart(2, '0')}`,
        kind: 'collection_summary',
        dataUrl: collectionPg?.dataUrl ?? '',
        fileName: collectionPg?.fileName || `Collection_Page_${String(pg).padStart(2, '0')}.jpg`,
        pageNumber: pg,
        pageCards,
        collectionUnlocked: Boolean(collectionPg?.unlocked),
      });
    }

    // All Unlocked Foodie Mini Brands Reward Cards in Canonical #001-#119 (+ extras) Order
    // Zero-Spoiler: in Scott's View, ONLY show reward cards explicitly in unlockedRewardSet
    const unlockedRewards = Object.values(box2.rewards)
      .filter((r) => Boolean(r.dataUrl) && (sandboxBypassLock || unlockedRewardSet.has(r.itemId)))
      .sort(sortRewardsNaturally);

    unlockedRewards.forEach((card) => {
      const exactFileName = card.originalFileName || card.fileName;
      items.push({
        id: `reward_${card.itemId}`,
        sectionLabel: `#${card.itemId} · ${card.rarity} · Page ${String(card.pageNumber).padStart(2, '0')}`,
        title: card.title,
        subtitle: exactFileName,
        kind: 'image',
        dataUrl: card.dataUrl,
        fileName: exactFileName,
      });
    });

    const back = box2.bookPages.ledger_back;
    if (back) {
      items.push({
        id: 'ledger_back',
        sectionLabel: 'Resonance Capsule Ledger · Back Cover',
        title: 'Resonance Capsule Ledger — Back Cover',
        subtitle: back.fileName,
        kind: 'image',
        dataUrl: back.dataUrl,
        fileName: back.fileName,
      });
    }

    return items;
  }, [isLedgerOpen, box2, canonicalChecklist, sandboxBypassLock, unlockedRewardSet]);

  // Build In-App Self-Updating Field Compendium Flipbook:
  // Compendium Front -> Compendium Intro -> Each Unlocked Zone's Clean Divider + Creatures (incl. ACT 24 authored) -> Compendium Back
  const compendiumPages = useMemo<FlipPageItem[]>(() => {
    if (!isCompendiumOpen) return [];
    const items: FlipPageItem[] = [];

    const front = box2.bookPages.compendium_front;
    if (front) {
      items.push({
        id: 'compendium_front',
        sectionLabel: 'Field Compendium · Cover',
        title: 'Aurelia Blue Field Compendium — Cover',
        subtitle: front.fileName,
        kind: 'image',
        dataUrl: front.dataUrl,
        fileName: front.fileName,
      });
    }

    const intro = box2.bookPages.compendium_intro;
    if (intro) {
      items.push({
        id: 'compendium_intro',
        sectionLabel: 'Field Compendium · Introductory Page',
        title: 'Field Compendium — Explorer Briefing',
        subtitle: intro.fileName,
        kind: 'image',
        dataUrl: intro.dataUrl,
        fileName: intro.fileName,
      });
    }

    const isZoneOpen = (unlockKey?: 'abyssal' | 'nova' | 'geode' | 'vault') => {
      if (!unlockKey) return true;
      if (sandboxBypassLock) return true;
      if (unlockKey === 'abyssal') return shipState.abyssalVisible;
      if (unlockKey === 'nova') return shipState.novaGloomUnlocked;
      if (unlockKey === 'geode') return shipState.lucentGeodeUnlocked;
      if (unlockKey === 'vault') return shipState.luminousVaultUnlocked;
      return false;
    };

    const effectiveProgramMasteryComplete = Boolean(
      shipState.programMasteryComplete ||
        shipState.finaleUnlocked ||
        shipState.act24GrandFinaleUnlocked
    );

    const allCreatures = Object.values(box2.creatures)
      .filter((c) => {
        // zypurium_initial is held in reserve solely inside the Archipelago Research Station lab bench
        if (c.slug === 'zypurium_initial') return false;
        if (!sandboxBypassLock) {
          if (!unlockedCreatureSet.has(c.slug)) return false;
          if (c.slug === 'zypurium_final') return effectiveProgramMasteryComplete;
          if (c.isSpoilerZypurium && !effectiveProgramMasteryComplete) return false;
          if (c.zoneNumber === 7 && !shipState.abyssalVisible) return false;
          if (c.zoneNumber === 8 && !shipState.novaGloomUnlocked) return false;
          if (c.zoneNumber === 9 && !shipState.lucentGeodeUnlocked) return false;
          if (c.zoneNumber === 10 && !shipState.luminousVaultUnlocked) return false;
        }
        return true;
      })
      .sort((a, b) => a.zoneNumber - b.zoneNumber || a.creatureName.localeCompare(b.creatureName));

    COMPENDIUM_ZONE_DIVIDERS.filter((div) => isZoneOpen(div.unlockKey)).forEach((div) => {
      const dividerDataUrl = vaultAssets[div.slotKey];
      if (dividerDataUrl) {
        items.push({
          id: `divider_${div.slotKey}`,
          sectionLabel: `Sector ${String(div.zoneNum).padStart(2, '0')} · Clean Zone Divider`,
          title: div.title,
          subtitle: 'Box 1 Clean Divider Archive',
          kind: 'image',
          dataUrl: dividerDataUrl,
          fileName: div.fileName,
        });
      }

      const zoneSlotCreatures = Object.values(box2.creatures)
        .filter((c) => {
          if (c.zoneNumber !== div.zoneNum) return false;
          if (c.slug === 'zypurium_initial') return false;
          if (!sandboxBypassLock) {
            if (c.slug === 'zypurium_final' && !effectiveProgramMasteryComplete) return false;
            if (c.isSpoilerZypurium && !effectiveProgramMasteryComplete) {
              return false;
            }
          }
          return true;
        })
        .sort((a, b) => a.creatureName.localeCompare(b.creatureName))
        .map((c) => ({
          slug: c.slug,
          creatureName: c.creatureName,
          dataUrl: c.dataUrl,
          unlocked: Boolean(sandboxBypassLock || unlockedCreatureSet.has(c.slug)),
        }));

      if (zoneSlotCreatures.length > 0) {
        items.push({
          id: `zone_grid_${div.zoneNum}`,
          sectionLabel: `Zone ${String(div.zoneNum).padStart(2, '0')} · Fauna Dossier Registry`,
          title: div.title.replace(' Divider Sheet', ' · Fauna Dossiers'),
          subtitle: `${zoneSlotCreatures.filter((c) => c.unlocked).length}/${zoneSlotCreatures.length} Scanned`,
          kind: 'compendium_zone_grid',
          dataUrl: '',
          fileName: '',
          zoneCreatures: zoneSlotCreatures,
        });
      }

      allCreatures
        .filter((c) => c.zoneNumber === div.zoneNum)
        .forEach((c) => {
          items.push({
            id: `creature_${c.slug}`,
            sectionLabel: `Zone ${c.zoneNumber} Fauna Dossier${
              c.lockedNoRevision ? ' · Explorer Authored' : ''
            }`,
            title: c.creatureName,
            subtitle: c.fileName,
            kind: 'image',
            dataUrl: c.dataUrl,
            fileName: c.fileName,
          });
        });
    });

    if (effectiveProgramMasteryComplete || sandboxBypassLock) {
      const horizonDiv = vaultAssets.ss_horizon_divider;
      if (horizonDiv) {
        items.push({
          id: 'divider_ss_horizon_finale',
          sectionLabel: 'Program Mastery Finale · S.S. Horizon Divider Sheet',
          title: 'S.S. Horizon · Endgame Compendium Divider',
          subtitle: 'Box 1 Canonical Divider Vault',
          kind: 'image',
          dataUrl: horizonDiv,
          fileName: '00 - SS Horizon Divider.jpg',
        });
      }

      const zypFinal =
        allCreatures.find((c) => c.slug === 'zypurium_final') ??
        box2.creatures.zypurium_final;
      if (zypFinal && (sandboxBypassLock || unlockedCreatureSet.has(zypFinal.slug) || effectiveProgramMasteryComplete)) {
        items.push({
          id: `creature_${zypFinal.slug}`,
          sectionLabel: 'Program Mastery Finale · Zypurium Complete Entry',
          title: zypFinal.creatureName,
          subtitle: zypFinal.fileName,
          kind: 'image',
          dataUrl: zypFinal.dataUrl,
          fileName: zypFinal.fileName,
        });
      }

      allCreatures
        .filter(
          (c) =>
            c.isSpoilerZypurium &&
            c.slug !== 'zypurium_initial' &&
            c.slug !== 'zypurium_final'
        )
        .forEach((c) => {
          items.push({
            id: `creature_${c.slug}`,
            sectionLabel: 'Program Mastery Finale Archive',
            title: c.creatureName,
            subtitle: c.fileName,
            kind: 'image',
            dataUrl: c.dataUrl,
            fileName: c.fileName,
          });
        });
    }

    const back = box2.bookPages.compendium_back;
    if (back) {
      items.push({
        id: 'compendium_back',
        sectionLabel: 'Field Compendium · Back Cover',
        title: 'Aurelia Blue Field Compendium — Back Cover',
        subtitle: back.fileName,
        kind: 'image',
        dataUrl: back.dataUrl,
        fileName: back.fileName,
      });
    }

    return items;
  }, [
    isCompendiumOpen,
    sandboxBypassLock,
    unlockedCreatureSet,
    shipState.abyssalVisible,
    shipState.novaGloomUnlocked,
    shipState.lucentGeodeUnlocked,
    shipState.luminousVaultUnlocked,
    shipState.programMasteryComplete,
    shipState.finaleUnlocked,
    shipState.act24GrandFinaleUnlocked,
    box2,
    vaultAssets,
  ]);

  // Build Book 3: In-App Self-Updating Subterranean Relic & Artifact Vault Flipbook
  // Cover -> Intro -> Zone 8 (Nova Gloom + #S01-#S06) -> Zone 9 (Lucent Geode + #S07-#S12) -> Zone 10 (Luminous Vault + #S13-#S18) -> Optional Back Cover
  const relicPages = useMemo<FlipPageItem[]>(() => {
    if (!isRelicVaultOpen) return [];
    const items: FlipPageItem[] = [];

    const relicFront = resolveVaultBookPage(box2.bookPages, 'vault_cover');
    items.push({
      id: 'vault_cover',
      sectionLabel: 'Book 3 · Ancient Subterranean Vault · Front Cover',
      title: 'Subterranean Relic & Artifact Vault',
      subtitle: relicFront?.fileName || '18 Deep-Crust Fossils, Shells, Crystals, Gems & Alien Relics',
      kind: 'relic_cover',
      dataUrl: relicFront?.dataUrl || '',
      fileName: relicFront?.fileName || 'Subterranean_Relic_Vault_Cover.jpg',
    });

    const relicIntro = resolveVaultBookPage(box2.bookPages, 'vault_intro');
    items.push({
      id: 'vault_intro',
      sectionLabel: 'Book 3 · Precursor Archaeological Briefing · Intro',
      title: 'Sub-Crust Geological & Precursor Index',
      subtitle: relicIntro?.fileName || 'Three Abyssal Depth Stratum Classifications (2,500 ft – 6,000 ft)',
      kind: 'relic_intro',
      dataUrl: relicIntro?.dataUrl || '',
      fileName: relicIntro?.fileName || 'Subterranean_Relic_Vault_Intro.jpg',
    });

    const zoneDividerMap: Record<'novaGloom' | 'lucentGeode' | 'luminousVault', AssetVaultSlotKey> = {
      novaGloom: 'nova_gloom_divider',
      lucentGeode: 'lucent_geode_divider',
      luminousVault: 'luminous_vault_divider',
    };

    SUBTERRANEAN_RELIC_ZONES.forEach((zoneMeta) => {
      const zoneOpen =
        Boolean(sandboxBypassLock) ||
        (zoneMeta.zoneId === 'novaGloom' && shipState.novaGloomUnlocked) ||
        (zoneMeta.zoneId === 'lucentGeode' && shipState.lucentGeodeUnlocked) ||
        (zoneMeta.zoneId === 'luminousVault' && shipState.luminousVaultUnlocked);

      if (!zoneOpen) return;

      const divSlotKey = zoneDividerMap[zoneMeta.zoneId];
      const divDataUrl = vaultAssets[divSlotKey];
      if (divDataUrl) {
        items.push({
          id: `relic_divider_${zoneMeta.zoneId}`,
          sectionLabel: `${zoneMeta.title} (${zoneMeta.depthLabel}) · Chamber Divider`,
          title: `${zoneMeta.title} — ${zoneMeta.subtitle}`,
          subtitle: 'Box 1 Subterranean Divider Sheet',
          kind: 'image',
          dataUrl: divDataUrl,
          fileName: `${zoneMeta.zoneNumber} - ${zoneMeta.title} Divider.jpg`,
        });
      }

      SUBTERRANEAN_RELICS.filter((r) => r.zoneId === zoneMeta.zoneId).forEach((relic) => {
        const customBookPage = box2.bookPages[relic.bookSlotKey];
        const isRecovered = unlockedRelicSet.has(relic.id);
        items.push({
          id: `relic_card_${relic.id}`,
          sectionLabel: `${relic.code} · ${
            isRecovered || sandboxBypassLock ? `${relic.category} · ${relic.depthLabel} · RECOVERED` : 'SIGNAL ENCRYPTED'
          }`,
          title: isRecovered || sandboxBypassLock ? relic.name : `[ SIGNAL ENCRYPTED · ${relic.code} ]`,
          subtitle:
            isRecovered || sandboxBypassLock
              ? customBookPage?.fileName || `${relic.zoneTitle} · ${relic.composition}`
              : 'Sub-crust artifact signal awaiting excavation',
          kind: 'relic_card',
          dataUrl: customBookPage?.dataUrl || '',
          fileName: customBookPage?.fileName || `${relic.code}_${relic.name.replace(/[^a-z0-9]+/gi, '_')}.jpg`,
          relic,
          relicUnlocked: isRecovered,
        });
      });
    });

    const relicBack = resolveVaultBookPage(box2.bookPages, 'vault_back_cover');
    items.push({
      id: 'vault_back_cover',
      sectionLabel: 'Book 3 · Ancient Subterranean Vault · Back Seal',
      title: 'Subterranean Relic & Artifact Vault — Back Seal',
      subtitle: relicBack?.fileName || 'Sealed Precursor Specimen Registry',
      kind: 'relic_back_cover',
      dataUrl: relicBack?.dataUrl || '',
      fileName: relicBack?.fileName || 'Subterranean_Relic_Vault_Back_Cover.jpg',
    });

    return items;
  }, [
    isRelicVaultOpen,
    sandboxBypassLock,
    shipState.novaGloomUnlocked,
    shipState.lucentGeodeUnlocked,
    shipState.luminousVaultUnlocked,
    box2.bookPages,
    vaultAssets,
    unlockedRelicSet,
  ]);

  const effectiveTab: DatabankModalTab =
    activeBookModal === 'relic_vault'
      ? 'relics'
      : activeBookModal === 'compendium'
        ? 'compendium'
        : activeBookModal === 'resonance_ledger'
          ? 'ledger'
          : activeTab;

  const activePages =
    effectiveTab === 'ledger'
      ? ledgerPages
      : effectiveTab === 'compendium'
      ? compendiumPages
      : relicPages;
  const safeIndex = activePages.length > 0 ? Math.min(pageIndex, activePages.length - 1) : 0;
  const currentItem = activePages[safeIndex] ?? null;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        setPageIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'ArrowRight') {
        setPageIndex((prev) => Math.min(Math.max(0, activePages.length - 1), prev + 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, activePages.length, onClose]);

  if (!open) return null;

  const unlockedRewardCount = canonicalChecklist.filter((r) => r.unlocked).length;
  const physicalOwnedCount = canonicalChecklist.filter((r) => r.physicalCollected).length;
  const totalRewardTarget = canonicalChecklist.length;

  const isAncientVault = effectiveTab === 'relics';
  const showAllBookTabs = !activeBookModal || activeBookModal === 'none';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/92 p-3 sm:p-5 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={isAncientVault ? 'Subterranean Relic & Artifact Vault Tome' : 'Ship Databank Flip-Viewer'}
    >
      <div
        className={`flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border-2 ${
          isAncientVault
            ? 'border-amber-500/75 bg-[#07090e] shadow-[0_0_90px_rgba(217,119,6,0.38),inset_0_0_50px_rgba(180,83,9,0.16)]'
            : 'border-cyan-400/45 bg-[#091224] shadow-[0_0_50px_rgba(0,240,255,0.2)]'
        }`}
      >
        {/* Top Bar */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5 ${
            isAncientVault
              ? 'border-amber-500/45 bg-gradient-to-r from-[#0a0c13] via-[#120e09] to-[#0a0c13]'
              : 'border-slate-800 bg-slate-950/90'
          }`}
        >
          <div className="flex flex-wrap items-center gap-2">
            {showAllBookTabs ? (
              <>
                {isLedgerOpen ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setActiveTab('ledger');
                      setPageIndex(0);
                    }}
                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-1.5 font-display text-xs font-bold uppercase tracking-wider transition-colors ${
                      effectiveTab === 'ledger'
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                        : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Resonance Capsule Ledger</span>
                    <span className="font-mono text-[11px] opacity-85 tabular-nums">
                      ({unlockedRewardCount}/{totalRewardTarget})
                    </span>
                  </button>
                ) : (
                  <span className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/90 px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Lock className="h-3.5 w-3.5" />
                    <span>[ CAPSULE SLOT SEALED ]</span>
                  </span>
                )}

                {isCompendiumOpen ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setActiveTab('compendium');
                      setPageIndex(0);
                    }}
                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-1.5 font-display text-xs font-bold uppercase tracking-wider transition-colors ${
                      effectiveTab === 'compendium'
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                        : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Compass className="h-3.5 w-3.5" />
                    <span>Field Compendium</span>
                  </button>
                ) : (
                  <span className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/90 px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Lock className="h-3.5 w-3.5" />
                    <span>[ SIGNAL ENCRYPTED ]</span>
                  </span>
                )}

                {isRelicVaultOpen ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setActiveTab('relics');
                      setPageIndex(0);
                    }}
                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-1.5 font-serif text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors ${
                      isAncientVault
                        ? 'border-amber-500/75 bg-amber-950/35 text-amber-100 shadow-[0_0_20px_rgba(245,158,11,0.22)]'
                        : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Sparkles className="h-4 w-4 text-amber-300" />
                    <span>Subterranean Relic &amp; Artifact Vault</span>
                    <span className="font-mono text-[11px] text-cyan-300 tabular-nums">
                      ({unlockedRelicSet.size}/18)
                    </span>
                  </button>
                ) : (
                  <span className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/90 px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Lock className="h-3.5 w-3.5" />
                    <span>[ SIGNAL ENCRYPTED ]</span>
                  </span>
                )}
              </>
            ) : (
              <>
                {effectiveTab === 'ledger' && (
                  <div className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-cyan-400/55 bg-cyan-500/15 px-3.5 py-1.5 font-display text-xs font-bold uppercase tracking-wider text-cyan-100">
                    {isLedgerOpen ? (
                      <>
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Resonance Capsule Ledger</span>
                        <span className="font-mono text-[11px] opacity-85 tabular-nums">
                          ({unlockedRewardCount}/{totalRewardTarget})
                        </span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-3.5 w-3.5 text-slate-400" />
                        <span className="font-mono text-slate-300">[ CAPSULE SLOT SEALED ]</span>
                      </>
                    )}
                  </div>
                )}

                {effectiveTab === 'compendium' && (
                  <div className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-emerald-400/55 bg-emerald-500/15 px-3.5 py-1.5 font-display text-xs font-bold uppercase tracking-wider text-emerald-100">
                    {isCompendiumOpen ? (
                      <>
                        <Compass className="h-3.5 w-3.5" />
                        <span>Field Compendium</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-3.5 w-3.5 text-slate-400" />
                        <span className="font-mono text-slate-300">[ SIGNAL ENCRYPTED ]</span>
                      </>
                    )}
                  </div>
                )}

                {effectiveTab === 'relics' && (
                  <div className="inline-flex min-h-[40px] items-center gap-2.5 rounded-lg border border-amber-500/75 bg-amber-950/35 px-4 py-1.5 font-serif text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-100 shadow-[0_0_20px_rgba(245,158,11,0.22)]">
                    {isRelicVaultOpen ? (
                      <>
                        <Sparkles className="h-4 w-4 text-amber-300" />
                        <span>Subterranean Relic &amp; Artifact Vault</span>
                        <span className="rounded border border-cyan-400/50 bg-cyan-500/15 px-2 py-0.5 font-mono text-[11px] text-cyan-200 tabular-nums">
                          {unlockedRelicSet.size}/18 RECOVERED
                        </span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-4 w-4 text-slate-400" />
                        <span className="font-mono text-xs text-slate-300">[ SIGNAL ENCRYPTED ]</span>
                      </>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {effectiveTab === 'ledger' && (
              <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900 p-0.5 mr-1">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setLedgerViewMode('pages');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                    ledgerViewMode === 'pages'
                      ? 'bg-cyan-500/25 text-cyan-100'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Flip Pages</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setLedgerViewMode('checklist');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                    ledgerViewMode === 'checklist'
                      ? 'bg-cyan-500/25 text-cyan-100'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <ListChecks className="h-3.5 w-3.5" />
                  <span>119 Capsule Checklist</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setLedgerViewMode('checklist_pdf');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                    ledgerViewMode === 'checklist_pdf'
                      ? 'bg-cyan-500/25 text-cyan-100'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Checklist PDF</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onClose();
              }}
              aria-label="Close Databank Viewer"
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {effectiveTab === 'ledger' && ledgerViewMode === 'checklist_pdf' ? (
            <div className="space-y-4">
              {checklistAsset ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-500/35 bg-slate-950/90 px-4 py-3">
                    <div>
                      <p className="font-mono text-xs font-bold text-cyan-200">
                        Foodie Mini Brands Series 2 Checklist PDF
                      </p>
                      <p className="font-mono text-[11px] text-slate-400">
                        {checklistAsset.fileName}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {(checklistAsset.mimeType === 'application/pdf' ||
                        /\.pdf$/i.test(checklistAsset.fileName)) &&
                        (pdfBlobUrl || checklistAsset.dataUrl) && (
                          <a
                            href={pdfBlobUrl ?? checklistAsset.dataUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => soundEngine.playUiClick()}
                            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-amber-400/65 bg-amber-500/20 px-4 text-xs font-bold uppercase tracking-wider text-amber-100 hover:bg-amber-500/30"
                          >
                            <ExternalLink className="h-4 w-4" />
                            <span>[ ↗ Open Checklist PDF in Full Tab ]</span>
                          </a>
                        )}
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          void downloadCardWithExactFilename(
                            checklistAsset.dataUrl,
                            checklistAsset.fileName
                          );
                        }}
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-4 text-xs font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30"
                      >
                        <Download className="h-4 w-4" />
                        <span>Download PDF / Sheet</span>
                      </button>
                    </div>
                  </div>
                  <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-700/80 bg-black">
                    {checklistAsset.mimeType === 'application/pdf' ||
                    /\.pdf$/i.test(checklistAsset.fileName) ? (
                      <iframe
                        title={checklistAsset.fileName}
                        src={pdfBlobUrl ?? checklistAsset.dataUrl}
                        className="h-full w-full bg-slate-950"
                      />
                    ) : (
                      <img
                        src={checklistAsset.dataUrl}
                        alt={checklistAsset.fileName}
                        className="h-full w-full object-contain opacity-100"
                      />
                    )}
                  </div>
                </>
              ) : (
                <div className="flex aspect-video w-full flex-col items-center justify-center rounded-xl border border-slate-800 bg-slate-950/75 p-6 text-center">
                  <FileText className="h-10 w-10 text-slate-600" />
                  <p className="mt-3 font-display text-base font-semibold text-slate-200">
                    Checklist PDF Not Uploaded Yet
                  </p>
                  <p className="mt-1 max-w-md text-xs text-slate-400">
                    Upload the Foodie_S2_Checklist.pdf file inside Chief Engineer Bay (PIN: 2027) → Box 2C to view or download it offline anytime. Meanwhile, use the interactive 119 Capsule Checklist tab!
                  </p>
                </div>
              )}
            </div>
          ) : effectiveTab === 'ledger' && ledgerViewMode === 'checklist' ? (
            <div className="space-y-4">
              {/* Top Interactive Checklist Controls */}
              <div className="rounded-xl border border-cyan-500/30 bg-slate-950/80 p-4 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-cyan-200 uppercase tracking-wider">
                      Scott&apos;s Self-Managed 119 Resonance Checklist
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Toggle both digital S.S. Horizon unlocks and physical Mini Brand toys you already own!
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums">
                    <span className="text-cyan-200 px-2.5 py-1 rounded bg-cyan-950/50 border border-cyan-500/35">
                      App Unlocked: {unlockedRewardCount}/{totalRewardTarget}
                    </span>
                    <span className="text-amber-200 px-2.5 py-1 rounded bg-amber-950/50 border border-amber-500/35">
                      Physical Owned: {physicalOwnedCount}/{totalRewardTarget}
                    </span>
                  </div>
                </div>

                {/* Search + Prioritize Toggle + Filters */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by # (e.g. 042) or toy name..."
                      className="w-full min-h-[38px] rounded-lg border border-slate-700 bg-slate-900 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <select
                    value={rarityFilter}
                    onChange={(e) => setRarityFilter(e.target.value as 'All' | RewardRarity)}
                    className="min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 font-mono text-xs text-slate-200"
                  >
                    <option value="All">All Rarities</option>
                    {REWARD_RARITIES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'all', label: `All (${totalRewardTarget})` },
                        { id: 'unowned', label: 'Needs Ownership' },
                        { id: 'owned', label: 'Physical Owned' },
                        { id: 'unlocked', label: 'App Unlocked' },
                        { id: 'locked', label: 'App Locked' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          setStatusFilter(f.id);
                        }}
                        className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                          statusFilter === f.id
                            ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                            : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs text-slate-200 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={hideUnfilledSlots}
                        onChange={(e) => {
                          soundEngine.playUiClick();
                          setHideUnfilledSlots(e.target.checked);
                        }}
                        className="h-4 w-4 accent-cyan-400"
                      />
                      <span className="font-mono text-[11px] font-semibold">
                        Hide Unfilled (#078, #083)
                      </span>
                    </label>
                    {onTogglePrioritizeUnownedToys && (
                      <label className="flex items-center gap-2.5 rounded-lg border border-amber-400/45 bg-amber-950/25 px-3 py-1.5 text-xs text-amber-100 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={shipState.prioritizeUnownedToys}
                          onChange={(e) => {
                            soundEngine.playUiClick();
                            void onTogglePrioritizeUnownedToys(e.target.checked);
                          }}
                          className="h-4 w-4 accent-amber-400"
                        />
                        <span className="font-mono text-[11px] font-semibold">
                          Prioritize Unowned Physical Toys on New Draws
                        </span>
                      </label>
                    )}
                  </div>
                </div>
              </div>

              {checklistGroupedByPage.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-8 text-center text-xs text-slate-400 font-mono">
                  No matching checklist items found. Try clearing the search box or filter!
                </div>
              ) : (
                <div className="space-y-4">
                  {checklistGroupedByPage.map(([pg, cards]) => (
                    <div
                      key={pg}
                      className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <span className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-300">
                          Collection Page {String(pg).padStart(2, '0')}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                          {cards.filter((c) => c.unlocked).length}/{cards.length} Unlocked ·{' '}
                          {cards.filter((c) => c.physicalCollected).length}/{cards.length} Owned
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {cards.map((card) => {
                          const hasArtwork = Boolean(card.dataUrl);
                          const revealSlotDetails =
                            card.unlocked ||
                            Boolean(sandboxBypassLock) ||
                            Boolean(shipState.showFullChecklistNames);

                          if (!revealSlotDetails) {
                            return (
                              <div
                                key={card.itemId}
                                className="rounded-lg border border-slate-800 bg-slate-950/90 p-3 flex items-center justify-between gap-3"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className="w-14 h-9 rounded border border-slate-800 bg-slate-950 flex items-center justify-center shrink-0">
                                    <Lock className="w-3.5 h-3.5 text-slate-500" />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="font-mono text-xs font-bold text-slate-200">
                                      #{card.itemId}
                                    </p>
                                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                      CAPSULE SLOT SEALED
                                    </p>
                                  </div>
                                </div>
                              </div>
                            );
                          }

                          return (
                            <div
                              key={card.itemId}
                              className={`rounded-lg border p-3 flex items-center justify-between gap-3 ${
                                card.unlocked
                                  ? 'border-cyan-500/40 bg-slate-900/85'
                                  : 'border-slate-800 bg-slate-900/50'
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                {card.unlocked && hasArtwork ? (
                                  <img
                                    src={card.dataUrl}
                                    alt={card.title}
                                    className="w-14 h-9 rounded object-cover border border-cyan-500/40 shrink-0 bg-black opacity-100"
                                  />
                                ) : (
                                  <div className="w-14 h-9 rounded border border-slate-800 bg-slate-950 flex items-center justify-center shrink-0">
                                    <Lock className="w-3.5 h-3.5 text-slate-500" />
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <p className="font-mono text-xs font-bold text-slate-100 truncate">
                                    #{card.itemId} {card.title}
                                  </p>
                                  <p className="font-mono text-[10px] text-slate-400">
                                    {card.rarity}
                                    {!hasArtwork ? ' · Checklist Slot' : ''}
                                  </p>
                                </div>
                              </div>

                              {/* TWO Clickable Checkboxes on Every Card */}
                              <div className="flex flex-col items-end gap-1.5 shrink-0">
                                {onToggleRewardUnlocked ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      soundEngine.playUiClick();
                                      void onToggleRewardUnlocked(card);
                                    }}
                                    className={`inline-flex items-center gap-1.5 rounded px-2 py-1 font-mono text-[10px] border transition-colors ${
                                      card.unlocked
                                        ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100'
                                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400/60'
                                    }`}
                                  >
                                    {card.unlocked ? (
                                      <CheckSquare className="w-3 h-3 text-emerald-300" />
                                    ) : (
                                      <Square className="w-3 h-3 text-slate-500" />
                                    )}
                                    <span>Unlocked in S.S. Horizon</span>
                                  </button>
                                ) : (
                                  <span
                                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[10px] border ${
                                      card.unlocked
                                        ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                                        : 'border-slate-700 bg-slate-900 text-slate-500'
                                    }`}
                                  >
                                    {card.unlocked ? '[✓] Unlocked in S.S. Horizon' : '[ ] Locked'}
                                  </span>
                                )}

                                {onTogglePhysicalCollected && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      soundEngine.playUiClick();
                                      void onTogglePhysicalCollected(card);
                                    }}
                                    className={`inline-flex items-center gap-1.5 rounded px-2 py-1 font-mono text-[10px] border transition-colors ${
                                      card.physicalCollected
                                        ? 'border-amber-400/65 bg-amber-500/25 text-amber-100'
                                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-400/60'
                                    }`}
                                  >
                                    {card.physicalCollected ? (
                                      <CheckSquare className="w-3 h-3 text-amber-300" />
                                    ) : (
                                      <Square className="w-3 h-3 text-slate-500" />
                                    )}
                                    <span>I Own This Physical Toy</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : effectiveTab === 'relics' && !isRelicVaultOpen ? (
            <div className="relative flex aspect-video w-full flex-col items-center justify-center rounded-xl border-2 border-slate-800 bg-[#07090e] p-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-slate-700 bg-slate-950 text-slate-400">
                <Lock className="h-7 w-7" />
              </div>
              <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.26em] text-slate-400">
                ARCHIVE TELEMETRY
              </p>
              <h3 className="mt-1 font-mono text-lg sm:text-xl font-bold text-slate-200">
                [ SIGNAL ENCRYPTED ]
              </h3>
              <p className="mt-2 max-w-md text-xs text-slate-400 leading-relaxed">
                Deep telemetry encrypted. Pending bridge authorization.
              </p>
            </div>
          ) : !currentItem ? (
            <div className="flex aspect-video w-full flex-col items-center justify-center rounded-xl border border-slate-800 bg-slate-950/75 p-6 text-center">
              <BookOpen className="h-10 w-10 text-slate-600" />
              <p className="mt-3 font-display text-base font-semibold text-slate-200">
                No Unlocked Pages Loaded Yet
              </p>
              <p className="mt-1 max-w-md text-xs text-slate-400">
                Upload Box 1 &amp; Box 2 Ledger, Compendium, and Reward assets in Chief Engineer Bay (PIN:
                2027) to inspect unlocked pages here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* 16:9 Flipbook Page Viewport (Full 100% Brightness for Artwork) */}
              <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-700/80 bg-[#050d1d]">
                {currentItem.kind === 'collection_summary' ? (
                  currentItem.dataUrl && (currentItem.collectionUnlocked || shipState.showFullChecklistNames) ? (
                    <img
                      src={currentItem.dataUrl}
                      alt={currentItem.title}
                      className="h-full w-full object-contain opacity-100"
                    />
                  ) : (
                    /* Dynamic Self-Updating Collection Page 01-23 Summary Grid Highlighting Earned Items */
                    <div className="flex h-full w-full flex-col justify-between p-5 sm:p-7 bg-[radial-gradient(circle_at_top_right,rgba(6,182,212,0.16),transparent_60%),#050e1f]">
                      <div className="flex items-center justify-between border-b border-cyan-500/30 pb-3">
                        <div>
                          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-cyan-300">
                            Resonance Capsule Ledger · Summary Page{' '}
                            {String(currentItem.pageNumber ?? 1).padStart(2, '0')} / 23
                          </p>
                          <h3 className="mt-0.5 font-display text-lg sm:text-xl font-bold text-white">
                            {currentItem.title}
                          </h3>
                        </div>
                        <div className="rounded-lg border border-cyan-400/45 bg-cyan-950/50 px-3 py-1.5 font-mono text-xs font-bold text-cyan-200 tabular-nums">
                          {(currentItem.pageCards ?? []).filter((c) => c.unlocked).length} /{' '}
                          {(currentItem.pageCards ?? []).length} EARNED
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-auto py-3">
                        {(currentItem.pageCards ?? []).map((c) => {
                          const revealSummaryCard =
                            c.unlocked ||
                            Boolean(sandboxBypassLock) ||
                            Boolean(shipState.showFullChecklistNames);

                          if (!revealSummaryCard) {
                            return (
                              <div
                                key={c.itemId}
                                className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5 flex items-center gap-2.5"
                              >
                                <div className="h-12 w-16 rounded border border-slate-800 bg-slate-950 flex items-center justify-center shrink-0">
                                  <Lock className="h-4 w-4 text-slate-600" />
                                </div>
                                <div className="min-w-0">
                                  <p className="font-mono text-[11px] font-bold text-slate-200 truncate">
                                    #{c.itemId}
                                  </p>
                                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                    CAPSULE SLOT SEALED
                                  </p>
                                </div>
                              </div>
                            );
                          }

                          return (
                            <div
                              key={c.itemId}
                              className={`rounded-xl border p-2.5 flex items-center gap-2.5 ${
                                c.unlocked
                                  ? 'border-cyan-400/65 bg-cyan-950/35 shadow-[0_0_16px_rgba(92,225,230,0.18)]'
                                  : 'border-slate-800 bg-slate-950/70'
                              }`}
                            >
                              {c.unlocked && c.dataUrl ? (
                                <img
                                  src={c.dataUrl}
                                  alt={c.title}
                                  className="h-12 w-16 rounded object-cover border border-cyan-400/50 shrink-0 opacity-100"
                                />
                              ) : (
                                <div className="h-12 w-16 rounded border border-slate-800 bg-slate-900 flex items-center justify-center shrink-0">
                                  <Lock className="h-4 w-4 text-slate-600" />
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="font-mono text-[11px] font-bold text-white truncate">
                                  #{c.itemId}
                                </p>
                                <p className="text-[11px] text-slate-300 truncate">{c.title}</p>
                                <p className="font-mono text-[9px] text-cyan-300">
                                  {c.physicalCollected ? 'Physical Owned' : c.rarity}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <p className="font-mono text-[10px] text-slate-400 text-center">
                        Unlock all items on Page {String(currentItem.pageNumber ?? 1).padStart(2, '0')} to reveal its full Collector Bonus Artwork!
                      </p>
                    </div>
                  )
                ) : currentItem.kind === 'compendium_zone_grid' ? (
                  <div className="flex h-full w-full flex-col justify-between overflow-y-auto p-5 sm:p-7 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.14),transparent_60%),#050e1f]">
                    <div className="flex items-center justify-between border-b border-emerald-500/30 pb-3">
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-emerald-300">
                          {currentItem.sectionLabel}
                        </p>
                        <h3 className="mt-0.5 font-display text-lg sm:text-xl font-bold text-white">
                          {currentItem.title}
                        </h3>
                      </div>
                      <div className="rounded-lg border border-emerald-400/45 bg-emerald-950/50 px-3 py-1.5 font-mono text-xs font-bold text-emerald-200 tabular-nums">
                        {currentItem.subtitle}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-auto py-3">
                      {(currentItem.zoneCreatures ?? []).map((c) =>
                        c.unlocked ? (
                          <div
                            key={c.slug}
                            className="rounded-xl border border-emerald-400/55 bg-emerald-950/30 p-2.5 flex items-center gap-2.5 shadow-[0_0_16px_rgba(16,185,129,0.16)]"
                          >
                            {c.dataUrl ? (
                              <img
                                src={c.dataUrl}
                                alt={c.creatureName}
                                className="h-12 w-16 rounded object-cover border border-emerald-400/50 shrink-0 opacity-100"
                              />
                            ) : (
                              <div className="h-12 w-16 rounded border border-emerald-500/40 bg-emerald-950/50 flex items-center justify-center shrink-0">
                                <Compass className="h-4 w-4 text-emerald-300" />
                              </div>
                            )}
                            <p className="min-w-0 text-xs font-bold text-emerald-50 truncate">
                              {c.creatureName}
                            </p>
                          </div>
                        ) : (
                          <div
                            key={c.slug}
                            className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5 flex items-center gap-2.5"
                          >
                            <div className="h-12 w-16 rounded border border-slate-800 bg-slate-950 flex items-center justify-center shrink-0">
                              <Lock className="h-4 w-4 text-slate-600" />
                            </div>
                            <p className="min-w-0 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                              UNSCANNED SIGNAL
                            </p>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                ) : currentItem.kind === 'relic_cover' ? (
                  currentItem.dataUrl ? (
                    <img
                      src={currentItem.dataUrl}
                      alt={currentItem.title}
                      className="h-full w-full object-cover bg-[#07090e] opacity-100"
                    />
                  ) : (
                    <RelicVaultCoverSvg />
                  )
                ) : currentItem.kind === 'relic_intro' ? (
                  currentItem.dataUrl ? (
                    <img
                      src={currentItem.dataUrl}
                      alt={currentItem.title}
                      className="h-full w-full object-cover bg-[#07090e] opacity-100"
                    />
                  ) : (
                    <RelicVaultIntroSvg unlockedCount={unlockedRelicSet.size} />
                  )
                ) : currentItem.kind === 'relic_back_cover' ? (
                  currentItem.dataUrl ? (
                    <img
                      src={currentItem.dataUrl}
                      alt={currentItem.title}
                      className="h-full w-full object-cover bg-[#07090e] opacity-100"
                    />
                  ) : (
                    <RelicVaultBackCoverSvg unlockedCount={unlockedRelicSet.size} />
                  )
                ) : currentItem.kind === 'relic_card' && currentItem.relic ? (
                  <div className="relative h-full w-full overflow-hidden rounded-xl border border-amber-500/55 bg-[#07090e]">
                    {/* Full-Bleed Relic / Artifact Viewport */}
                    {currentItem.dataUrl && (currentItem.relicUnlocked || sandboxBypassLock) ? (
                      <img
                        src={currentItem.dataUrl}
                        alt={currentItem.relic.name}
                        className="h-full w-full object-cover bg-[#07090e] opacity-100"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center bg-[radial-gradient(circle_at_50%_42%,rgba(217,119,6,0.16),#090a0f_74%)]">
                        <SubterraneanRelicSvg
                          relic={currentItem.relic}
                          unlocked={Boolean(currentItem.relicUnlocked || sandboxBypassLock)}
                        />
                      </div>
                    )}

                    {/* Precursor Glowing Corner Runes */}
                    <span className="pointer-events-none absolute top-2.5 left-2.5 h-4 w-4 border-t-2 border-l-2 border-cyan-400/80 shadow-[0_0_8px_rgba(34,211,238,0.6)]" />
                    <span className="pointer-events-none absolute top-2.5 right-2.5 h-4 w-4 border-t-2 border-r-2 border-cyan-400/80 shadow-[0_0_8px_rgba(34,211,238,0.6)]" />
                    <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-4 w-4 border-b-2 border-l-2 border-amber-500/80" />
                    <span className="pointer-events-none absolute bottom-2.5 right-2.5 h-4 w-4 border-b-2 border-r-2 border-amber-500/80" />

                    {/* Top Floating Obsidian/Bronze Classification Pill */}
                    <div className="pointer-events-none absolute inset-x-4 top-4 flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-lg border border-amber-500/55 bg-[#090a0f]/88 px-3 py-1 font-serif text-xs sm:text-sm font-bold tracking-wide text-amber-200 backdrop-blur-md">
                        {currentItem.relic.code} · {currentItem.relic.category} ·{' '}
                        {currentItem.relic.depthLabel}
                      </span>
                      <span
                        className={`rounded-lg border px-2.5 py-1 font-mono text-[10px] font-bold backdrop-blur-md ${
                          currentItem.relicUnlocked
                            ? 'border-emerald-400/65 bg-emerald-950/80 text-emerald-200'
                            : 'border-amber-600/65 bg-[#12141d]/90 text-amber-300/85'
                        }`}
                      >
                        {currentItem.relicUnlocked
                          ? `${currentItem.relic.rarityLabel} · RECOVERED`
                          : 'EXCAVATION PENDING'}
                      </span>
                    </div>

                    {/* Bottom Floating Composition & Field Note Plate */}
                    <div className="pointer-events-none absolute inset-x-4 bottom-4 rounded-xl border border-amber-500/45 bg-[#090a0f]/88 px-4 py-2.5 text-xs backdrop-blur-md">
                      {currentItem.relicUnlocked || sandboxBypassLock ? (
                        <>
                          <p className="font-mono text-[10px] font-bold text-cyan-300">
                            Composition: {currentItem.relic.composition}
                          </p>
                          <p className="mt-0.5 font-serif text-slate-200 line-clamp-2">
                            {currentItem.relic.fieldNotes}
                          </p>
                        </>
                      ) : (
                        <p className="font-mono text-amber-200/85 text-center">
                          Use the Chamber Relic Scanner inside {currentItem.relic.zoneTitle} to
                          excavate {currentItem.relic.code}.
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <img
                    src={currentItem.dataUrl}
                    alt={currentItem.title}
                    className="h-full w-full object-contain bg-slate-950 opacity-100"
                  />
                )}
              </div>

              {/* Metadata + Save Button + Flip Controls */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-3.5">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-semibold text-cyan-300">
                    {currentItem.sectionLabel} · Page {safeIndex + 1} of {activePages.length}
                  </p>
                  <h3 className="truncate font-display text-lg font-bold text-slate-50">
                    {currentItem.title}
                  </h3>
                  <p className="truncate font-mono text-[10px] text-slate-400">
                    {currentItem.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {currentItem.kind === 'relic_card' &&
                    currentItem.relic &&
                    sandboxBypassLock &&
                    onToggleRelicUnlocked && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          void onToggleRelicUnlocked(currentItem.relic!.id);
                        }}
                        className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border px-3 py-2 font-mono text-xs font-bold ${
                          currentItem.relicUnlocked
                            ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100'
                            : 'border-amber-400/60 bg-amber-500/20 text-amber-100'
                        }`}
                      >
                        {currentItem.relicUnlocked ? 'Lock Relic' : 'Unlock Relic'}
                      </button>
                    )}

                  {currentItem.dataUrl &&
                    (currentItem.kind === 'image' ||
                      currentItem.kind === 'relic_cover' ||
                      currentItem.kind === 'relic_intro' ||
                      (currentItem.kind === 'relic_card' && currentItem.relicUnlocked) ||
                      currentItem.collectionUnlocked ||
                      shipState.showFullChecklistNames) && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          void downloadCardWithExactFilename(
                            currentItem.dataUrl,
                            currentItem.fileName
                          );
                        }}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Save Card</span>
                      </button>
                    )}

                  <button
                    type="button"
                    disabled={safeIndex === 0}
                    onClick={() => {
                      soundEngine.playUiClick();
                      setPageIndex((i) => Math.max(0, i - 1));
                    }}
                    className="inline-flex min-h-[42px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/60 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Prev</span>
                  </button>

                  <button
                    type="button"
                    disabled={safeIndex >= activePages.length - 1}
                    onClick={() => {
                      soundEngine.playUiClick();
                      setPageIndex((i) => Math.min(activePages.length - 1, i + 1));
                    }}
                    className="inline-flex min-h-[42px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/60 disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Compact Page Scrubber */}
              {activePages.length > 1 && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {activePages.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        setPageIndex(idx);
                      }}
                      title={p.title}
                      className={`min-h-[34px] shrink-0 rounded-lg border px-2.5 font-mono text-[11px] font-semibold transition-colors ${
                        idx === safeIndex
                          ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100'
                          : 'border-slate-800 bg-slate-900/75 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
