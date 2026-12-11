import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Dna,
  Download,
  ExternalLink,
  Loader2,
  Lock,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import type { CreatureDossierDoc } from '../types/horizon';
import { SECTOR_DOSSIERS } from '../lib/sectorData';
import { compressDataUrlTo16x9, type CloudAssetsMap } from '../lib/assetVaultSlots';
import { downloadCardWithExactFilename } from '../lib/box2Vault';
import { playCapsuleChime, playUiClick } from '../lib/soundEngine';

interface CreatureCreationLabModalProps {
  open: boolean;
  onClose: () => void;
  vaultAssets: CloudAssetsMap;
  abyssalVisible: boolean;
  novaGloomUnlocked?: boolean;
  lucentGeodeUnlocked?: boolean;
  luminousVaultUnlocked?: boolean;
  allowAiImageGeneration: boolean;
  compendiumUrl?: string;
  onMintCreature: (creature: CreatureDossierDoc) => Promise<void>;
}

interface LabZoneMeta {
  zoneKey: string;
  zoneNumber: number;
  title: string;
  theme: string;
  paletteLabel: string;
  visualsAndAtmosphere: string;
  primaryColor: string;
  templateKey: string;
  filePrefix: string;
}

const ALL_LAB_ZONES: LabZoneMeta[] = [
  {
    zoneKey: 'glowfinLagoon',
    zoneNumber: 1,
    title: SECTOR_DOSSIERS.glowfinLagoon.title,
    theme: SECTOR_DOSSIERS.glowfinLagoon.theme,
    paletteLabel: SECTOR_DOSSIERS.glowfinLagoon.paletteLabel,
    visualsAndAtmosphere: SECTOR_DOSSIERS.glowfinLagoon.visualsAndAtmosphere,
    primaryColor: SECTOR_DOSSIERS.glowfinLagoon.primaryColor,
    templateKey: 'glowfin_template',
    filePrefix: 'glowfin',
  },
  {
    zoneKey: 'verdantShoals',
    zoneNumber: 2,
    title: SECTOR_DOSSIERS.verdantShoals.title,
    theme: SECTOR_DOSSIERS.verdantShoals.theme,
    paletteLabel: SECTOR_DOSSIERS.verdantShoals.paletteLabel,
    visualsAndAtmosphere: SECTOR_DOSSIERS.verdantShoals.visualsAndAtmosphere,
    primaryColor: SECTOR_DOSSIERS.verdantShoals.primaryColor,
    templateKey: 'verdant_template',
    filePrefix: 'verdant',
  },
  {
    zoneKey: 'crystalReef',
    zoneNumber: 3,
    title: SECTOR_DOSSIERS.crystalReef.title,
    theme: SECTOR_DOSSIERS.crystalReef.theme,
    paletteLabel: SECTOR_DOSSIERS.crystalReef.paletteLabel,
    visualsAndAtmosphere: SECTOR_DOSSIERS.crystalReef.visualsAndAtmosphere,
    primaryColor: SECTOR_DOSSIERS.crystalReef.primaryColor,
    templateKey: 'crystal_reef_template',
    filePrefix: 'crystal_reef',
  },
  {
    zoneKey: 'tidecallersSanctum',
    zoneNumber: 4,
    title: SECTOR_DOSSIERS.tidecallersSanctum.title,
    theme: SECTOR_DOSSIERS.tidecallersSanctum.theme,
    paletteLabel: SECTOR_DOSSIERS.tidecallersSanctum.paletteLabel,
    visualsAndAtmosphere: SECTOR_DOSSIERS.tidecallersSanctum.visualsAndAtmosphere,
    primaryColor: SECTOR_DOSSIERS.tidecallersSanctum.primaryColor,
    templateKey: 'tidecaller_template',
    filePrefix: 'tidecaller',
  },
  {
    zoneKey: 'shipyardSector',
    zoneNumber: 5,
    title: SECTOR_DOSSIERS.shipyardSector.title,
    theme: SECTOR_DOSSIERS.shipyardSector.theme,
    paletteLabel: SECTOR_DOSSIERS.shipyardSector.paletteLabel,
    visualsAndAtmosphere: SECTOR_DOSSIERS.shipyardSector.visualsAndAtmosphere,
    primaryColor: SECTOR_DOSSIERS.shipyardSector.primaryColor,
    templateKey: 'shipyard_template',
    filePrefix: 'shipyard',
  },
  {
    zoneKey: 'liminalLabyrinth',
    zoneNumber: 6,
    title: SECTOR_DOSSIERS.liminalLabyrinth.title,
    theme: SECTOR_DOSSIERS.liminalLabyrinth.theme,
    paletteLabel: SECTOR_DOSSIERS.liminalLabyrinth.paletteLabel,
    visualsAndAtmosphere: SECTOR_DOSSIERS.liminalLabyrinth.visualsAndAtmosphere,
    primaryColor: SECTOR_DOSSIERS.liminalLabyrinth.primaryColor,
    templateKey: 'liminal_template',
    filePrefix: 'liminal',
  },
  {
    zoneKey: 'abyssalFrontier',
    zoneNumber: 7,
    title: SECTOR_DOSSIERS.abyssalFrontier.title,
    theme: SECTOR_DOSSIERS.abyssalFrontier.theme,
    paletteLabel: SECTOR_DOSSIERS.abyssalFrontier.paletteLabel,
    visualsAndAtmosphere: SECTOR_DOSSIERS.abyssalFrontier.visualsAndAtmosphere,
    primaryColor: SECTOR_DOSSIERS.abyssalFrontier.primaryColor,
    templateKey: 'abyssal_template',
    filePrefix: 'abyssal',
  },
  {
    zoneKey: 'novaGloom',
    zoneNumber: 8,
    title: '8. NOVA GLOOM',
    theme: 'Deep-Ocean Emerald Cosmic Rift',
    paletteLabel: 'Deep Jade Emerald, Gold & Obsidian',
    visualsAndAtmosphere:
      'Sunken jade obelisks lit by chartreuse runic braziers and bioluminescent kelp lanterns.',
    primaryColor: '#10B981',
    templateKey: 'nova_gloom_divider',
    filePrefix: 'nova_gloom',
  },
  {
    zoneKey: 'lucentGeode',
    zoneNumber: 9,
    title: '9. THE LUCENT GEODE CAVERN',
    theme: 'Subterranean Luminous Crystal Hollow',
    paletteLabel: 'Amethyst Violet, Ice Blue & Quartz Gold',
    visualsAndAtmosphere:
      'Cathedral crystal caverns shimmering with refracted cyan and violet geode veins.',
    primaryColor: '#A855F7',
    templateKey: 'lucent_geode_divider',
    filePrefix: 'lucent_geode',
  },
  {
    zoneKey: 'luminousVault',
    zoneNumber: 10,
    title: '10. THE LUMINOUS VAULT',
    theme: 'Precursor Horizon Core',
    paletteLabel: 'Radiant White-Gold & Harmonic Cyan',
    visualsAndAtmosphere:
      'Grand precursor sanctuary rings suspended above abyssal starlight conduits.',
    primaryColor: '#F59E0B',
    templateKey: 'luminous_vault_divider',
    filePrefix: 'luminous_vault',
  },
];

// Strictly strips colons ':' and dashes '—' / '-' from all rendered labels & text
function stripForbiddenPunctuation(raw: string): string {
  return raw.replace(/[:—-]/g, ' ').replace(/\s+/g, ' ').trim();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image load failed during card compositing'));
    img.src = src;
  });
}

function createZoneBioScanFallbackDataUrl(
  zoneTitle: string,
  commonName: string,
  accentColor: string
): string {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 480;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const grad = ctx.createRadialGradient(320, 240, 24, 320, 240, 280);
  grad.addColorStop(0, `${accentColor}44`);
  grad.addColorStop(1, '#020B12');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 640, 480);

  // Subtle sonar rings
  [85, 145, 205].forEach((r) => {
    ctx.beginPath();
    ctx.arc(320, 240, r, 0, Math.PI * 2);
    ctx.strokeStyle = `${accentColor}55`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  // Procedural marine bio-silhouette
  ctx.save();
  ctx.translate(320, 240);
  ctx.beginPath();
  ctx.moveTo(-110, 0);
  ctx.quadraticCurveTo(-20, -68, 95, -18);
  ctx.quadraticCurveTo(135, 0, 95, 18);
  ctx.quadraticCurveTo(-20, 68, -110, 0);
  ctx.fillStyle = `${accentColor}55`;
  ctx.fill();
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(62, -6, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#E0F2FE';
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#94A3B8';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(
    `${stripForbiddenPunctuation(zoneTitle).toUpperCase()} BIO SCAN SIGNATURE`,
    320,
    420
  );
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '14px monospace';
  ctx.fillText(
    stripForbiddenPunctuation(commonName || 'NEW SPECIMEN').slice(0, 32).toUpperCase(),
    320,
    444
  );

  return canvas.toDataURL('image/png');
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = stripForbiddenPunctuation(text).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines.slice(0, maxLines);
}

interface CompositorParams {
  specimenDataUrl: string;
  templateDataUrl?: string;
  zoneTitle: string;
  accentColor: string;
  commonName: string;
  latinBinomial: string;
  dangerRating: number;
  temperament: string;
  movement: string;
  sociality: string;
  depthRange: string;
  substrate: string;
  feeding: string;
  scanNotes: [string, string, string];
}

// Strict 1280x720 Field Compendium Dossier Composer (ZERO colons ':' and ZERO dashes '—' / '-')
async function compositeCanonicalCreatureCard(params: CompositorParams): Promise<string> {
  const W = 1280;
  const H = 720;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');

  const specimenImg = await loadImage(params.specimenDataUrl);

  // 1. Background Template or Fallback Scientific Slate
  if (params.templateDataUrl) {
    try {
      const tmplImg = await loadImage(params.templateDataUrl);
      ctx.drawImage(tmplImg, 0, 0, W, H);
    } catch {
      ctx.fillStyle = '#04121B';
      ctx.fillRect(0, 0, W, H);
    }
  } else {
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#04131E');
    bgGrad.addColorStop(1, '#020911');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = params.accentColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, W - 36, H - 36);
  }

  // Inner dossier readability frame
  ctx.save();
  ctx.fillStyle = 'rgba(3, 14, 23, 0.80)';
  ctx.fillRect(42, 68, W - 84, H - 104);
  ctx.strokeStyle = `${params.accentColor}99`;
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 68, W - 84, H - 104);
  ctx.restore();

  // Top Header Zone Strip (zero colons or dashes)
  ctx.save();
  ctx.fillStyle = params.accentColor;
  ctx.font = 'bold 15px monospace';
  ctx.fillText(
    `${stripForbiddenPunctuation(params.zoneTitle).toUpperCase()}  FIELD COMPENDIUM SPECIMEN RECORD`,
    58,
    50
  );
  ctx.restore();

  // 2. Upper-Left Specimen Viewport Box
  const boxX = 58;
  const boxY = 86;
  const boxW = 540;
  const boxH = 382;

  ctx.save();
  ctx.fillStyle = '#020B12';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.beginPath();
  ctx.rect(boxX, boxY, boxW, boxH);
  ctx.clip();

  const imgRatio = (specimenImg.naturalWidth || 16) / Math.max(1, specimenImg.naturalHeight || 9);
  const boxRatio = boxW / boxH;
  let drawW = boxW;
  let drawH = boxH;
  let drawX = boxX;
  let drawY = boxY;
  if (imgRatio > boxRatio) {
    drawH = boxW / imgRatio;
    drawY = boxY + (boxH - drawH) / 2;
  } else {
    drawW = boxH * imgRatio;
    drawX = boxX + (boxW - drawW) / 2;
  }
  ctx.drawImage(specimenImg, drawX, drawY, drawW, drawH);
  ctx.restore();

  ctx.strokeStyle = params.accentColor;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  // 3. Right Column: Name, Behavior Metrics & Biome Requirements (ZERO colons, ZERO dashes)
  const rightX = 622;
  const rightW = 598;

  ctx.fillStyle = '#5CE1E6';
  ctx.font = 'bold 11px monospace';
  ctx.fillText('CREATURE NAME', rightX, 102);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 30px sans-serif';
  const cleanCommon = stripForbiddenPunctuation(
    params.commonName || 'Unclassified Specimen'
  ).slice(0, 34);
  ctx.fillText(cleanCommon, rightX, 134);

  ctx.fillStyle = '#94A3B8';
  ctx.font = 'italic 19px serif';
  const cleanLatin = stripForbiddenPunctuation(params.latinBinomial || 'Aurelia sp.').slice(0, 44);
  ctx.fillText(cleanLatin, rightX, 160);

  // Section Label: Behavior Metrics
  ctx.fillStyle = '#5CE1E6';
  ctx.font = 'bold 11px monospace';
  ctx.fillText('BEHAVIOR METRICS', rightX, 186);

  const clampedDanger = Math.max(1, Math.min(5, Math.round(params.dangerRating || 1)));
  const diamondMeter = `${'◆'.repeat(clampedDanger)}${'◇'.repeat(5 - clampedDanger)}`;

  const behaviorAttrs: Array<{ label: string; value: string; isMeter?: boolean }> = [
    { label: 'DANGER', value: diamondMeter, isMeter: true },
    { label: 'TEMPERAMENT', value: stripForbiddenPunctuation(params.temperament || 'Calm & Curious') },
    { label: 'MOVEMENT', value: stripForbiddenPunctuation(params.movement || 'Bioluminescent Glide') },
    { label: 'SOCIALITY', value: stripForbiddenPunctuation(params.sociality || 'Small Shoals') },
  ];

  behaviorAttrs.forEach((attr, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cellX = rightX + col * 302;
    const cellY = 194 + row * 68;
    const cellW = 290;
    const cellH = 60;

    ctx.fillStyle = 'rgba(7, 26, 39, 0.88)';
    ctx.fillRect(cellX, cellY, cellW, cellH);
    ctx.strokeStyle = 'rgba(92, 225, 230, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(cellX, cellY, cellW, cellH);

    ctx.fillStyle = '#5CE1E6';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(attr.label, cellX + 12, cellY + 20);

    if (attr.isMeter) {
      ctx.fillStyle = clampedDanger >= 4 ? '#F59E0B' : '#38BDF8';
      ctx.font = '20px monospace';
      ctx.fillText(attr.value, cellX + 12, cellY + 46);
    } else {
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '15px sans-serif';
      const wrapped = wrapTextLines(ctx, attr.value, cellW - 24, 1);
      ctx.fillText(wrapped[0] || '', cellX + 12, cellY + 44);
    }
  });

  // Section Label: Biome Requirements
  ctx.fillStyle = '#5CE1E6';
  ctx.font = 'bold 11px monospace';
  ctx.fillText('BIOME REQUIREMENTS', rightX, 346);

  const biomeAttrs: Array<{ label: string; value: string }> = [
    { label: 'DEPTH', value: stripForbiddenPunctuation(params.depthRange || '15m to 60m') },
    { label: 'SUBSTRATE', value: stripForbiddenPunctuation(params.substrate || 'Reef & Sand Shelf') },
    { label: 'FEEDING', value: stripForbiddenPunctuation(params.feeding || 'Bioluminescent Plankton') },
  ];

  biomeAttrs.forEach((attr, idx) => {
    const colW = 194;
    const cellX = rightX + idx * 202;
    const cellY = 354;
    const cellH = 114;

    ctx.fillStyle = 'rgba(7, 26, 39, 0.88)';
    ctx.fillRect(cellX, cellY, colW, cellH);
    ctx.strokeStyle = 'rgba(92, 225, 230, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(cellX, cellY, colW, cellH);

    ctx.fillStyle = '#5CE1E6';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(attr.label, cellX + 12, cellY + 22);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = '14px sans-serif';
    const wrapped = wrapTextLines(ctx, attr.value, colW - 22, 3);
    wrapped.forEach((line, lIdx) => {
      ctx.fillText(line, cellX + 12, cellY + 48 + lIdx * 20);
    });
  });

  // 4. Lower Panel: 3 Discovery Scan Notes
  const notesY = 488;
  ctx.fillStyle = '#5CE1E6';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('DISCOVERY SCAN NOTES', boxX, notesY + 14);

  const validNotes = params.scanNotes
    .map((n) => stripForbiddenPunctuation(n))
    .filter(Boolean)
    .slice(0, 3);

  validNotes.forEach((note, idx) => {
    const ny = notesY + 44 + idx * 44;
    ctx.fillStyle = params.accentColor;
    ctx.font = 'bold 16px monospace';
    ctx.fillText(`0${idx + 1}`, boxX, ny);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = '15px sans-serif';
    const noteLines = wrapTextLines(ctx, note, rightX + rightW - (boxX + 42), 2);
    noteLines.forEach((line, lIdx) => {
      ctx.fillText(line, boxX + 42, ny + lIdx * 19);
    });
  });

  return await compressDataUrlTo16x9(canvas.toDataURL('image/png'));
}

export const CreatureCreationLabModal: React.FC<CreatureCreationLabModalProps> = ({
  open,
  onClose,
  vaultAssets,
  abyssalVisible,
  novaGloomUnlocked = false,
  lucentGeodeUnlocked = false,
  luminousVaultUnlocked = false,
  allowAiImageGeneration,
  compendiumUrl = '',
  onMintCreature,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedZone, setSelectedZone] = useState<string>('glowfinLagoon');
  const [specimenDataUrl, setSpecimenDataUrl] = useState<string | null>(null);
  const [visualPrompt, setVisualPrompt] = useState('');
  const [generatingArt, setGeneratingArt] = useState(false);
  const [synthesizingData, setSynthesizingData] = useState(false);
  const [synthesisDone, setSynthesisDone] = useState(false);

  // Field Notes Attributes (Step 1 + Step 2 AI Synthesis)
  const [commonName, setCommonName] = useState('');
  const [latinBinomial, setLatinBinomial] = useState('');
  const [dangerRating, setDangerRating] = useState<number>(2);
  const [temperament, setTemperament] = useState('');
  const [movement, setMovement] = useState('');
  const [sociality, setSociality] = useState('');
  const [depthRange, setDepthRange] = useState('');
  const [substrate, setSubstrate] = useState('');
  const [feeding, setFeeding] = useState('');
  const [note1, setNote1] = useState('');
  const [note2, setNote2] = useState('');
  const [note3, setNote3] = useState('');

  const [previewCardUrl, setPreviewCardUrl] = useState<string | null>(null);
  const [compositing, setCompositing] = useState(false);
  const [sealConfirmed, setSealConfirmed] = useState(false);
  const [minting, setMinting] = useState(false);
  const [lockedDossier, setLockedDossier] = useState<CreatureDossierDoc | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const sketchInputRef = useRef<HTMLInputElement | null>(null);

  const availableZones = useMemo(
    () =>
      ALL_LAB_ZONES.filter((z) => {
        if (z.zoneNumber <= 6) return true;
        if (z.zoneNumber === 7) return abyssalVisible;
        if (z.zoneNumber === 8) return novaGloomUnlocked;
        if (z.zoneNumber === 9) return lucentGeodeUnlocked;
        if (z.zoneNumber === 10) return luminousVaultUnlocked;
        return false;
      }),
    [abyssalVisible, novaGloomUnlocked, lucentGeodeUnlocked, luminousVaultUnlocked]
  );

  useEffect(() => {
    if (!availableZones.some((z) => z.zoneKey === selectedZone)) {
      setSelectedZone('glowfinLagoon');
    }
  }, [availableZones, selectedZone]);

  const zoneMeta =
    availableZones.find((z) => z.zoneKey === selectedZone) ?? availableZones[0];
  const templateDataUrl = vaultAssets[zoneMeta.templateKey as keyof CloudAssetsMap];

  const resetLabDraft = () => {
    setStep(1);
    setSpecimenDataUrl(null);
    setVisualPrompt('');
    setSynthesisDone(false);
    setCommonName('');
    setLatinBinomial('');
    setDangerRating(2);
    setTemperament('');
    setMovement('');
    setSociality('');
    setDepthRange('');
    setSubstrate('');
    setFeeding('');
    setNote1('');
    setNote2('');
    setNote3('');
    setPreviewCardUrl(null);
    setSealConfirmed(false);
    setLockedDossier(null);
    setErrorMsg(null);
  };

  // Auto-render crisp 1280x720 preview whenever entering Step 3 (unlimited edits prior to permanent lock)
  useEffect(() => {
    if (!open || step !== 3) return;
    let cancelled = false;
    setCompositing(true);
    const activeSpecimen =
      specimenDataUrl ||
      createZoneBioScanFallbackDataUrl(zoneMeta.title, commonName, zoneMeta.primaryColor);

    const timer = window.setTimeout(() => {
      void compositeCanonicalCreatureCard({
        specimenDataUrl: activeSpecimen,
        templateDataUrl,
        zoneTitle: zoneMeta.title,
        accentColor: zoneMeta.primaryColor,
        commonName: commonName || 'Unclassified Specimen',
        latinBinomial: latinBinomial || 'Aurelia sp.',
        dangerRating,
        temperament: temperament || 'Calm & Curious',
        movement: movement || 'Bioluminescent Glide',
        sociality: sociality || 'Small Shoals',
        depthRange: depthRange || '12m to 45m',
        substrate: substrate || 'Reef ledge & bioluminescent silt',
        feeding: feeding || 'Luminescent microalgae and pelagic shrimp',
        scanNotes: [
          note1 || 'Exhibits rhythmic bioluminescent pulse patterns under sonar sweep.',
          note2 || 'Primary specimen morphology recorded by Explorer observation.',
          note3 || 'Verified native habitat resonance signature.',
        ],
      })
        .then((url) => {
          if (!cancelled) {
            setPreviewCardUrl(url);
            setCompositing(false);
          }
        })
        .catch(() => {
          if (!cancelled) setCompositing(false);
        });
    }, 240);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    open,
    step,
    specimenDataUrl,
    templateDataUrl,
    zoneMeta.title,
    zoneMeta.primaryColor,
    commonName,
    latinBinomial,
    dangerRating,
    temperament,
    movement,
    sociality,
    depthRange,
    substrate,
    feeding,
    note1,
    note2,
    note3,
  ]);

  if (!open) return null;

  const handleUploadSketch = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    try {
      const reader = new FileReader();
      const raw = await new Promise<string>((resolve, reject) => {
        reader.onload = () =>
          typeof reader.result === 'string'
            ? resolve(reader.result)
            : reject(new Error('Could not read sketch file'));
        reader.onerror = () => reject(new Error('File read error'));
        reader.readAsDataURL(file);
      });
      const compressed = await compressDataUrlTo16x9(raw);
      setSpecimenDataUrl(compressed);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load specimen sketch.');
    }
  };

  const handleGenerateSpecimen = async () => {
    if (!allowAiImageGeneration) {
      setErrorMsg(
        'AI Bio-Render is paused ($0 Sketch/File Upload mode active). Re-enable in Chief Engineer Bay (PIN: 2027) or upload a sketch.'
      );
      return;
    }
    if ((!visualPrompt.trim() && !commonName.trim()) || generatingArt) return;
    playUiClick();
    setGeneratingArt(true);
    setErrorMsg(null);
    try {
      const subject = visualPrompt.trim() || commonName.trim();
      const prompt = `Scientific deep-sea marine biology illustration for Aurelia Blue Field Compendium. Subject: "${subject}". Habitat zone: ${zoneMeta.title} (${zoneMeta.visualsAndAtmosphere}). Color palette: ${zoneMeta.paletteLabel}. Clean detailed cinematic bioluminescent underwater lighting, full-body centered specimen silhouette on dark abyssal oceanic backdrop, zero text, zero words, zero letters, zero labels anywhere in the artwork.`;
      const res = await fetch('/api/ai/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, aspectRatio: '4:3', allowAiImageGeneration }),
      });
      const json = (await res.json()) as { dataUrl?: string; error?: string };
      if (!res.ok || !json.dataUrl) {
        throw new Error(json.error || 'Specimen generation failed');
      }
      const compressed = await compressDataUrlTo16x9(json.dataUrl);
      setSpecimenDataUrl(compressed);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to generate specimen image');
    } finally {
      setGeneratingArt(false);
    }
  };

  // Module 12 Step 2: Collaborative AI Synthesis (ONLY populates blank scientific fields, never overwrites Scott's text)
  const handleSynthesizeMissingData = async () => {
    if (!commonName.trim() || synthesizingData) return;
    playUiClick();
    setSynthesizingData(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/ai/synthesize-creature', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          zoneTitle: zoneMeta.title,
          zoneTheme: zoneMeta.theme,
          visualsAndAtmosphere: zoneMeta.visualsAndAtmosphere,
          commonName: commonName.trim(),
          existingFields: {
            latinBinomial: latinBinomial.trim(),
            dangerRating,
            temperament: temperament.trim(),
            movement: movement.trim(),
            sociality: sociality.trim(),
            depthRange: depthRange.trim(),
            substrate: substrate.trim(),
            feeding: feeding.trim(),
            note1: note1.trim(),
            note2: note2.trim(),
            note3: note3.trim(),
          },
        }),
      });
      const json = (await res.json()) as {
        latinBinomial?: string;
        temperament?: string;
        movement?: string;
        sociality?: string;
        depthRange?: string;
        substrate?: string;
        feeding?: string;
        scanNotes?: string[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(json.error || 'Blue ecological synthesis failed');
      }

      if (!latinBinomial.trim() && json.latinBinomial) setLatinBinomial(json.latinBinomial);
      if (!temperament.trim() && json.temperament) setTemperament(json.temperament);
      if (!movement.trim() && json.movement) setMovement(json.movement);
      if (!sociality.trim() && json.sociality) setSociality(json.sociality);
      if (!depthRange.trim() && json.depthRange) setDepthRange(json.depthRange);
      if (!substrate.trim() && json.substrate) setSubstrate(json.substrate);
      if (!feeding.trim() && json.feeding) setFeeding(json.feeding);

      const notes = Array.isArray(json.scanNotes) ? json.scanNotes : [];
      if (!note1.trim() && notes[0]) setNote1(notes[0]);
      if (!note2.trim() && notes[1]) setNote2(notes[1]);
      if (!note3.trim() && notes[2]) setNote3(notes[2]);
      setSynthesisDone(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to synthesize missing ecological data.');
    } finally {
      setSynthesizingData(false);
    }
  };

  // Module 12 Step 3: Approve & Lock Permanent Dossier -> advances cleanly to Step 4 (Master Archivist Canva Sync)
  const handleMintPermanent = async () => {
    if (!previewCardUrl || !commonName.trim() || !sealConfirmed || minting) return;
    playUiClick();
    setMinting(true);
    setErrorMsg(null);
    try {
      const cleanName = stripForbiddenPunctuation(commonName).slice(0, 100);
      const slugBase = cleanName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 44);
      const slug = `${zoneMeta.filePrefix}_${slugBase || 'specimen'}_${Date.now().toString(36)}`;
      const doc: CreatureDossierDoc = {
        shipId: 'explorer_scott',
        slug,
        zoneKey: zoneMeta.zoneKey,
        zoneNumber: zoneMeta.zoneNumber,
        creatureName: cleanName,
        fileName: `${slug}.webp`,
        dataUrl: previewCardUrl,
        isSpoilerZypurium: false,
        unlocked: true,
        lockedNoRevision: true,
      };
      await onMintCreature(doc);
      playCapsuleChime();
      setLockedDossier(doc);
      setStep(4);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to lock permanent dossier.');
    } finally {
      setMinting(false);
    }
  };

  const canAdvanceFromStep1 = Boolean(commonName.trim());
  const canAdvanceFromStep2 = Boolean(commonName.trim());

  return (
    <div className="fixed inset-0 z-[84] bg-slate-950/92 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
      <div className="hud-panel w-full max-w-5xl max-h-[94vh] rounded-2xl border border-cyan-500/40 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-cyan-500/25 bg-[#04141C]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-500/15 border border-amber-400/45 text-amber-300">
              <Dna className="w-5 h-5" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-amber-300">
                The Aurelian Archipelago · Module 12 Collaborative Biological Authoring
              </p>
              <h2 className="font-mono text-base sm:text-lg font-bold text-white uppercase tracking-wider">
                Creature Creation Lab Sub-Terminal
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              playUiClick();
              if (lockedDossier) resetLabDraft();
              onClose();
            }}
            className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Hidden shared file input for physical drawing / photo upload */}
        <input
          ref={sketchInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            void handleUploadSketch(f);
            e.target.value = '';
          }}
        />

        {/* Module 12 Exact 4-Step Progress Bar */}
        <div className="px-5 py-3 border-b border-cyan-500/15 bg-slate-950/70 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { num: 1 as const, label: '1. Field Notes', enabled: !lockedDossier },
            {
              num: 2 as const,
              label: '2. AI Synthesis',
              enabled: !lockedDossier && canAdvanceFromStep1,
            },
            {
              num: 3 as const,
              label: '3. Approve & Lock',
              enabled: !lockedDossier && canAdvanceFromStep2,
            },
            {
              num: 4 as const,
              label: '4. Canva Sync',
              enabled: Boolean(lockedDossier),
            },
          ].map((item) => {
            const active = step === item.num;
            const done = step > item.num || Boolean(lockedDossier && item.num === 4);
            return (
              <button
                key={item.num}
                type="button"
                disabled={!item.enabled}
                onClick={() => {
                  playUiClick();
                  setStep(item.num);
                }}
                className={`px-2.5 py-1.5 rounded-lg border font-mono text-[10px] sm:text-xs uppercase tracking-wider text-center transition-all disabled:opacity-45 ${
                  active
                    ? 'bg-cyan-500/20 border-cyan-400 text-white font-bold'
                    : done
                    ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/25'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Step Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {errorMsg && (
            <div className="rounded-lg bg-rose-950/60 border border-rose-500/50 px-3.5 py-2.5 text-xs text-rose-200 font-mono">
              {errorMsg}
            </div>
          )}

          {/* STEP 1: FILLABLE FIELD NOTES TEMPLATE */}
          {step === 1 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-7 space-y-3">
                <p className="text-xs sm:text-sm text-slate-300">
                  Log your original field observations below. Leave any unfamiliar scientific fields blank—Blue can synthesize missing ecological data for your chosen zone in Step 2 while keeping every word you wrote untouched.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-cyan-300 mb-1">
                      Habitat Zone *
                    </label>
                    <select
                      value={selectedZone}
                      onChange={(e) => setSelectedZone(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-cyan-500/35 text-xs text-white"
                    >
                      {availableZones.map((z) => (
                        <option key={z.zoneKey} value={z.zoneKey}>
                          {z.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-cyan-300 mb-1">
                      Creature Name *
                    </label>
                    <input
                      type="text"
                      value={commonName}
                      onChange={(e) => setCommonName(e.target.value)}
                      maxLength={60}
                      placeholder="e.g. Aurelian Prism Mantis"
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-cyan-500/35 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
                      Latin Binomial (Optional)
                    </label>
                    <input
                      type="text"
                      value={latinBinomial}
                      onChange={(e) => setLatinBinomial(e.target.value)}
                      maxLength={60}
                      placeholder="Blue can fill in Step 2..."
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white italic"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
                      Danger Tier (1 to 5 ◆)
                    </label>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => {
                            playUiClick();
                            setDangerRating(lvl);
                          }}
                          className={`flex-1 py-1.5 rounded border font-mono text-xs transition-all ${
                            lvl <= dangerRating
                              ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                              : 'bg-slate-900 border-slate-700 text-slate-500'
                          }`}
                        >
                          ◆{lvl}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
                      Substrate (Optional)
                    </label>
                    <input
                      type="text"
                      value={substrate}
                      onChange={(e) => setSubstrate(e.target.value)}
                      maxLength={65}
                      placeholder="e.g. Volcanic reef vents"
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
                      Diet &amp; Feeding (Optional)
                    </label>
                    <input
                      type="text"
                      value={feeding}
                      onChange={(e) => setFeeding(e.target.value)}
                      maxLength={65}
                      placeholder="e.g. Bioluminescent krill"
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
                      Temperament &amp; Behavior (Optional)
                    </label>
                    <input
                      type="text"
                      value={temperament}
                      onChange={(e) => setTemperament(e.target.value)}
                      maxLength={45}
                      placeholder="e.g. Shy & territorial"
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
                      Depth / Movement (Optional)
                    </label>
                    <input
                      type="text"
                      value={depthRange}
                      onChange={(e) => setDepthRange(e.target.value)}
                      maxLength={45}
                      placeholder="e.g. 25m to 80m"
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300">
                    Field Observations (Optional — Blue fills blanks in Step 2)
                  </label>
                  <input
                    type="text"
                    value={note1}
                    onChange={(e) => setNote1(e.target.value)}
                    maxLength={120}
                    placeholder="Observation 01 (appearance, behavior, or special trait)"
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={note2}
                    onChange={(e) => setNote2(e.target.value)}
                    maxLength={120}
                    placeholder="Observation 02 (how it moves or hunts)"
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                  />
                </div>
              </div>

              {/* Right column: Zone preview & Optional Notebook Sketch Upload */}
              <div className="lg:col-span-5 space-y-3">
                <div className="rounded-xl border border-cyan-500/30 bg-slate-950/80 p-3 space-y-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#5CE1E6]">
                    Selected Zone Dossier Frame
                  </p>
                  {templateDataUrl ? (
                    <div className="aspect-video rounded-lg overflow-hidden border border-slate-800 bg-black">
                      <img
                        src={templateDataUrl}
                        alt={zoneMeta.title}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  ) : (
                    <div className="aspect-video rounded-lg border border-slate-800 bg-[#04141C] flex items-center justify-center p-4 text-center">
                      <p className="font-mono text-xs text-slate-400">
                        {zoneMeta.title} Template Ready
                      </p>
                    </div>
                  )}
                  <p className="text-[11px] text-slate-400">{zoneMeta.visualsAndAtmosphere}</p>
                </div>

                <div className="rounded-xl border border-cyan-500/30 bg-slate-900/75 p-3.5 space-y-2.5">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-200">
                    Optional · Upload Physical Drawing ($0)
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Snap or pick a photo of Scott’s physical notebook drawing, or leave blank to use an Aurelia sonar bio-scan silhouette.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      playUiClick();
                      sketchInputRef.current?.click();
                    }}
                    className="w-full py-2 px-3 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/60 text-cyan-100 font-mono text-xs uppercase tracking-wider flex items-center justify-center gap-2"
                  >
                    <Upload className="w-4 h-4" />
                    <span>{specimenDataUrl ? 'Replace Drawing / Photo' : 'Upload Drawing / Photo'}</span>
                  </button>
                  {specimenDataUrl && (
                    <div className="rounded-lg border border-emerald-400/45 bg-black p-1.5">
                      <img
                        src={specimenDataUrl}
                        alt="Uploaded drawing"
                        className="w-full max-h-[120px] object-contain mx-auto rounded"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: COLLABORATIVE AI SYNTHESIS & SPECIMEN VISUALS */}
          {step === 2 && (
            <div className="space-y-4">
              {/* Primary Module 12 Collaborative AI Synthesis Callout */}
              <div className="rounded-xl border border-amber-400/50 bg-gradient-to-r from-amber-950/35 via-slate-950/85 to-cyan-950/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-300">
                    Collaborative Scientific Authoring · Preserve Scott’s Original Entries
                  </p>
                  <h3 className="font-mono text-sm font-bold text-white mt-0.5">
                    Synthesize Missing Ecological Data for “{commonName}”
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">
                    Blue generates realistic Aurelia marine taxonomy, depth, substrate, diet, and scan notes ONLY for blank fields below—your words and ideas stay 100% intact.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!commonName.trim() || synthesizingData}
                  onClick={() => void handleSynthesizeMissingData()}
                  className="px-4 py-3 rounded-xl bg-amber-500/25 hover:bg-amber-500/35 disabled:opacity-45 border border-amber-400 text-amber-50 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shrink-0 shadow-[0_0_20px_rgba(245,158,11,0.2)]"
                >
                  {synthesizingData ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-amber-300" />
                  )}
                  <span>
                    {synthesizingData
                      ? 'Synthesizing...'
                      : 'Ask Blue to Synthesize Missing Ecological Data'}
                  </span>
                </button>
              </div>

              {synthesisDone && (
                <div className="rounded-lg border border-emerald-400/50 bg-emerald-500/10 px-3.5 py-2 text-xs font-mono text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    Blank ecological fields synthesized cleanly for {zoneMeta.title}. Review or fine-tune any field before Step 3.
                  </span>
                </div>
              )}

              {/* Editable Scientific Record Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-7 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-wider text-cyan-300 mb-1">
                        Creature Name *
                      </label>
                      <input
                        type="text"
                        value={commonName}
                        onChange={(e) => setCommonName(e.target.value)}
                        maxLength={60}
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-cyan-500/35 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-wider text-cyan-300 mb-1">
                        Latin Binomial
                      </label>
                      <input
                        type="text"
                        value={latinBinomial}
                        onChange={(e) => setLatinBinomial(e.target.value)}
                        maxLength={60}
                        placeholder="e.g. Odontodactylus aurelia"
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-cyan-500/35 text-xs text-white italic"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
                        Temperament
                      </label>
                      <input
                        type="text"
                        value={temperament}
                        onChange={(e) => setTemperament(e.target.value)}
                        maxLength={45}
                        placeholder="Calm & Curious"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
                        Movement
                      </label>
                      <input
                        type="text"
                        value={movement}
                        onChange={(e) => setMovement(e.target.value)}
                        maxLength={45}
                        placeholder="Bioluminescent Glide"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
                        Sociality
                      </label>
                      <input
                        type="text"
                        value={sociality}
                        onChange={(e) => setSociality(e.target.value)}
                        maxLength={45}
                        placeholder="Small Paired Shoals"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
                        Depth Range
                      </label>
                      <input
                        type="text"
                        value={depthRange}
                        onChange={(e) => setDepthRange(e.target.value)}
                        maxLength={45}
                        placeholder="12m to 45m"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
                        Substrate
                      </label>
                      <input
                        type="text"
                        value={substrate}
                        onChange={(e) => setSubstrate(e.target.value)}
                        maxLength={65}
                        placeholder="Prism coral shelf"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
                        Diet / Feeding
                      </label>
                      <input
                        type="text"
                        value={feeding}
                        onChange={(e) => setFeeding(e.target.value)}
                        maxLength={65}
                        placeholder="Glowing krill"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                      3 Discovery Scan Notes
                    </label>
                    <input
                      type="text"
                      value={note1}
                      onChange={(e) => setNote1(e.target.value)}
                      maxLength={120}
                      placeholder="Discovery Note 01"
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={note2}
                      onChange={(e) => setNote2(e.target.value)}
                      maxLength={120}
                      placeholder="Discovery Note 02"
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={note3}
                      onChange={(e) => setNote3(e.target.value)}
                      maxLength={120}
                      placeholder="Discovery Note 03"
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                  </div>
                </div>

                {/* Right column: Specimen Drawing or AI Bio-Render */}
                <div className="lg:col-span-5 space-y-3">
                  <div className="rounded-xl border border-cyan-500/30 bg-slate-900/70 p-3.5 space-y-2.5">
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-200">
                      Specimen Artwork ({specimenDataUrl ? 'Ready' : 'Optional Bio-Scan Active'})
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        playUiClick();
                        sketchInputRef.current?.click();
                      }}
                      className="w-full py-2 px-3 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/60 text-cyan-100 font-mono text-xs uppercase tracking-wider flex items-center justify-center gap-2"
                    >
                      <Upload className="w-4 h-4" />
                      <span>Upload Scott’s Drawing ($0)</span>
                    </button>

                    {allowAiImageGeneration && (
                      <div className="space-y-2 border-t border-slate-800 pt-2.5">
                        <textarea
                          rows={2}
                          value={visualPrompt}
                          onChange={(e) => setVisualPrompt(e.target.value)}
                          placeholder="Optional AI visual prompt..."
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-400"
                        />
                        <button
                          type="button"
                          onClick={() => void handleGenerateSpecimen()}
                          disabled={generatingArt || (!visualPrompt.trim() && !commonName.trim())}
                          className="w-full py-2 px-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-45 border border-amber-400/60 text-amber-100 font-mono text-xs uppercase tracking-wider flex items-center justify-center gap-2"
                        >
                          {generatingArt ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Sparkles className="w-4 h-4" />
                          )}
                          <span>{generatingArt ? 'Rendering...' : 'Optional AI Bio-Render'}</span>
                        </button>
                      </div>
                    )}

                    {specimenDataUrl && (
                      <div className="rounded-lg border border-emerald-400/45 bg-black p-2">
                        <img
                          src={specimenDataUrl}
                          alt="Specimen preview"
                          className="w-full max-h-[160px] object-contain mx-auto rounded"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: APPROVAL & PERMANENT NO-REVISION LOCK */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="rounded-xl bg-amber-950/35 border border-amber-400/60 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-100 font-mono leading-relaxed">
                <Lock className="w-5 h-5 shrink-0 text-amber-300 mt-0.5" />
                <div>
                  <strong>No-Revision Rule:</strong> Early choices, spelling, and field phrasing are preserved as authentic scientific records. Once you click{' '}
                  <strong>Approve &amp; Lock Permanent Dossier</strong>, this creature record is sealed into your permanent archive and cannot be edited or deleted.
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#5CE1E6]">
                    Live 1280×720 Field Compendium Dossier Preview
                  </span>
                  {compositing && (
                    <span className="font-mono text-[10px] text-amber-300 flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin" /> Compositing...
                    </span>
                  )}
                </div>
                <div className="aspect-video max-h-[380px] mx-auto rounded-xl overflow-hidden border border-cyan-500/45 bg-black flex items-center justify-center">
                  {previewCardUrl ? (
                    <img
                      src={previewCardUrl}
                      alt={commonName}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
                  )}
                </div>
              </div>

              <label className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-900/90 border border-cyan-500/35 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={sealConfirmed}
                  onChange={(e) => setSealConfirmed(e.target.checked)}
                  className="w-4 h-4 accent-amber-400"
                />
                <span className="font-mono text-xs text-slate-200">
                  I approve <strong className="text-white">{stripForbiddenPunctuation(commonName)}</strong> for {zoneMeta.title} and accept the permanent No-Revision Lock.
                </span>
              </label>
            </div>
          )}

          {/* STEP 4: MASTER ARCHIVIST CANVA SYNC & PHYSICAL PRESERVATION NOTE */}
          {step === 4 && lockedDossier && (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-400/50 bg-emerald-500/10 p-4 flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-300 shrink-0" />
                <div>
                  <p className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-200">
                    Permanent Dossier Sealed into Aurelia Archive
                  </p>
                  <p className="text-xs text-slate-200 mt-0.5">
                    <strong>{lockedDossier.creatureName}</strong> is now locked in {zoneMeta.title} and automatically synced to your Field Compendium Flipbook.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-7 space-y-2.5">
                  <div className="aspect-video rounded-xl overflow-hidden border border-cyan-500/45 bg-black">
                    <img
                      src={lockedDossier.dataUrl}
                      alt={lockedDossier.creatureName}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playUiClick();
                      void downloadCardWithExactFilename(
                        lockedDossier.dataUrl,
                        lockedDossier.fileName
                      );
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-cyan-500/25 hover:bg-cyan-500/35 border border-cyan-400 text-cyan-50 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Dossier Card for G:\ Drive ({lockedDossier.fileName})</span>
                  </button>
                </div>

                <div className="lg:col-span-5 space-y-3">
                  <div className="rounded-xl border border-cyan-500/35 bg-slate-950/85 p-4 space-y-2.5">
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#5CE1E6]">
                      Master Archivist Canva Sync
                    </p>
                    <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-300 leading-relaxed">
                      <li>
                        Click <strong>Download Dossier Card</strong> and save directly to your <span className="font-mono text-cyan-200">G:\</span> Drive Compendium folder.
                      </li>
                      <li>
                        Open the Master Archivist Canva Compendium below and navigate to the matching <strong>{zoneMeta.title}</strong> page.
                      </li>
                      <li>
                        Upload the locked <span className="font-mono text-cyan-200">.webp</span> card onto the Canva page frame for master backup.
                      </li>
                    </ol>

                    {compendiumUrl ? (
                      <a
                        href={compendiumUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400/70 bg-amber-500/20 px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-amber-100 hover:bg-amber-500/30"
                      >
                        <span>Open Master Canva Compendium</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    ) : (
                      <div className="rounded-lg border border-slate-700 bg-slate-900/75 px-3 py-2 text-[11px] font-mono text-slate-400">
                        Canva Compendium URL not set yet — add it in Chief Engineer Bay (PIN: 2027) for 1-click launch.
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl border border-amber-400/45 bg-amber-950/25 p-4 space-y-1.5">
                    <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-amber-300">
                      <BookOpen className="w-4 h-4" />
                      <span>Physical Preservation Rule</span>
                    </div>
                    <p className="text-xs text-amber-100/90 leading-relaxed">
                      The master physical printed Field Compendium book is produced <strong>only once upon full program completion</strong>, preserving every Explorer-authored creature chronologically without revision.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation Controls */}
        <div className="px-5 py-4 border-t border-cyan-500/20 bg-slate-950/90 flex items-center justify-between gap-3">
          {step === 4 && lockedDossier ? (
            <>
              <button
                type="button"
                onClick={() => {
                  playUiClick();
                  resetLabDraft();
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-mono text-xs uppercase tracking-wider"
              >
                Author Another Creature
              </button>
              <button
                type="button"
                onClick={() => {
                  playUiClick();
                  resetLabDraft();
                  onClose();
                }}
                className="px-5 py-2.5 rounded-xl bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-400 text-emerald-50 font-mono text-xs font-bold uppercase tracking-wider"
              >
                Return to Archipelago Lab
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  playUiClick();
                  if (step > 1) {
                    setStep((s) => (s - 1) as 1 | 2 | 3 | 4);
                  } else {
                    onClose();
                  }
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-mono text-xs uppercase tracking-wider flex items-center gap-1.5"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>{step === 1 ? 'Cancel' : 'Back to Edit'}</span>
              </button>

              {step < 3 ? (
                <button
                  type="button"
                  disabled={
                    (step === 1 && !canAdvanceFromStep1) ||
                    (step === 2 && !canAdvanceFromStep2)
                  }
                  onClick={() => {
                    playUiClick();
                    setStep((s) => (s + 1) as 1 | 2 | 3 | 4);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-cyan-500/25 hover:bg-cyan-500/35 disabled:opacity-40 border border-cyan-400 text-cyan-100 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
                >
                  <span>Next Step</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!sealConfirmed || !previewCardUrl || compositing || minting}
                  onClick={() => void handleMintPermanent()}
                  className="px-5 py-2.5 rounded-xl bg-amber-500/30 hover:bg-amber-500/40 disabled:opacity-40 border border-amber-400 text-amber-50 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-[0_0_24px_rgba(245,158,11,0.3)]"
                >
                  {minting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Lock className="w-4 h-4" />
                  )}
                  <span>Approve &amp; Lock Permanent Dossier</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
