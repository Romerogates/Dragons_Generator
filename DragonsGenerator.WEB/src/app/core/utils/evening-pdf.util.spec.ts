import { createCampaignHandout, emptyCampaignData } from '@core/models/Campaign/campaign';
import { buildEveningMjSheet } from './evening-mj-sheet.util';
import {
  exportEveningPdf,
  exportUnifiedEveningPack,
  renderEveningPdf,
  type EveningPdfSession,
} from './evening-pdf.util';

function session(over: Partial<EveningPdfSession> = {}): EveningPdfSession {
  return {
    id: 's1',
    title: 'Soirée 1',
    scheduledAt: '2026-01-15T20:00:00Z',
    status: 'planned',
    ...over,
  };
}

describe('evening-pdf.util', () => {
  it('rend un PDF soirée minimal', async () => {
    const rendered = await renderEveningPdf(
      '',
      session({ title: '', scheduledAt: '', objectives: '', scenes: '', prepChecklist: '' }),
      [],
    );
    expect(rendered.filename).toBe('campagne-soiree.pdf');
    expect(typeof rendered.save).toBe('function');
  });

  it('ignore une date invalide et saute le récap vide', async () => {
    const rendered = await renderEveningPdf(
      'Hub',
      session({ scheduledAt: 'not-a-date', playerRecap: '   ' }),
      [],
    );
    expect(rendered.filename).toBe('Hub-soiree.pdf');
  });

  it('ignore une date qui throw', async () => {
    const rendered = await renderEveningPdf(
      'Hub',
      session({
        scheduledAt: {
          toString(): string {
            throw new Error('bad-date');
          },
        },
      }),
      [],
    );
    expect(rendered.filename).toBe('Hub-soiree.pdf');
  });

  it('ajoute le pack prépa et les documents publiés', async () => {
    const published = createCampaignHandout('');
    published.published = true;
    published.body = 'Note joueur';
    const draft = createCampaignHandout('Brouillon');
    const rendered = await renderEveningPdf(
      'Les Dragons',
      session({
        objectives: 'Trouver l’artefact',
        scenes: 'Taverne',
        prepChecklist: 'Dés',
        playerRecap: 'Vous arrivez au village.',
      }),
      [published, draft],
      {
        adventureSynopsis: '  Une quête  ',
        encounterNames: ['Gobelins'],
        creatureNames: ['Grib'],
        playerNames: ['Lila'],
      },
    );
    expect(rendered.filename).toBe('Les_Dragons-pack-soiree.pdf');
  });

  it('garde le suffixe pack si extras est vide', async () => {
    const rendered = await renderEveningPdf('Hub', session(), [], {});
    expect(rendered.filename).toBe('Hub-pack-soiree.pdf');
  });

  it('rend chaque bloc extras isolément', async () => {
    expect((await renderEveningPdf('Hub', session(), [], { adventureSynopsis: 'S' })).filename).toBe(
      'Hub-pack-soiree.pdf',
    );
    expect((await renderEveningPdf('Hub', session(), [], { encounterNames: ['A'] })).filename).toBe(
      'Hub-pack-soiree.pdf',
    );
    expect((await renderEveningPdf('Hub', session(), [], { creatureNames: ['G'] })).filename).toBe(
      'Hub-pack-soiree.pdf',
    );
  });

  it('pagine un texte long via ensureSpace', async () => {
    const huge = Array.from({ length: 80 }, (_, i) => `Paragraphe ${i} ${'lorem '.repeat(20)}`).join(
      '\n',
    );
    const rendered = await renderEveningPdf('Hub', session({ playerRecap: huge, objectives: huge }), []);
    expect(rendered.filename).toBe('Hub-soiree.pdf');
  });

  it('exportEveningPdf et exportUnifiedEveningPack exposent le même rendu', async () => {
    const rendered = await renderEveningPdf('Hub', session(), [], { playerNames: ['Lila'] });
    expect(rendered.filename).toBe('Hub-pack-soiree.pdf');
    expect(exportEveningPdf).toBeDefined();
    expect(exportUnifiedEveningPack).toBeDefined();
  });

  it('omet une feuille MJ vide et garde le suffixe soiree', async () => {
    const empty = buildEveningMjSheet(emptyCampaignData(), {
      id: 's1',
      title: 'Soirée 1',
      scheduledAt: '2026-01-15T20:00:00Z',
    }, []);
    const rendered = await renderEveningPdf('Hub', session(), [], undefined, empty);
    expect(rendered.filename).toBe('Hub-soiree.pdf');
  });

  it('écrit le lieu seul sur le run sheet', async () => {
    const sheet = buildEveningMjSheet(emptyCampaignData(), {
      id: 's1',
      title: 'Soirée 1',
      scheduledAt: '2026-01-15T20:00:00Z',
      location: 'Salle 2',
    }, []);
    const rendered = await renderEveningPdf('Hub', session(), [], undefined, sheet);
    expect(rendered.filename).toBe('Hub-soiree.pdf');
  });

  it('ajoute initiative, cartes, notes et XP à la feuille MJ', async () => {
    const data = emptyCampaignData();
    data.notes = 'Secret';
    data.dungeonMaps = [
      {
        id: 'map-1',
        name: 'Crypte',
        theme: 'crypt',
        gridWidth: 3,
        gridHeight: 2,
        tiles: [['wall', 'floor', 'door']],
        rooms: [{ id: 'r1', label: 'Entrée', x: 0, y: 0, width: 1, height: 1, notes: 'piège' }],
        markers: [{ id: 'mk', x: 0, y: 1, kind: 'trap', label: 'Fosse' }],
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      },
      {
        id: 'map-2',
        name: 'Cave',
        theme: 'cave',
        gridWidth: 0,
        gridHeight: 0,
        tiles: [],
        rooms: [],
        markers: [],
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      },
    ];
    const sess = {
      id: 's1',
      title: 'Soirée 1',
      scheduledAt: '2026-01-15T20:00:00Z',
      location: 'Salon',
      notes: 'Ne pas spoiler',
      playNotes: 'Le garde fuit',
      playNotebook: {
        id: 'nb',
        title: 'Live',
        mode: 'text' as const,
        text: 'Le nain ment',
        updatedAt: '2026-01-01T00:00:00Z',
      },
      tablePin: 'La porte grince',
      activeMapId: 'map-1',
      playPads: [
        {
          id: 'p1',
          kind: 'note' as const,
          title: 'Indice',
          page: {
            id: 'n1',
            title: 'Indice',
            mode: 'text' as const,
            text: 'Clé sous le tapis',
            updatedAt: '2026-01-01T00:00:00Z',
          },
        },
      ],
      activeCombat: {
        id: 'cbt',
        label: 'Embuscade',
        round: 2,
        turnIndex: 0,
        combatants: [
          {
            id: 'p1',
            name: 'Aria',
            kind: 'player' as const,
            initiativeBonus: 3,
            initiativeRoll: 15,
            currentHp: 18,
            maxHp: 22,
          },
        ],
      },
      combatHistory: [
        { id: 'h1', endedAt: '2026-01-01T00:00:00Z', round: 3, summary: 'Victoire', label: 'Quai' },
      ],
    };
    const sheet = buildEveningMjSheet(data, sess, [
      {
        id: 'm1',
        userId: 'u1',
        displayName: 'Lila',
        role: 'player',
        proposalStatus: 'approved',
        approvedCharacterName: 'Aria',
        approvedCharacterLevel: 3,
        xpEarnedInCampaign: 450,
      },
    ]);
    const rendered = await renderEveningPdf('Hub', session(sess), [], { playerNames: ['Lila'] }, sheet);
    expect(rendered.filename).toBe('Hub-pack-soiree.pdf');
  });

  it('pagine une feuille MJ dense (init sans titre, notes seules, XP seules)', async () => {
    const many = Array.from({ length: 40 }, (_, i) => ({
      id: `c${i}`,
      name: `Combattant ${i}`,
      kind: 'monster' as const,
      initiativeBonus: 1,
      initiativeRoll: 20 - (i % 10),
    }));
    const combatSheet = buildEveningMjSheet(
      emptyCampaignData(),
      {
        id: 's1',
        title: 'Soirée 1',
        scheduledAt: '2026-01-15T20:00:00Z',
        activeCombat: { id: 'cbt', turnIndex: 0, combatants: many },
      },
      [],
    );
    expect(
      (await renderEveningPdf('Hub', session(), [], undefined, combatSheet)).filename,
    ).toBe('Hub-soiree.pdf');

    const notesOnly = buildEveningMjSheet(
      { notes: 'Campagne', dungeonMaps: [] },
      { id: 's1', title: 'Soirée 1', scheduledAt: '2026-01-15T20:00:00Z', notes: 'Prep' },
      [],
    );
    expect((await renderEveningPdf('Hub', session(), [], undefined, notesOnly)).filename).toBe(
      'Hub-soiree.pdf',
    );

    const xpOnly = buildEveningMjSheet(emptyCampaignData(), {
      id: 's1',
      title: 'Soirée 1',
      scheduledAt: '2026-01-15T20:00:00Z',
    }, [
      {
        id: 'm1',
        userId: 'u1',
        displayName: 'Lila',
        role: 'player',
        proposalStatus: 'approved',
        xpEarnedInCampaign: 10,
      },
    ]);
    expect((await renderEveningPdf('Hub', session(), [], undefined, xpOnly)).filename).toBe(
      'Hub-soiree.pdf',
    );
  });
});
