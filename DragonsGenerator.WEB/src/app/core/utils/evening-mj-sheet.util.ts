import type { CampaignData, CampaignMember, CampaignSession } from '@core/models/Campaign/campaign';
import type { CampaignDungeonMap, DungeonTileKind } from '@core/models/Campaign/dungeon-map';
import {
  combatantInitiativeTotal,
  isCombatantDefeated,
  sortedTurnOrder,
} from '@core/utils/combat-tracker.util';

export interface EveningMjMap {
  name: string;
  active: boolean;
  roomLines: string[];
  markerLines: string[];
  grid?: { width: number; height: number; tiles: DungeonTileKind[][] };
}

export interface EveningMjSheet {
  location?: string;
  notes?: string;
  playNotes?: string;
  playNotebook?: string;
  tablePin?: string;
  campaignNotes?: string;
  padLines: string[];
  combatTitle?: string;
  round?: number;
  initiativeLines: string[];
  maps: EveningMjMap[];
  xpLines: string[];
  combatHistoryLines: string[];
}

/** Assemble la feuille MJ du soir : init, cartes, notes, XP. */
export function buildEveningMjSheet(
  data: Pick<CampaignData, 'notes' | 'dungeonMaps'>,
  session: CampaignSession,
  members: CampaignMember[] | undefined,
): EveningMjSheet {
  const maps = data.dungeonMaps ?? [];
  const activeId = session.activeMapId ?? null;
  const active = maps.find((m) => m.id === activeId) ?? null;
  const drawMap = active ?? maps[0] ?? null;

  return {
    location: trimOrUndef(session.location),
    notes: trimOrUndef(session.notes),
    playNotes: trimOrUndef(session.playNotes),
    playNotebook:
      trimOrUndef(session.playNotebook?.text) ??
      (session.playNotebook?.inkStrokes?.length ? '(notes au stylet)' : undefined),
    tablePin: trimOrUndef(session.tablePin ?? undefined),
    campaignNotes: trimOrUndef(data.notes),
    padLines: padLines(session),
    combatTitle: trimOrUndef(session.activeCombat?.label),
    round: session.activeCombat?.round,
    initiativeLines: initiativeLines(session),
    maps: maps.map((m) => toEveningMap(m, m.id === activeId, m.id === drawMap?.id)),
    xpLines: xpLines(members),
    combatHistoryLines: (session.combatHistory ?? [])
      .slice(-6)
      .map((h) => {
        const label = h.label?.trim() || 'Combat';
        const summary = h.summary?.trim();
        return summary ? `${label} · manche ${h.round} — ${summary}` : `${label} · manche ${h.round}`;
      }),
  };
}

export function eveningMjSheetHasNotes(sheet: EveningMjSheet): boolean {
  return !!(
    sheet.notes ||
    sheet.playNotes ||
    sheet.playNotebook ||
    sheet.tablePin ||
    sheet.campaignNotes ||
    sheet.padLines.length
  );
}

export function eveningMjSheetHasTable(sheet: EveningMjSheet): boolean {
  return !!(
    sheet.initiativeLines.length ||
    sheet.maps.length ||
    sheet.xpLines.length ||
    sheet.combatHistoryLines.length
  );
}

export function eveningMjSheetHasContent(sheet: EveningMjSheet): boolean {
  return !!(sheet.location || eveningMjSheetHasNotes(sheet) || eveningMjSheetHasTable(sheet));
}

function trimOrUndef(value: string | undefined | null): string | undefined {
  const t = value?.trim();
  return t ? t : undefined;
}

function padLines(session: CampaignSession): string[] {
  const lines: string[] = [];
  for (const pad of session.playPads ?? []) {
    const title = pad.title?.trim() || (pad.kind === 'checklist' ? 'Checklist' : 'Note');
    if (pad.kind === 'checklist') {
      const items: string[] = [];
      for (const it of pad.items ?? []) {
        const t = it.text?.trim();
        if (!t) continue;
        items.push(`  ${it.done ? '✓' : '☐'} ${t}`);
      }
      if (items.length) lines.push(`${title}\n${items.join('\n')}`);
      continue;
    }
    const text = pad.page?.text?.trim();
    if (text) lines.push(`${title} — ${text}`);
  }
  return lines;
}

function initiativeLines(session: CampaignSession): string[] {
  const combat = session.activeCombat;
  if (!combat?.combatants?.length) return [];
  return sortedTurnOrder(combat).map((c, i) => {
    const init = combatantInitiativeTotal(c);
    const initLabel = init == null ? '—' : String(init);
    const hp =
      c.currentHp != null && c.maxHp != null ? ` · PV ${c.currentHp}/${c.maxHp}` : '';
    const dead = isCombatantDefeated(c) ? ' · hors combat' : '';
    return `${i + 1}. ${c.name} · init ${initLabel}${hp}${dead}`;
  });
}

function toEveningMap(
  map: CampaignDungeonMap,
  active: boolean,
  withGrid: boolean,
): EveningMjMap {
  const rooms = (map.rooms ?? []).map((r, i) => {
    const label = r.label?.trim() || `Salle ${i + 1}`;
    const notes = r.notes?.trim();
    return notes ? `${i + 1}. ${label} — ${notes}` : `${i + 1}. ${label}`;
  });
  const markers = (map.markers ?? [])
    .map((mk, i) => {
      const label = mk.label?.trim() || mk.kind;
      const notes = mk.notes?.trim();
      const base = `${i + 1}. ${label} (${mk.x},${mk.y})`;
      return notes ? `${base} — ${notes}` : base;
    });
  const tiles = map.tiles;
  const width = map.gridWidth || tiles?.[0]?.length || 0;
  const height = map.gridHeight || tiles?.length || 0;
  const cellCount = width * height;
  const grid =
    withGrid && tiles?.length && width > 0 && height > 0 && cellCount <= 2500
      ? { width, height, tiles }
      : undefined;
  return {
    name: map.name?.trim() || 'Carte',
    active,
    roomLines: rooms,
    markerLines: markers,
    grid,
  };
}

function xpLines(members: CampaignMember[] | undefined): string[] {
  return (members ?? [])
    .filter((m) => m.role === 'player')
    .map((m) => {
      const hero = m.approvedCharacterName?.trim();
      const level = m.approvedCharacterLevel;
      const who = hero
        ? `${m.displayName || 'Joueur'} — ${hero}${level ? ` (niv. ${level})` : ''}`
        : m.displayName || 'Joueur';
      return `${who} · ${m.xpEarnedInCampaign ?? 0} XP`;
    });
}
