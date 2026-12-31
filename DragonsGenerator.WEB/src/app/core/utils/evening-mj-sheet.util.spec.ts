import { emptyCampaignData, type CampaignMember, type CampaignSession } from '@core/models/Campaign/campaign';
import type { CampaignDungeonMap } from '@core/models/Campaign/dungeon-map';
import {
  buildEveningMjSheet,
  eveningMjSheetHasContent,
  eveningMjSheetHasNotes,
  eveningMjSheetHasTable,
} from './evening-mj-sheet.util';

function session(over: Partial<CampaignSession> = {}): CampaignSession {
  return {
    id: 's1',
    title: 'Soirée',
    scheduledAt: '2026-12-31T18:00:00Z',
    ...over,
  };
}

function player(over: Partial<CampaignMember> = {}): CampaignMember {
  return {
    id: 'm1',
    userId: 'u1',
    displayName: 'Lila',
    role: 'player',
    proposalStatus: 'approved',
    approvedCharacterName: 'Aria',
    approvedCharacterLevel: 3,
    xpEarnedInCampaign: 450,
    ...over,
  };
}

function dungeon(over: Partial<CampaignDungeonMap> = {}): CampaignDungeonMap {
  return {
    id: 'map-1',
    name: 'Crypte',
    theme: 'crypt',
    gridWidth: 2,
    gridHeight: 2,
    tiles: [
      ['wall', 'floor'],
      ['door', 'floor'],
    ],
    rooms: [{ id: 'r1', label: 'Entrée', x: 0, y: 0, width: 1, height: 1, notes: 'piège' }],
    markers: [],
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    ...over,
  };
}

describe('evening-mj-sheet.util', () => {
  it('reste vide sans table ni notes', () => {
    const sheet = buildEveningMjSheet(emptyCampaignData(), session(), []);
    expect(eveningMjSheetHasNotes(sheet)).toBe(false);
    expect(eveningMjSheetHasTable(sheet)).toBe(false);
    expect(eveningMjSheetHasContent(sheet)).toBe(false);
    expect(sheet.initiativeLines).toEqual([]);
  });

  it('ordonne l’initiative et marque les hors-combat', () => {
    const sheet = buildEveningMjSheet(
      emptyCampaignData(),
      session({
        activeCombat: {
          id: 'cbt',
          label: 'Embuscade',
          round: 2,
          turnIndex: 0,
          combatants: [
            {
              id: 'g1',
              name: 'Gobelin',
              kind: 'monster',
              initiativeBonus: 2,
              initiativeRoll: 10,
              currentHp: 0,
              maxHp: 7,
            },
            {
              id: 'p1',
              name: 'Aria',
              kind: 'player',
              initiativeBonus: 3,
              initiativeRoll: 15,
              currentHp: 18,
              maxHp: 22,
            },
          ],
        },
      }),
      [],
    );
    expect(sheet.combatTitle).toBe('Embuscade');
    expect(sheet.round).toBe(2);
    expect(sheet.initiativeLines[0]).toContain('Aria');
    expect(sheet.initiativeLines[1]).toContain('hors combat');
    expect(eveningMjSheetHasTable(sheet)).toBe(true);
  });

  it('liste cartes, salles, notes et XP', () => {
    const data = emptyCampaignData();
    data.notes = 'Secret MJ';
    data.dungeonMaps = [
      dungeon(),
      dungeon({ id: 'map-2', name: 'Cave', rooms: [], tiles: [] }),
    ];
    const sheet = buildEveningMjSheet(
      data,
      session({
        location: '  Salon  ',
        notes: 'Ne pas spoiler',
        playNotes: 'Le garde fuit',
        playNotebook: {
          id: 'nb1',
          title: 'Live',
          mode: 'text',
          text: 'Le nain ment',
          updatedAt: '2026-01-01T00:00:00Z',
        },
        tablePin: 'La porte grince',
        activeMapId: 'map-1',
        playPads: [
          {
            id: 'p1',
            kind: 'note',
            title: 'Indice',
            page: {
              id: 'n1',
              title: 'Indice',
              mode: 'text',
              text: 'Clé sous le tapis',
              updatedAt: '2026-01-01T00:00:00Z',
            },
          },
          {
            id: 'p2',
            kind: 'checklist',
            title: 'À faire',
            items: [{ id: 'i1', text: 'Lancer l’init', done: true }],
          },
          { id: 'p3', kind: 'note', title: 'Vide' },
        ],
        combatHistory: [
          { id: 'h1', endedAt: '2026-01-01T00:00:00Z', round: 3, summary: 'Victoire', label: 'Quai' },
        ],
      }),
      [
        player(),
        player({
          id: 'm2',
          displayName: 'Noa',
          approvedCharacterName: null,
          approvedCharacterLevel: null,
          xpEarnedInCampaign: 0,
        }),
        player({ id: 'dm1', displayName: 'MJ', role: 'dm', xpEarnedInCampaign: 99 }),
      ],
    );
    expect(sheet.location).toBe('Salon');
    expect(eveningMjSheetHasNotes(sheet)).toBe(true);
    expect(sheet.padLines.some((l) => l.includes('Clé sous le tapis'))).toBe(true);
    expect(sheet.playNotebook).toBe('Le nain ment');
    expect(sheet.maps[0].active).toBe(true);
    expect(sheet.maps[0].grid?.width).toBe(2);
    expect(sheet.maps[0].roomLines[0]).toContain('piège');
    expect(sheet.maps[1].grid).toBeUndefined();
    expect(sheet.xpLines).toHaveSize(2);
    expect(sheet.xpLines[0]).toContain('450 XP');
    expect(sheet.xpLines[1]).toContain('Noa');
    expect(sheet.combatHistoryLines[0]).toContain('Victoire');
    expect(eveningMjSheetHasContent(sheet)).toBe(true);
  });

  it('dessine la première carte si aucune n’est attribuée', () => {
    const data = emptyCampaignData();
    data.dungeonMaps = [
      dungeon({
        name: '  ',
        rooms: [{ id: 'r', label: '', x: 0, y: 0, width: 1, height: 1 }],
        markers: [{ id: 'mk', x: 1, y: 0, kind: 'trap', notes: '  fosse  ' }],
        tiles: [],
      }),
    ];
    const sheet = buildEveningMjSheet(
      data,
      session({
        activeMapId: null,
        playNotebook: {
          id: 'nb2',
          title: 'Ink',
          mode: 'ink',
          inkStrokes: [{ color: '#000', width: 2, points: [{ x: 1, y: 1 }] }],
          updatedAt: '2026-01-01T00:00:00Z',
        },
      }),
      undefined,
    );
    expect(sheet.maps[0].active).toBe(false);
    expect(sheet.maps[0].name).toBe('Carte');
    expect(sheet.maps[0].roomLines[0]).toContain('Salle 1');
    expect(sheet.maps[0].markerLines[0]).toContain('fosse');
    expect(sheet.maps[0].grid).toBeUndefined();
    expect(sheet.playNotebook).toBe('(notes au stylet)');
    expect(sheet.xpLines).toEqual([]);
  });

  it('omet une grille trop grande et un combattant sans jet', () => {
    const data = emptyCampaignData();
    data.dungeonMaps = [dungeon({ gridWidth: 60, gridHeight: 60, tiles: [['floor']] })];
    const sheet = buildEveningMjSheet(
      data,
      session({
        activeMapId: 'map-1',
        activeCombat: {
          id: 'cbt',
          turnIndex: 0,
          combatants: [
            {
              id: 'p1',
              name: 'Aria',
              kind: 'player',
              initiativeBonus: 2,
              currentHp: 10,
            },
          ],
        },
        combatHistory: [{ id: 'h2', endedAt: '2026-01-01T00:00:00Z', round: 1, summary: '' }],
        playPads: [{ id: 'empty-check', kind: 'checklist', title: '  ', items: [{ id: 'x', text: '  ' }] }],
      }),
      [player({ displayName: '', approvedCharacterName: '  ', approvedCharacterLevel: null })],
    );
    expect(sheet.maps[0].grid).toBeUndefined();
    expect(sheet.initiativeLines[0]).toContain('init —');
    expect(sheet.initiativeLines[0]).not.toContain('PV');
    expect(sheet.combatHistoryLines[0]).toBe('Combat · manche 1');
    expect(sheet.padLines).toEqual([]);
    expect(sheet.xpLines[0]).toContain('Joueur');
    expect(sheet.combatTitle).toBeUndefined();
  });

  it('couvre les champs optionnels vides', () => {
    const data = emptyCampaignData();
    data.dungeonMaps = [
      dungeon({
        rooms: undefined as unknown as [],
        markers: [{ id: 'mk', x: 0, y: 0, kind: 'chest' }],
        tiles: undefined as unknown as [],
        gridWidth: 0,
        gridHeight: 0,
      }),
    ];
    const sheet = buildEveningMjSheet(
      data,
      session({
        activeMapId: 'map-1',
        playNotebook: {
          id: 'nb3',
          title: 'Vide',
          mode: 'text',
          text: '   ',
          inkStrokes: [],
          updatedAt: '2026-01-01T00:00:00Z',
        },
        playPads: [
          { id: 'n', kind: 'note', title: '  ', page: { id: 'p', title: 'p', mode: 'text', text: 'ok', updatedAt: 'x' } },
          {
            id: 'c',
            kind: 'checklist',
            title: '',
            items: [{ id: 'i', text: 'Pas fait', done: false }],
          },
        ],
        activeCombat: {
          id: 'cbt',
          turnIndex: 0,
          combatants: [
            {
              id: 'm',
              name: 'Orc',
              kind: 'monster',
              initiativeBonus: 0,
              initiativeRoll: 8,
              defeated: true,
            },
          ],
        },
        combatHistory: Array.from({ length: 8 }, (_, i) => ({
          id: `h${i}`,
          endedAt: '2026-01-01T00:00:00Z',
          round: i + 1,
          summary: `Fin ${i}`,
        })),
      }),
      [player({ xpEarnedInCampaign: undefined as unknown as number, approvedCharacterLevel: 2 })],
    );
    expect(sheet.playNotebook).toBeUndefined();
    expect(sheet.maps[0].roomLines).toEqual([]);
    expect(sheet.maps[0].markerLines[0]).toContain('chest');
    expect(sheet.maps[0].grid).toBeUndefined();
    expect(sheet.padLines[0]).toContain('Note — ok');
    expect(sheet.padLines[1]).toContain('☐');
    expect(sheet.initiativeLines[0]).toContain('hors combat');
    expect(sheet.combatHistoryLines).toHaveSize(6);
    expect(sheet.xpLines[0]).toContain('0 XP');
  });
});

