/** Les tables d'historique vont jusqu'à 213 caractères ; la fiche PDF en tient 220. */
export const PERSONALITY_FIELD_MAX = 220;

const PERSONALITY_KEYS = ['traits', 'ideal', 'bonds', 'flaws'] as const;

export function clipPersonalityField(value: string): string {
  return value.length > PERSONALITY_FIELD_MAX ? value.slice(0, PERSONALITY_FIELD_MAX) : value;
}

export function clipPersonalityFields<
  T extends Partial<Record<(typeof PERSONALITY_KEYS)[number], string>>,
>(fields: T): T {
  const next = { ...fields };
  for (const key of PERSONALITY_KEYS) {
    const value = next[key];
    if (typeof value === 'string') {
      next[key] = clipPersonalityField(value);
    }
  }
  return next;
}
