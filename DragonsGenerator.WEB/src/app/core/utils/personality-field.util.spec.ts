import {
  PERSONALITY_FIELD_MAX,
  clipPersonalityField,
  clipPersonalityFields,
} from './personality-field.util';

describe('personality-field.util', () => {
  it('laisse un texte court intact et coupe au plafond', () => {
    expect(clipPersonalityField('Justice')).toBe('Justice');
    const long = 'a'.repeat(PERSONALITY_FIELD_MAX + 12);
    expect(clipPersonalityField(long).length).toBe(PERSONALITY_FIELD_MAX);
  });

  it('coupe seulement les champs de personnalité présents', () => {
    const clipped = clipPersonalityFields({
      name: 'Thorin',
      ideal: 'b'.repeat(PERSONALITY_FIELD_MAX + 5),
      traits: 'Curieux',
    });
    expect(clipped.name).toBe('Thorin');
    expect(clipped.traits).toBe('Curieux');
    expect(clipped.ideal?.length).toBe(PERSONALITY_FIELD_MAX);
  });
});
