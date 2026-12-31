import type { CampaignHandout, CampaignSession } from '@core/models/Campaign/campaign';
import { handoutPlayerBody } from '@core/models/Campaign/campaign';
import type { DungeonTileKind } from '@core/models/Campaign/dungeon-map';
import {
  eveningMjSheetHasNotes,
  eveningMjSheetHasTable,
  type EveningMjMap,
  type EveningMjSheet,
} from '@core/utils/evening-mj-sheet.util';

export interface EveningPackExtras {
  adventureSynopsis?: string;
  encounterNames?: string[];
  creatureNames?: string[];
  playerNames?: string[];
}

/** Construit le PDF soirée (sans déclencher le téléchargement). */
export type EveningPdfSession = Omit<CampaignSession, 'scheduledAt'> & {
  scheduledAt?: string | { toString(): string };
};

type JsPdfDoc = {
  internal: { pageSize: { getWidth(): number; getHeight(): number } };
  setFont(name: string, style?: string): void;
  setFontSize(n: number): void;
  setFillColor(r: number, g?: number, b?: number): void;
  text(text: string, x: number, y: number): void;
  splitTextToSize(text: string, maxW: number): string[] | string;
  addPage(): void;
  rect(x: number, y: number, w: number, h: number, style?: string): void;
  save(filename: string): void;
};

export async function renderEveningPdf(
  campaignTitle: string,
  session: EveningPdfSession,
  handouts: CampaignHandout[],
  extras?: EveningPackExtras,
  mjSheet?: EveningMjSheet,
): Promise<{ filename: string; save: () => void }> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' }) as unknown as JsPdfDoc;
  const margin = 48;
  const pageW = doc.internal.pageSize.getWidth();
  const maxW = pageW - margin * 2;
  const pos = { y: margin };

  const ensureSpace = (need: number) => {
    if (pos.y + need > doc.internal.pageSize.getHeight() - margin) {
      doc.addPage();
      pos.y = margin;
    }
  };

  const writeWrapped = (text: string, fontSize: number, style: 'normal' | 'bold' = 'normal') => {
    doc.setFont('helvetica', style);
    doc.setFontSize(fontSize);
    const lines = doc.splitTextToSize(text || '—', maxW) as string[];
    for (const line of lines) {
      ensureSpace(fontSize + 6);
      doc.text(line, margin, pos.y);
      pos.y += fontSize + 4;
    }
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(campaignTitle || 'Campagne', margin, pos.y);
  pos.y += 22;
  writeWrapped(session.title?.trim() || 'Session', 13, 'bold');
  if (session.scheduledAt) {
    try {
      const d = new Date(String(session.scheduledAt));
      if (!Number.isNaN(d.getTime())) {
        writeWrapped(d.toLocaleString('fr-FR'), 10);
      }
    } catch {
      /* ignore */
    }
  }
  if (mjSheet?.location) {
    writeWrapped(`Lieu : ${mjSheet.location}`, 10);
  }
  pos.y += 8;

  writeWrapped('Objectifs', 12, 'bold');
  writeWrapped(session.objectives?.trim() || '(aucun)', 10);
  pos.y += 6;
  writeWrapped('Scènes', 12, 'bold');
  writeWrapped(session.scenes?.trim() || '(aucune)', 10);
  pos.y += 6;
  writeWrapped('Checklist', 12, 'bold');
  writeWrapped(session.prepChecklist?.trim() || '(vide)', 10);
  pos.y += 6;
  if (session.playerRecap?.trim()) {
    writeWrapped('Récap joueurs', 12, 'bold');
    writeWrapped(session.playerRecap.trim(), 10);
  }

  if (mjSheet && (eveningMjSheetHasNotes(mjSheet) || eveningMjSheetHasTable(mjSheet))) {
    doc.addPage();
    pos.y = margin;
    writeWrapped('Feuille MJ', 14, 'bold');
    pos.y += 4;
    writeMjSheet(mjSheet, writeWrapped, ensureSpace, pos, doc, margin, maxW);
  }

  if (
    extras &&
    (extras.adventureSynopsis?.trim() ||
      extras.encounterNames?.length ||
      extras.creatureNames?.length ||
      extras.playerNames?.length)
  ) {
    doc.addPage();
    pos.y = margin;
    writeWrapped('Pack table (prépa)', 14, 'bold');
    pos.y += 4;
    if (extras.playerNames?.length) {
      writeWrapped('Joueurs', 12, 'bold');
      writeWrapped(extras.playerNames.join(', '), 10);
      pos.y += 4;
    }
    if (extras.adventureSynopsis?.trim()) {
      writeWrapped('Synopsis', 12, 'bold');
      writeWrapped(extras.adventureSynopsis.trim().slice(0, 1200), 10);
      pos.y += 4;
    }
    if (extras.encounterNames?.length) {
      writeWrapped('Rencontres', 12, 'bold');
      writeWrapped(extras.encounterNames.map((n, i) => `${i + 1}. ${n}`).join('\n'), 10);
      pos.y += 4;
    }
    if (extras.creatureNames?.length) {
      writeWrapped('Créatures', 12, 'bold');
      writeWrapped(extras.creatureNames.join(', '), 10);
    }
  }

  const published = handouts.filter((h) => h.published);
  for (const h of published) {
    doc.addPage();
    pos.y = margin;
    writeWrapped(h.title?.trim() || 'Document', 14, 'bold');
    pos.y += 4;
    writeWrapped(handoutPlayerBody(h).trim() || '(vide)', 10);
  }

  const safe = (campaignTitle || 'campagne').replace(/[^\w-]+/g, '_').slice(0, 40);
  const suffix = extras ? 'pack-soiree' : 'soiree';
  const filename = `${safe}-${suffix}.pdf`;
  return { filename, save: () => doc.save(filename) };
}

/** Export PDF « soirée » : run sheet + feuille MJ + documents publiés (+ prépa optionnelle). */
export async function exportEveningPdf(
  campaignTitle: string,
  session: CampaignSession,
  handouts: CampaignHandout[],
  extras?: EveningPackExtras,
  mjSheet?: EveningMjSheet,
): Promise<void> {
  const rendered = await renderEveningPdf(campaignTitle, session, handouts, extras, mjSheet);
  rendered.save();
}

/** Pack soirée unifié = run sheet + feuille MJ + prépa + docs publiés. */
export async function exportUnifiedEveningPack(
  campaignTitle: string,
  session: CampaignSession,
  handouts: CampaignHandout[],
  extras: EveningPackExtras,
  mjSheet?: EveningMjSheet,
): Promise<void> {
  await exportEveningPdf(campaignTitle, session, handouts, extras, mjSheet);
}

function writeMjSheet(
  sheet: EveningMjSheet,
  writeWrapped: (text: string, fontSize: number, style?: 'normal' | 'bold') => void,
  ensureSpace: (need: number) => void,
  pos: { y: number },
  doc: JsPdfDoc,
  margin: number,
  maxW: number,
): void {
  if (eveningMjSheetHasTable(sheet) && sheet.initiativeLines.length) {
    const title = sheet.combatTitle ? `Initiative — ${sheet.combatTitle}` : 'Initiative';
    writeWrapped(sheet.round ? `${title} · manche ${sheet.round}` : title, 12, 'bold');
    writeWrapped(sheet.initiativeLines.join('\n'), 10);
    pos.y += 6;
  }

  if (sheet.maps.length) {
    writeWrapped('Cartes', 12, 'bold');
    for (const map of sheet.maps) {
      writeMap(map, writeWrapped, ensureSpace, pos, doc, margin, maxW);
    }
    pos.y += 4;
  }

  if (eveningMjSheetHasNotes(sheet)) {
    writeWrapped('Notes MJ', 12, 'bold');
    if (sheet.tablePin) writeWrapped(`Épingle : ${sheet.tablePin}`, 10);
    if (sheet.notes) writeWrapped(`Prépa : ${sheet.notes}`, 10);
    if (sheet.playNotes) writeWrapped(`Live : ${sheet.playNotes}`, 10);
    if (sheet.playNotebook) writeWrapped(`Carnet : ${sheet.playNotebook}`, 10);
    if (sheet.campaignNotes) writeWrapped(`Campagne : ${sheet.campaignNotes}`, 10);
    for (const pad of sheet.padLines) writeWrapped(pad, 10);
    pos.y += 6;
  }

  if (sheet.xpLines.length) {
    writeWrapped('XP campagne', 12, 'bold');
    writeWrapped(sheet.xpLines.join('\n'), 10);
    pos.y += 6;
  }

  if (sheet.combatHistoryLines.length) {
    writeWrapped('Combats récents', 12, 'bold');
    writeWrapped(sheet.combatHistoryLines.map((l, i) => `${i + 1}. ${l}`).join('\n'), 10);
  }
}

function writeMap(
  map: EveningMjMap,
  writeWrapped: (text: string, fontSize: number, style?: 'normal' | 'bold') => void,
  ensureSpace: (need: number) => void,
  pos: { y: number },
  doc: JsPdfDoc,
  margin: number,
  maxW: number,
): void {
  writeWrapped(map.active ? `${map.name} (en cours)` : map.name, 11, 'bold');
  if (map.grid) {
    drawMiniMap(doc, map.grid, margin, pos, maxW, ensureSpace);
  }
  if (map.roomLines.length) writeWrapped(map.roomLines.join('\n'), 10);
  if (map.markerLines.length) writeWrapped(map.markerLines.join('\n'), 10);
  pos.y += 4;
}

function drawMiniMap(
  doc: JsPdfDoc,
  grid: { width: number; height: number; tiles: DungeonTileKind[][] },
  margin: number,
  pos: { y: number },
  maxW: number,
  ensureSpace: (need: number) => void,
): void {
  const maxH = 220;
  const cell = Math.max(
    2,
    Math.min(8, Math.floor(maxW / grid.width) || 2, Math.floor(maxH / grid.height) || 2),
  );
  const mapH = cell * grid.height;
  ensureSpace(mapH + 8);
  const top = pos.y;
  for (let row = 0; row < grid.height; row++) {
    for (let col = 0; col < grid.width; col++) {
      const [r, g, b] = tileColor(grid.tiles[row]?.[col]);
      doc.setFillColor(r, g, b);
      doc.rect(margin + col * cell, top + row * cell, cell, cell, 'F');
    }
  }
  pos.y = top + mapH + 8;
}

function tileColor(kind: DungeonTileKind | undefined): [number, number, number] {
  if (kind === 'floor') return [222, 210, 186];
  if (kind === 'door') return [184, 132, 58];
  return [48, 52, 60];
}
