import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { signal } from '@angular/core';
import { zonelessTestProviders } from '@testing/zoneless-test-providers';
import { normalizeBackground } from '@core/utils/background-data.adapter';
import { DataService } from '@core/services/data.service';
import { CharacterBuilderService } from '@core/services/character-builder.service';
import { BackgroundStep } from './background-step';
import type { Background } from '@core/models/Backgrounds/background';

const MOCK_ERUDIT = normalizeBackground({
  id: 'bg-erudit',
  name: 'Érudit',
  data: {
    preset: true,
    source: { book: '', pages: '' },
    proficiencies: {
      skills: { fixed: ['skill-arcanes'], chooseCount: 0, options: [] },
      tools: {
        fixed: [],
        choose: [
          {
            chooseCount: 1,
            options: [{ type: 'instrument', any: true }],
          },
        ],
      },
      languages: { choiceCount: 2 },
    },
    equipment: {
      fixed: [{ id: 'gr-sac-derudit', name: "Sac d'érudit", qty: 1, location: 'backpack' }],
      choose: [
        {
          name: 'Outil de calligraphie',
          pool: [{ id: 'tl-necessaire-de-calligraphe', qty: 1 }],
        },
      ],
      currency: { or: 10 },
    },
    privilege: { id: 'priv-erudit', name: 'Bibliothèque', desc: 'Accès privilégié aux archives.' },
    flavor: { summary: 'Une vie passée à étudier.', adventureHook: null },
    personalityTables: {
      traits: { die: 'd8', entries: [{ roll: 1, text: 'Je cite des textes anciens.' }] },
      ideals: { die: 'd8', entries: [{ roll: 1, text: 'La connaissance doit être partagée.', alignment: 'LB' }] },
      bonds: { die: 'd8', entries: [{ roll: 1, text: 'Mon mentor compte plus que tout.' }] },
      flaws: { die: 'd8', entries: [{ roll: 1, text: 'Je cache mes sources.' }] },
    },
  },
} satisfies Background);

const MOCK_CUSTOM = normalizeBackground({
  id: 'bg-custom',
  name: 'Personnalisé',
  data: {
    preset: false,
    source: { book: '', pages: '' },
    proficiencies: {
      skills: { chooseCount: 0, options: [] },
      tools: { fixed: [], choose: [] },
      languages: { choiceCount: 0 },
    },
    equipment: { fixed: [], choose: [], currency: { or: 0 } },
    privilege: { id: 'priv-custom', name: null, desc: null },
    flavor: { summary: 'Historique sur mesure.', adventureHook: null },
    personalityTables: null,
  },
} satisfies Background);

describe('BackgroundStep', () => {
  let component: BackgroundStep;
  let fixture: ComponentFixture<BackgroundStep>;
  let setBackgroundSpy: jasmine.Spy;
  let nextStepSpy: jasmine.Spy;

  beforeEach(async () => {
    setBackgroundSpy = jasmine.createSpy('setBackground');
    nextStepSpy = jasmine.createSpy('nextStep');

    await TestBed.configureTestingModule({
      imports: [BackgroundStep],
      providers: [
        ...zonelessTestProviders,
        {
          provide: DataService,
          useValue: { getBackgrounds: () => of([MOCK_ERUDIT, MOCK_CUSTOM]) },
        },
        {
          provide: CharacterBuilderService,
          useValue: {
            creation: signal({
              speciesName: 'Humain',
              civilizationName: 'Ajagar',
              backgroundId: null,
            }),
            setBackground: setBackgroundSpy,
            nextStep: nextStepSpy,
            previousStep: jasmine.createSpy('previousStep'),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BackgroundStep);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads backgrounds and builds tool choice groups for preset', () => {
    expect(component.loading()).toBeFalse();
    expect(component.backgrounds().length).toBe(2);

    component.selectBackground('bg-erudit');
    fixture.detectChanges();

    expect(component.phase()).toBe('configure');
    expect(component.isCustom()).toBeFalse();
    expect(component.maxSkills()).toBe(0);
    expect(component.maxLanguages()).toBe(2);
    expect(component.toolChoiceGroups().length).toBe(1);
    expect(component.toolChoiceGroups()[0].options[0].label).toContain('Instrument');
  });

  it('validates custom background before confirm', () => {
    component.selectBackground('bg-custom');
    fixture.detectChanges();

    expect(component.isConfigValid()).toBeFalse();
    expect(component.validationMessages().length).toBeGreaterThan(0);

    component.customBgName.set('Exilé des brumes');
    component.customPrivilegeName.set('Contacts');
    component.customPrivilegeDesc.set('Un réseau d’informateurs.');
    fixture.detectChanges();
    expect(component.isConfigValid()).toBeTrue();
  });

  it('applies a saved custom template and clips personality fields', () => {
    component.applyTemplate({
      id: 'tpl-1',
      savedAt: '2026-12-31T00:00:00.000Z',
      name: 'Exilé',
      privilegeName: 'Réseau',
      privilegeDesc: 'Contacts',
      gold: 12,
      trait: 't'.repeat(240),
      ideal: 'Libre',
      bond: 'Clan',
      flaw: 'Colère',
      extraSkill: false,
    });
    expect(component.customTrait().length).toBe(220);
    expect(component.customIdeal()).toBe('Libre');
  });

  it('clips custom personality fields to the sheet length', () => {
    component.setCustomPersonality('trait', 't'.repeat(240));
    component.setCustomPersonality('ideal', 'i'.repeat(10));
    component.setCustomPersonality('bond', 'b'.repeat(240));
    component.setCustomPersonality('flaw', 'f'.repeat(240));
    expect(component.customTrait().length).toBe(220);
    expect(component.customIdeal()).toBe('i'.repeat(10));
    expect(component.customBond().length).toBe(220);
    expect(component.customFlaw().length).toBe(220);
  });

  it('isEntrySelected reflects picked personality entry', () => {
    component.selectBackground('bg-erudit');
    component.pickEntry('traits', 'Je cite des textes anciens.');
    expect(component.isEntrySelected('traits', 'Je cite des textes anciens.')).toBeTrue();
    expect(component.isEntrySelected('traits', 'Autre')).toBeFalse();
  });

  it('confirm pushes preset background with equipment slots and skills', () => {
    component.selectBackground('bg-erudit');
    component.pickEntry('traits', 'Je cite des textes anciens.');
    component.pickEntry('ideals', 'La connaissance doit être partagée.');
    fixture.detectChanges();

    component.confirm();

    expect(setBackgroundSpy).toHaveBeenCalledTimes(1);
    expect(nextStepSpy).toHaveBeenCalledTimes(1);

    const sel = setBackgroundSpy.calls.mostRecent().args[0];
    expect(sel.backgroundId).toBe('bg-erudit');
    expect(sel.skills).toEqual(['skill-arcanes']);
    expect(sel.equipment.length).toBe(1);
    expect(sel.equipment[0].refId).toBe('gr-sac-derudit');
    expect(sel.equipmentSlots.length).toBe(1);
    expect(sel.equipmentSlots[0].alternatives?.[0][0].id).toBe('tl-necessaire-de-calligraphe');
    expect(sel.currency.or).toBe(10);
    expect(sel.traits).toBe('Je cite des textes anciens.');
  });

  it('shows error when backgrounds fail to load', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [BackgroundStep],
      providers: [
        ...zonelessTestProviders,
        {
          provide: DataService,
          useValue: { getBackgrounds: () => throwError(() => new Error('fail')) },
        },
        {
          provide: CharacterBuilderService,
          useValue: {
            creation: signal({}),
            setBackground: jasmine.createSpy(),
            nextStep: jasmine.createSpy(),
            previousStep: jasmine.createSpy(),
          },
        },
      ],
    }).compileComponents();

    const errFixture = TestBed.createComponent(BackgroundStep);
    errFixture.detectChanges();
    expect(errFixture.componentInstance.error()).toBe('Impossible de charger les historiques.');
  });

  it('restores custom background fields when returning to the step', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [BackgroundStep],
      providers: [
        ...zonelessTestProviders,
        {
          provide: DataService,
          useValue: { getBackgrounds: () => of([MOCK_ERUDIT, MOCK_CUSTOM]) },
        },
        {
          provide: CharacterBuilderService,
          useValue: {
            creation: signal({
              speciesName: 'Humain',
              civilizationName: 'Ajagar',
              backgroundId: 'bg-custom',
              backgroundPreset: false,
              backgroundName: 'Vagabond des dunes',
              privilegeName: 'Caravane',
              privilegeDesc: 'Logement chez les marchands.',
              backgroundCurrency: { cuivre: 0, argent: 0, or: 42, platine: 0 },
              traits: 'Curieux',
              ideal: 'Liberté',
              bonds: 'Ma caravane',
              flaws: 'Impulsif',
            }),
            setBackground: jasmine.createSpy(),
            nextStep: jasmine.createSpy(),
            previousStep: jasmine.createSpy(),
          },
        },
      ],
    }).compileComponents();

    const restoreFixture = TestBed.createComponent(BackgroundStep);
    restoreFixture.detectChanges();
    const c = restoreFixture.componentInstance;

    expect(c.phase()).toBe('configure');
    expect(c.customBgName()).toBe('Vagabond des dunes');
    expect(c.customPrivilegeName()).toBe('Caravane');
    expect(c.customPrivilegeDesc()).toBe('Logement chez les marchands.');
    expect(c.customGold()).toBe(42);
    expect(c.customTrait()).toBe('Curieux');
    expect(c.customIdeal()).toBe('Liberté');
    expect(c.customBond()).toBe('Ma caravane');
    expect(c.customFlaw()).toBe('Impulsif');
    expect(c.isConfigValid()).toBeTrue();
  });

  it('restores preset personality rolls when returning to the step', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [BackgroundStep],
      providers: [
        ...zonelessTestProviders,
        {
          provide: DataService,
          useValue: { getBackgrounds: () => of([MOCK_ERUDIT, MOCK_CUSTOM]) },
        },
        {
          provide: CharacterBuilderService,
          useValue: {
            creation: signal({
              backgroundId: 'bg-erudit',
              backgroundPreset: true,
              backgroundName: 'Érudit',
              traits: 'Je cite toujours un vieux sage',
              ideal: 'Savoir',
              bonds: 'Ma bibliothèque',
              flaws: 'Orgueil',
            }),
            setBackground: jasmine.createSpy(),
            nextStep: jasmine.createSpy(),
            previousStep: jasmine.createSpy(),
          },
        },
      ],
    }).compileComponents();

    const restoreFixture = TestBed.createComponent(BackgroundStep);
    restoreFixture.detectChanges();
    const c = restoreFixture.componentInstance;

    expect(c.phase()).toBe('configure');
    expect(c.rolledTrait()).toBe('Je cite toujours un vieux sage');
    expect(c.rolledIdeal()).toBe('Savoir');
    expect(c.rolledBond()).toBe('Ma bibliothèque');
    expect(c.rolledFlaw()).toBe('Orgueil');
  });

  it('falls back to pick when saved background id is missing from catalogue', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [BackgroundStep],
      providers: [
        ...zonelessTestProviders,
        {
          provide: DataService,
          useValue: { getBackgrounds: () => of([MOCK_ERUDIT, MOCK_CUSTOM]) },
        },
        {
          provide: CharacterBuilderService,
          useValue: {
            creation: signal({
              backgroundId: 'bg-gone',
              backgroundPreset: false,
            }),
            setBackground: jasmine.createSpy(),
            nextStep: jasmine.createSpy(),
            previousStep: jasmine.createSpy(),
          },
        },
      ],
    }).compileComponents();

    const missingFixture = TestBed.createComponent(BackgroundStep);
    missingFixture.detectChanges();
    expect(missingFixture.componentInstance.phase()).toBe('pick');
    expect(missingFixture.componentInstance.selectedBgId()).toBeNull();
  });
});
