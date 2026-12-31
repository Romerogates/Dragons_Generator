// features/character-creation/steps/identity-step/identity-step.ts

import {
  Component,
  inject,
  computed,
  ChangeDetectionStrategy,
  signal,
  OnInit,
  CUSTOM_ELEMENTS_SCHEMA,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  CharacterBuilderService,
  IdentitySelection,
} from '@core/services/character-builder.service';
import { ALIGNMENTS } from '@core/models/Character/character';
import { DataService } from '@core/services/data.service';
import { AiRateLimitDialogService } from '@core/services/ai-rate-limit-dialog.service';
import { AiGenerationProgressService } from '@core/services/ai-generation-progress.service';
import { isAiRateLimitHttpError } from '@core/utils/ai-rate-limit.util';
import { AiGenerationProgressBar } from '@shared/components/ai-generation-progress-bar/ai-generation-progress-bar';
import { AI_GENERATION_BUSY } from '@core/models/ai-generation.model';
import {
  PERSONALITY_FIELD_MAX,
  clipPersonalityField,
} from '@core/utils/personality-field.util';

@Component({
  selector: 'app-identity-step',
  standalone: true,
  imports: [CommonModule, FormsModule, AiGenerationProgressBar],
  templateUrl: './identity-step.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class IdentityStep implements OnInit {
  readonly builder = inject(CharacterBuilderService);
  readonly dataService = inject(DataService);
  private readonly aiRateLimit = inject(AiRateLimitDialogService);
  readonly aiProgress = inject(AiGenerationProgressService);
  readonly alignments = ALIGNMENTS;
  readonly personalityMax = PERSONALITY_FIELD_MAX;

  readonly generationError = signal<string | null>(null);
  readonly portraitError = signal<string | null>(null);

  /** Raccourci vers l'état actuel de la création. */
  readonly c = computed(() => this.builder.creation());

  ngOnInit(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /** Résumé du personnage pour le header. */
  readonly charSummary = computed(() => {
    const cr = this.c();
    const parts: string[] = [];
    if (cr.speciesName) parts.push(cr.speciesName);
    if (cr.className) {
      parts.push(cr.subclassName ? `${cr.className} (${cr.subclassName})` : cr.className);
    }
    if (cr.backgroundName) parts.push(cr.backgroundName);
    return parts.join(' · ') || 'Aventurier';
  });

  /** Met à jour un champ d'identité dans le builder. */
  updateIdentity(field: keyof IdentitySelection, value: string): void {
    const clipped =
      field === 'traits' || field === 'ideal' || field === 'bonds' || field === 'flaws'
        ? clipPersonalityField(value)
        : value;
    this.builder.setIdentity({ [field]: clipped });
  }

  updateSex(value: string): void {
    const sex = value === 'M' || value === 'F' || value === 'X' ? value : 'X';
    this.builder.setIdentity({ sex });
  }

  async onPortraitFile(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement | null;
    const file = input?.files?.[0];
    if (input) input.value = '';
    if (!file) return;
    this.portraitError.set(null);
    try {
      const { fileToSquareJpegDataUrl } = await import('@core/utils/image-data-url.util');
      const dataUrl = await fileToSquareJpegDataUrl(file, 256);
      this.builder.setIdentity({ portraitImageUrl: dataUrl, tokenImageUrl: dataUrl });
    } catch {
      this.portraitError.set('Image illisible — essayez un PNG/JPEG plus léger.');
    }
  }

  clearPortrait(): void {
    this.builder.setIdentity({ portraitImageUrl: null, tokenImageUrl: null });
    this.portraitError.set(null);
  }

  /** Navigation vers l'étape suivante (Récapitulatif). */
  confirm(): void {
    if (!this.c().name.trim()) {
      this.generationError.set('Le nom est requis.');
      return;
    }
    this.builder.nextStep();
  }

  /** Retour vers l'étape précédente. */
  prevStep(): void {
    this.builder.previousStep();
  }

  /** Appelle l'API pour générer l'histoire. */
  generateStory(): void {
    const char = this.c();

    if (!char.name.trim()) {
      this.generationError.set("Le nom est requis pour l'inspiration.");
      return;
    }

    if (!char.speciesName || !char.className) {
      this.generationError.set("L'espèce et la classe sont nécessaires.");
      return;
    }
    if (this.aiProgress.active()) {
      this.generationError.set(this.aiProgress.busyMessage());
      return;
    }
    if (this.aiRateLimit.showIfBlocked()) return;

    this.generationError.set(null);

    this.aiProgress
      .run(
        'character-backstory',
        () =>
          this.dataService.generateBackstory({
            name: char.name,
            sex: char.sex || 'X',
            speciesName: char.speciesName!,
            subspeciesName: char.subspeciesName,
            civilizationName: char.civilizationName ?? 'Inconnue',
            className: char.className!,
            alignment: char.alignment || null,
            traits: char.traits || null,
            bonds: char.bonds || null,
            flaws: char.flaws || null,
            background: char.background || null,
          }),
        {
          onSuccess: (response) => {
            this.builder.setIdentity({ story: response.story });
          },
          onError: (err) => {
            if (isAiRateLimitHttpError(err)) return;
            const busy = err as { code?: string; message?: string };
            if (busy.code === AI_GENERATION_BUSY) {
              this.generationError.set(busy.message ?? this.aiProgress.busyMessage());
              return;
            }
            const e = (err as { error?: Record<string, unknown>; status?: number })?.error;
            const apiMsg =
              (e?.['errors'] as { generalErrors?: string[] })?.generalErrors?.[0] ||
              (e?.['errors'] as { reason?: string }[])?.[0]?.reason ||
              (e?.['message'] as string) ||
              null;
            this.generationError.set(
              apiMsg && apiMsg !== 'One or more errors occurred!'
                ? apiMsg
                : "L'inspiration cosmique est momentanément indisponible. Vérifiez la clé Groq côté API.",
            );
          },
        },
      )
      .subscribe({ error: () => undefined });
  }
}
