import { jsPDF } from 'jspdf';
import { PdfSheetDraw } from './pdf-sheet-draw';

describe('PdfSheetDraw', () => {
  let draw: PdfSheetDraw;
  let pdf: jsPDF;

  beforeEach(() => {
    draw = new PdfSheetDraw();
    pdf = new jsPDF({ unit: 'mm', format: 'a4' });
    pdf.setFontSize(10);
  });

  it('textWrappedFit ignore un texte vide', () => {
    const textSpy = spyOn(pdf, 'text').and.callThrough();
    draw.textWrappedFit(pdf, '', 402, 127, 53, 4, 3.8, 8, 6);
    expect(textSpy).not.toHaveBeenCalled();
    expect(pdf.getFontSize()).toBe(10);
  });

  it('textWrappedFit réduit la police pour tenir dans le nombre de lignes', () => {
    const long =
      "On dit que tous ceux qui ont le don finissent mal. J’en ai effectivement vu se perdre sur cette voie tortueuse et j’ai parfois l’impression de ne plus être moi-même. Le pire, c’est que je ne m’en effraie même pas.";
    const sizeSpy = spyOn(pdf, 'setFontSize').and.callThrough();
    draw.textWrappedFit(pdf, long, 402, 388, 53, 4, 3.8, 8, 6);
    const sizes = sizeSpy.calls.allArgs().map((args) => args[0] as number);
    expect(sizes.some((s) => s < 8)).toBeTrue();
    expect(pdf.getFontSize()).toBe(10);
  });

  it('textWrappedFit ajoute une ellipse si le texte dépasse encore au minimum', () => {
    const huge = 'mot '.repeat(80);
    const textSpy = spyOn(pdf, 'text').and.callThrough();
    draw.textWrappedFit(pdf, huge, 402, 127, 53, 2, 3.8, 8, 6);
    const lines = textSpy.calls.allArgs().map((args) => String(args[0]));
    expect(lines.length).toBe(2);
    expect(lines[1]).toContain('…');
  });
});
