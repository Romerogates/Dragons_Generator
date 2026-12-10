import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { DataService } from '@core/services/data.service';
import { PdfGeneratorService } from '@core/services/pdf-generator.service';
import { PdfSheetPages } from '@core/services/pdf/pdf-sheet-pages';
import { zonelessTestProviders } from '@testing/zoneless-test-providers';
import {
  createClericPdfCharacter,
  createMinimalCharacter,
  createRangerPdfCharacter,
  TINY_JPEG_DATA_URL,
} from '@testing/character-fixtures';

describe('PdfGeneratorService', () => {
  let service: PdfGeneratorService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ...zonelessTestProviders,
        PdfGeneratorService,
        {
          provide: DataService,
          useValue: {
            getSpells: () => of([]),
          },
        },
      ],
    });

    service = TestBed.inject(PdfGeneratorService);
    spyOn(service, 'loadImage').and.returnValue(Promise.resolve(TINY_JPEG_DATA_URL));
    spyOn(service, 'loadBackgroundImages').and.returnValue(
      Promise.resolve([
        TINY_JPEG_DATA_URL,
        TINY_JPEG_DATA_URL,
        TINY_JPEG_DATA_URL,
        TINY_JPEG_DATA_URL,
      ]),
    );
  });

  it('generates a 4-page PDF for a non-caster', async () => {
    const blobUrl = await service.generatePdfBlob(createMinimalCharacter());
    expect(blobUrl).toMatch(/^blob:/);
    URL.revokeObjectURL(blobUrl);
  });

  it('generates grimoire + supp pages for a cleric with spell overflow', async () => {
    const blobUrl = await service.generatePdfBlob(createClericPdfCharacter(22));
    expect(blobUrl).toMatch(/^blob:/);
    URL.revokeObjectURL(blobUrl);
  });

  it('generates the martial grimoire layout for a ranger', async () => {
    const blobUrl = await service.generatePdfBlob(createRangerPdfCharacter());
    expect(blobUrl).toMatch(/^blob:/);
    URL.revokeObjectURL(blobUrl);
  });

  it('generates a PDF for a character with a long class/subclass label and category-wide weapon/armor proficiencies', async () => {
    // Couvre le rétrécissement auto de police (textFit) sur le nom de classe et la
    // priorisation des jetons de catégorie ("toutes les armes") sur la fiche page 2.
    const blobUrl = await service.generatePdfBlob(
      createMinimalCharacter({
        classes: [
          {
            classId: 'cls-magicien',
            classLabel: 'Magicien',
            subclassId: 'subcls-mage-de-guerre',
            subclassLabel: 'Mage de guerre en formation martiale avancée',
            level: 6,
            hitDie: 6,
          },
        ],
        totalLevel: 6,
        proficiencies: {
          armor: ['ar-light', 'ar-medium', 'ar-heavy', 'ar-shield'],
          weapons: ['wp-dague', 'wp-flechette', 'wp-cat-simple', 'wp-cat-martial', 'wp-lance'],
          tools: [],
          savingThrows: ['Intelligence', 'Sagesse'],
          skills: ['Arcanes'],
          expertiseSkills: [],
          languages: ['Commun'],
          writingSystems: [],
        },
      }),
    );
    expect(blobUrl).toMatch(/^blob:/);
    URL.revokeObjectURL(blobUrl);
  });

  describe('page 2 class resources placement', () => {
    it('puts Astuces under unlimited uses and drops Points d’astuce when Besace shows uses', () => {
      const pages = new PdfSheetPages();
      const character = createMinimalCharacter({
        classResources: { points_astuce: 4, astuces_known: 3 },
        features: [
          {
            refId: 'feat-astuce-brio',
            name: 'Brio',
            desc: '',
            source: 'class',
          },
          {
            refId: 'feat-besace-a-astuces',
            name: 'Besace à astuces',
            desc: '',
            source: 'class',
            uses: { max: 4, current: 4, recharge: 'short_rest' },
          },
        ],
      });
      const sections = pages.page2FeatureSections(character);
      const pdf = jasmine.createSpyObj('jsPDF', [
        'setFontSize',
        'text',
        'getTextWidth',
        'circle',
        'setFillColor',
        'setDrawColor',
        'setLineWidth',
      ]);
      pdf.getTextWidth.and.returnValue(10);
      const fit = spyOn(pages, 'textFit').and.callThrough();
      pages.drawPage2ClassResources(pdf as never, character, sections);
      expect(fit).toHaveBeenCalled();
      const args = fit.calls.mostRecent().args;
      const line = String(args[1]);
      const x = args[2] as number;
      const y = args[3] as number;
      expect(line).toContain('Astuces connues : 3');
      expect(line).not.toContain("Points d'astuce");
      // Sous Usage illimité (Brio = 1 ligne) → Y = 255 + 22
      expect(x).toBe(15);
      expect(y).toBe(277);
    });
  });

  describe('prioritizeCategoryTokens', () => {
    let prioritize: (ids: string[]) => string[];
    let weaponSpecs: (ids: string[]) => string[];

    beforeEach(() => {
      const pages = new PdfSheetPages();
      prioritize = pages.prioritizeCategoryTokens.bind(pages);
      weaponSpecs = pages.weaponSpecializationIds.bind(pages);
    });

    it('moves weapon category tokens to the front while keeping relative order', () => {
      expect(
        prioritize(['wp-dague', 'wp-flechette', 'wp-cat-simple', 'wp-cat-martial', 'wp-lance']),
      ).toEqual(['wp-cat-simple', 'wp-cat-martial', 'wp-dague', 'wp-flechette', 'wp-lance']);
    });

    it('leaves a list untouched when no category token is present', () => {
      expect(prioritize(['ar-light', 'ar-medium'])).toEqual(['ar-light', 'ar-medium']);
    });

    it('handles an empty list', () => {
      expect(prioritize([])).toEqual([]);
    });

    it('keeps only weapon category specializations for the PDF aptitude box', () => {
      expect(
        weaponSpecs([
          'wp-dague',
          'wp-baton-de-combat',
          'wp-cat-simple',
          'category-martial-weapons',
          'wp-lance',
        ]),
      ).toEqual(['wp-cat-simple', 'category-martial-weapons']);
      expect(weaponSpecs(['wp-dague', 'wp-cimeterre'])).toEqual([]);
    });

    it('recognizes class alias categories (barbare / rodeur / paladin)', () => {
      expect(weaponSpecs(['wp-simple', 'wp-martial'])).toEqual(['wp-simple', 'wp-martial']);
      expect(weaponSpecs(['wp-category-simple', 'wp-epee-courte'])).toEqual(['wp-category-simple']);
      expect(weaponSpecs(['wp-simple', 'wp-cat-simple', 'wp-dague'])).toEqual(['wp-simple']);
    });
  });
});
