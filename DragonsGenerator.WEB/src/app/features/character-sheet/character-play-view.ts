import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ABILITY_KEY_TO_LABEL,
  ABILITY_KEYS,
  formatModifier,
  type AbilityKey,
  type Character,
  type SpellInstance,
} from '@core/models/Character/character';
import { visibleClassResources } from '@core/utils/class-resource-labels';
import {
  spellcastingDisplayLines,
  spellcastingFocusLabel,
} from '@core/utils/character-spellcasting-display.util';
import { labelForGameId, formatGameIds } from '@core/utils/game-id-labels';
import {
  abilityKeyForSkillId,
  formatSkillModifier,
  normalizeSkillId,
} from '@core/utils/skill.utils';

/** Clés déjà couvertes par le bloc Incantation — évite le doublon dans Ressources. */
const SPELLCASTING_RESOURCE_DUPES = new Set([
  'cantrips_known',
  'cantrips',
  'spells_known',
  'known_spells',
  'spells_prepared',
  'prepared_spells',
  'spell_slots',
  'pact_magic',
  'pact_slots_count',
  'pact_slot_level',
]);

export type CharacterLivePatch = {
  hitPointsCurrent?: number;
  hitPointsTemporary?: number;
  inspiration?: boolean;
  spellSlotUsed?: { level: number; used: number; pact?: boolean };
};

@Component({
  selector: 'app-character-play-view',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './character-play-view.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CharacterPlayView {
  readonly character = input.required<Character>();
  /** Fiche compacte live : PV / slots / inspiration éditables (hors consultation). */
  readonly editable = input(false);
  /** Masquer le bandeau nom/espèce si le parent l’affiche déjà (fiche héros). */
  readonly showIdentity = input(true);
  readonly liveChange = output<CharacterLivePatch>();

  readonly abilityKeys = ABILITY_KEYS;
  readonly abilityLabel = ABILITY_KEY_TO_LABEL;

  /** Fiches table / e2e parfois incomplètes : évite de casser PV, CA, attaques. */
  readonly sheet = computed((): Character => {
    const c = this.character();
    return {
      ...c,
      vitality: c.vitality ?? {
        hitPointsMax: 0,
        hitPointsCurrent: 0,
        hitPointsTemporary: 0,
        woundThreshold: 0,
        hitDice: [],
        fatigue: 0,
        deathSaves: { successes: 0, failures: 0 },
        inspiration: false,
      },
      defense: c.defense ?? {
        armorClass: 10,
        armorType: '—',
        hasShield: false,
        resistances: [],
        immunities: [],
        vulnerabilities: [],
        conditionImmunities: [],
        harmfulStates: [],
      },
      movement: c.movement ?? {
        walk: 0,
        climb: 0,
        swim: 0,
        jumpHeight: 0,
        jumpLength: 0,
      },
      senses: c.senses ?? {
        passivePerception: 10,
        hasDarkvision: false,
        darkvisionRadius: 0,
      },
      abilities: c.abilities ?? {
        force: 10,
        dexterite: 10,
        constitution: 10,
        intelligence: 10,
        sagesse: 10,
        charisme: 10,
      },
      abilityModifiers: c.abilityModifiers ?? {
        force: 0,
        dexterite: 0,
        constitution: 0,
        intelligence: 0,
        sagesse: 0,
        charisme: 0,
      },
      attacks: c.attacks ?? [],
      features: c.features ?? [],
      equipment: c.equipment ?? [],
      knownSpells: c.knownSpells ?? [],
      classes: c.classes ?? [],
      currency: c.currency ?? { cuivre: 0, argent: 0, or: 0, platine: 0 },
      personality: c.personality ?? {
        description: '',
        sex: 'X',
        background: '',
        story: '',
        awakened: false,
        ideal: '',
        traits: '',
        alignment: '',
        bonds: '',
        flaws: '',
        handicap: '',
        madness: '',
        corruption: { stage1: 0, stage2: 0, stage3: 0, stage4: 0 },
        backgroundId: null,
      },
      proficiencyBonus: c.proficiencyBonus ?? 2,
      initiative: c.initiative ?? 0,
      totalLevel: c.totalLevel ?? 1,
    };
  });

  /** Libellé FR même si l’API / builder stocke un code (wis, int…). */
  abilityDisplay(ability: string | null | undefined): string {
    if (!ability) return '—';
    return labelForGameId(ability);
  }

  readonly classLine = computed(() => {
    const c = this.character();
    return (c.classes ?? [])
      .map((cls) =>
        cls.subclassLabel
          ? `${cls.classLabel} — ${cls.subclassLabel} (niv. ${cls.level})`
          : `${cls.classLabel} (niv. ${cls.level})`,
      )
      .join(' · ');
  });

  readonly identityLine = computed(() => {
    const c = this.character();
    const species = c.species?.subspeciesLabel
      ? `${c.species.label} (${c.species.subspeciesLabel})`
      : (c.species?.label ?? '');
    const bg = c.backgroundRef?.label ?? '';
    return [species, bg].filter(Boolean).join(' · ');
  });

  readonly spellsSectionTitle = computed(() => {
    const kind = this.character().spellcasting?.kind;
    if (kind === 'wizard') return 'Grimoire';
    if (
      kind === 'cleric' ||
      kind === 'druid' ||
      kind === 'paladin' ||
      kind === 'fighter_eldritch_knight'
    ) {
      return 'Sorts préparés';
    }
    if (kind === 'warlock' || kind === 'sorcerer' || kind === 'bard' || kind === 'ranger') {
      return 'Sorts connus';
    }
    return 'Sorts';
  });

  readonly armorWeaponLine = computed(() => {
    const p = this.character().proficiencies;
    const parts: string[] = [];
    if (p?.armor?.length) parts.push(`Armures : ${formatGameIds(p.armor)}`);
    if (p?.weapons?.length) parts.push(`Armes : ${formatGameIds(p.weapons)}`);
    return parts.join(' · ');
  });

  readonly resourceChips = computed(() => {
    const chips = visibleClassResources(this.character().classResources);
    if (!this.character().spellcasting) return chips;
    return chips.filter((r) => !SPELLCASTING_RESOURCE_DUPES.has(r.key));
  });

  readonly saveSet = computed(() => new Set(this.character().proficiencies?.savingThrows ?? []));

  readonly skillList = computed(() => {
    const c = this.character();
    const p = c.proficiencies;
    const expertise = new Set((p?.expertiseSkills ?? []).map(normalizeSkillId));
    const mods = c.abilityModifiers;
    const prof = c.proficiencyBonus ?? 2;
    return (p?.skills ?? []).map((rawId) => {
      const id = normalizeSkillId(rawId);
      const abilityKey = abilityKeyForSkillId(id);
      const abilityMod = abilityKey ? (mods?.[abilityKey] ?? 0) : 0;
      const isExpert = expertise.has(id);
      return {
        id,
        label: labelForGameId(rawId) || labelForGameId(id),
        expertise: isExpert,
        modifier: formatSkillModifier(abilityMod, true, isExpert, prof),
      };
    });
  });

  readonly toolLabels = computed(() =>
    (this.character().proficiencies?.tools ?? []).map((id) => labelForGameId(id)),
  );

  readonly languageLabels = computed(() =>
    (this.character().proficiencies?.languages ?? []).map((id) => labelForGameId(id)),
  );

  readonly spellsByLevel = computed(() => {
    const groups = new Map<number, SpellInstance[]>();
    for (const spell of this.character().knownSpells ?? []) {
      const list = groups.get(spell.level) ?? [];
      list.push(spell);
      groups.set(spell.level, list);
    }
    return [...groups.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([level, spells]) => ({
        level,
        title: level === 0 ? 'Tours de magie' : `Sorts de niveau ${level}`,
        spells: [...spells].sort((a, b) => a.name.localeCompare(b.name, 'fr')),
      }));
  });

  readonly preparedSpellCount = computed(() =>
    (this.character().knownSpells ?? []).filter((s) => s.level > 0 && s.prepared).length,
  );

  readonly spellcastingLines = computed(() =>
    spellcastingDisplayLines(this.character().spellcasting),
  );

  readonly focusLabel = computed(() =>
    spellcastingFocusLabel(this.character().spellcasting?.focus ?? null),
  );

  score(key: AbilityKey): number {
    return this.character().abilities?.[key] ?? 10;
  }

  mod(key: AbilityKey): string {
    return formatModifier(this.character().abilityModifiers?.[key] ?? 0);
  }

  isSave(key: AbilityKey): boolean {
    return this.saveSet().has(this.abilityLabel[key]);
  }

  slotRemaining(max: number, used: number): number {
    return Math.max(0, max - used);
  }

  adjustHp(delta: number): void {
    if (!this.editable()) return;
    const c = this.character();
    const next = Math.max(0, Math.min(c.vitality.hitPointsMax, c.vitality.hitPointsCurrent + delta));
    if (next === c.vitality.hitPointsCurrent) return;
    this.liveChange.emit({ hitPointsCurrent: next });
  }

  setHpFromInput(raw: string): void {
    if (!this.editable()) return;
    const c = this.character();
    const n = Math.floor(Number(raw));
    if (!Number.isFinite(n)) return;
    const next = Math.max(0, Math.min(c.vitality.hitPointsMax, n));
    this.liveChange.emit({ hitPointsCurrent: next });
  }

  toggleInspiration(): void {
    if (!this.editable()) return;
    this.liveChange.emit({ inspiration: !this.character().vitality.inspiration });
  }

  spendSpellSlot(level: number, max: number, used: number, pact = false): void {
    if (!this.editable() || used >= max) return;
    this.liveChange.emit({ spellSlotUsed: { level, used: used + 1, pact } });
  }

  restoreSpellSlot(level: number, used: number, pact = false): void {
    if (!this.editable() || used <= 0) return;
    this.liveChange.emit({ spellSlotUsed: { level, used: used - 1, pact } });
  }
}
