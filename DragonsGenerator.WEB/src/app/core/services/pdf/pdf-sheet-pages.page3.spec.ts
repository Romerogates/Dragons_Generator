import { jsPDF } from 'jspdf';
import { createMinimalCharacter } from '@testing/character-fixtures';
import { PdfSheetPages } from './pdf-sheet-pages';

describe('PdfSheetPages.drawPage3', () => {
  let pages: PdfSheetPages;
  let pdf: jsPDF;

  beforeEach(() => {
    pages = new PdfSheetPages();
    pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  });

  it('écrit Folies dans la colonne Âme et n’imprime plus le compteur Corruption', () => {
    const character = createMinimalCharacter({
      personality: {
        madness: 'Voix dans les ruines.',
        handicap: 'Boite légère.',
        awakened: true,
        corruption: { stage1: 2, stage2: 0, stage3: 0, stage4: 0 },
      },
    });
    const fit = spyOn(pages, 'textWrappedFit').and.callThrough();
    const text = spyOn(pages, 'text').and.callThrough();
    const circles = spyOn(pages, 'drawFilledCircle').and.callThrough();

    pages.drawPage3(pdf, character);

    const madnessCall = fit.calls.allArgs().find((args) => args[1] === 'Voix dans les ruines.');
    expect(madnessCall).toBeTruthy();
    expect(madnessCall?.[2]).toBe(402);
    expect(madnessCall?.[3]).toBe(553);

    const printed = text.calls.allArgs().map((args) => String(args[1]));
    expect(printed.some((line) => line.includes('Corruption P'))).toBeFalse();
    expect(printed.some((line) => line.startsWith('Folies'))).toBeFalse();
    expect(printed).toContain('Éveil : oui');
    expect(circles).toHaveBeenCalledTimes(2);
    expect(circles.calls.argsFor(0)).toEqual([pdf, 424, 673, 1.8]);
    expect(circles.calls.argsFor(1)).toEqual([pdf, 440, 673, 1.8]);
  });

  it('laisse Folies vide et ne remplit aucun cercle si tout est à zéro', () => {
    const character = createMinimalCharacter({
      personality: { madness: '   ', corruption: { stage1: 0, stage2: 0, stage3: 0, stage4: 0 } },
    });
    const fit = spyOn(pages, 'textWrappedFit').and.callThrough();
    const circles = spyOn(pages, 'drawFilledCircle').and.callThrough();

    pages.drawPage3(pdf, character);

    expect(fit.calls.allArgs().some((args) => args[3] === 553)).toBeFalse();
    expect(circles).not.toHaveBeenCalled();
  });

  it('borne chaque palier de Corruption entre 0 et 5', () => {
    const circles = spyOn(pages, 'drawFilledCircle').and.callThrough();
    pages.drawCorruptionCircles(pdf, {
      stage1: 9,
      stage2: -2,
      stage3: 5,
      stage4: 1,
    });
    expect(circles).toHaveBeenCalledTimes(11);
  });

  it('ignore une Corruption absente', () => {
    const circles = spyOn(pages, 'drawFilledCircle');
    pages.drawCorruptionCircles(pdf, undefined);
    expect(circles).not.toHaveBeenCalled();
  });
});
