import type { DriveImageIdsMap, VisualCanonKey } from '../types/horizon';

const SPOILER_BLOCK_RE =
  /nova\s*gloom|lucent\s*geode|geode\s*cavern|luminous\s*vault|zypurium/i;

export function extractDriveFileId(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  // Match /file/d/FILE_ID or /d/FILE_ID
  const pathMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]{12,100})/);
  if (pathMatch?.[1]) return pathMatch[1];

  // Match ?id=FILE_ID or &id=FILE_ID
  const queryMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{12,100})/);
  if (queryMatch?.[1]) return queryMatch[1];

  // Raw Drive file ID fallback
  if (/^[a-zA-Z0-9_-]{15,100}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

export function getDrivePrimaryUrl(fileId: string): string {
  return `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}=w1920`;
}

export function getDriveFallbackUrl(fileId: string): string {
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w1920`;
}

export function matchCanonAssetKeyFromLabel(label: string): VisualCanonKey | null {
  const clean = label.trim();
  if (!clean || SPOILER_BLOCK_RE.test(clean)) return null;

  if (/glowfin/i.test(clean)) return 'glowfinLagoon';
  if (/verdant/i.test(clean)) return 'verdantShoals';
  if (/crystal/i.test(clean)) return 'crystalReef';
  if (/tidecaller|sanctum/i.test(clean)) return 'tidecallersSanctum';
  if (/shipyard/i.test(clean)) return 'shipyardSector';
  if (/liminal|labyrinth/i.test(clean)) return 'liminalLabyrinth';
  if (/abyssal/i.test(clean)) return 'abyssalFrontier';

  if (
    /aurelia.*map|planetary\s*map|depth\s*map|\bday\s*one\b|\bmap\s*1\b/i.test(clean) &&
    !/subterranean|sub\s*map|abyssal|archipelago|both|stage\s*[234]|map\s*[234]/i.test(clean)
  ) {
    return 'aureliaMap';
  }
  if (/insignia|logo|emblem|crest/i.test(clean)) {
    return 'horizonInsignia';
  }
  if (/interior|bridge|horizon/i.test(clean)) {
    return 'horizonInterior';
  }

  return null;
}

export interface BulkDriveParseResult {
  parsedIds: Partial<DriveImageIdsMap>;
  matchedCount: number;
  skippedSpoilers: number;
  unmatchedLines: string[];
}

export function parseAureliaLinksText(
  rawText: string,
  abyssalVisible: boolean
): BulkDriveParseResult {
  const parsedIds: Partial<DriveImageIdsMap> = {};
  let matchedCount = 0;
  let skippedSpoilers = 0;
  const unmatchedLines: string[] = [];

  const lines = rawText.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || line.startsWith('//')) continue;

    if (SPOILER_BLOCK_RE.test(line)) {
      skippedSpoilers++;
      continue;
    }

    const fileId = extractDriveFileId(line);
    if (!fileId) {
      if (/http/i.test(line)) {
        unmatchedLines.push(line.slice(0, 72));
      }
      continue;
    }

    // Isolate the label portion before the URL
    const labelPart = line.replace(/https?:\/\/\S+/gi, '').trim();
    const key = matchCanonAssetKeyFromLabel(labelPart || line);

    if (!key) {
      unmatchedLines.push(line.slice(0, 72));
      continue;
    }

    if (key === 'abyssalFrontier' && !abyssalVisible) {
      skippedSpoilers++;
      continue;
    }

    parsedIds[key] = fileId;
    matchedCount++;
  }

  return { parsedIds, matchedCount, skippedSpoilers, unmatchedLines };
}
