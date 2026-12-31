import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  signal,
  computed,
  ChangeDetectionStrategy,
  CUSTOM_ELEMENTS_SCHEMA,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { PdfGeneratorService } from '@core/services/pdf-generator.service';
import { CampaignCloudService } from '@core/services/campaign-cloud.service';
import { NotificationService } from '@core/services/notification.service';
import { CharacterCloudService } from '@core/services/character-cloud.service';
import { formatCharacterCloudLoadError } from '@core/utils/character-cloud-sync.util';
import type { Character } from '@core/models/Character/character';
import {
  CharacterHandoffService,
  type CharacterProposalReview,
} from '@core/services/character-handoff.service';
import { PdfPagePreview } from '@shared/components/pdf-page-preview/pdf-page-preview';
import { CharacterPlayView, type CharacterLivePatch } from './character-play-view';
import { IllustratedCharacterSheet } from './illustrated-character-sheet';
import { ForgePreferencesService } from '@core/services/forge-preferences.service';
import { supportReportHref } from '@core/utils/support-report.util';

type SheetViewMode = 'illustrated' | 'ui';

@Component({
  selector: 'app-character-sheet',
  standalone: true,
  imports: [CommonModule, RouterLink, CharacterPlayView, PdfPagePreview, IllustratedCharacterSheet],
  templateUrl: './character-sheet.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class CharacterSheet implements OnInit, OnDestroy {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly pdfService = inject(PdfGeneratorService);
  private readonly handoff = inject(CharacterHandoffService);
  private readonly cloud = inject(CharacterCloudService);
  private readonly campaigns = inject(CampaignCloudService);
  private readonly notifications = inject(NotificationService);
  private readonly forgePrefs = inject(ForgePreferencesService);

  readonly character = signal<Character | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly pdfRawUrl = signal<string | null>(null);
  readonly pdfFailed = signal(false);
  readonly isConsult = signal(false);
  readonly consultSourceLabel = signal<string | null>(null);
  readonly consultReturnUrl = signal<string | null>(null);
  readonly proposalReview = signal<CharacterProposalReview | null>(null);
  readonly proposalActionBusy = signal(false);
  readonly proposalActionError = signal<string | null>(null);
  /** Affichage : Paramètres → Forge (PDF / Compacte), plus de bascule sur la fiche. */
  readonly viewMode = signal<SheetViewMode>(
    this.forgePrefs.mobileRecapMode() === 'compact' ? 'ui' : 'illustrated',
  );
  readonly illustratedPage = signal(1);
  /** true si le rendu PDF.js a échoué en mode Illustrée → overlay JPEG. */
  readonly illustratedPdfJsFailed = signal(false);
  readonly pdfDownloading = signal(false);

  readonly consultBackLabel = computed(() => {
    const url = this.consultReturnUrl();
    if (url?.includes('/play')) return '← Retour à la table';
    if (url?.includes('tab=players')) return '← Retour aux joueurs';
    if (url?.includes('tab=pregens') || url?.includes('tab=prep')) return '← Retour aux pré-tirés';
    if (url?.includes('/friends')) return '← Retour aux messages';
    if (this.consultSourceLabel()) return '← Retour';
    return '← Retour';
  });

  readonly errorBackLink = computed(() => this.consultReturnUrl() ?? '/characters');
  readonly reportHref = computed(() => {
    const err = this.error();
    const id = this.route.snapshot.paramMap.get('id');
    const name = this.character()?.name ?? 'Personnage';
    return supportReportHref({
      subject: `Problème fiche ${name}`,
      message: err || 'Impossible de charger ou d’enregistrer la fiche.',
      category: 'bug',
      characterId: id,
    });
  });
  readonly reportQuery = computed(() => {
    const q = this.reportHref().split('?')[1] ?? '';
    return Object.fromEntries(new URLSearchParams(q));
  });
  readonly errorBackLabel = computed(() => {
    const url = this.consultReturnUrl();
    if (url?.includes('/play')) return 'Retour à la table';
    if (url?.includes('tab=players')) return 'Retour aux joueurs';
    return 'Retour à la liste';
  });

  /** Compacte live éditable hors consultation. */
  readonly compactEditable = computed(() => !this.isConsult());

  readonly liveSaveHint = signal<string | null>(null);
  private liveSaveTimer: ReturnType<typeof setTimeout> | null = null;

  readonly auraFeatures = computed(() => {
    const feats = this.character()?.features ?? [];
    return feats
      .filter((f) => /aura/i.test(f.name) || /Portée d'aura/i.test(f.desc ?? ''))
      .map((f) => {
        const m = (f.desc ?? '').match(/Portée d'aura\s*:\s*([\d.,]+)\s*m/i);
        return m ? `${f.name} (${m[1]} m)` : f.name;
      });
  });

  async ngOnInit(): Promise<void> {
    try {
      const id = this.route.snapshot.paramMap.get('id');
      let character = this.handoff.peekCurrent();

      if (id) {
        const fromHandoff = character?.id === id ? character : null;
        if (fromHandoff) {
          character = fromHandoff;
        } else {
          try {
            const row = await firstValueFrom(this.cloud.get(id));
            character = {
              id: row.id,
              name: row.name,
              ...(typeof row.data === 'object' && row.data ? row.data : {}),
            } as Character;
            this.handoff.setCurrent(character);
          } catch (err) {
            this.error.set(formatCharacterCloudLoadError(character?.name ?? 'Personnage', err));
            this.loading.set(false);
            return;
          }
        }
      }

      if (!character) {
        this.error.set('Aucun personnage sélectionné.');
        this.loading.set(false);
        return;
      }
      this.character.set(character);
      this.isConsult.set(this.handoff.peekMode() === 'consult');
      this.consultSourceLabel.set(this.handoff.peekSourceLabel());
      this.consultReturnUrl.set(this.handoff.peekReturnUrl());
      this.proposalReview.set(this.handoff.peekProposalReview());
      const fromPlay = (this.consultReturnUrl() ?? '').includes('/play');
      if (this.handoff.peekPreferCompact() || fromPlay) {
        this.viewMode.set('ui');
      }

      if (this.viewMode() === 'illustrated') {
        try {
          const url = await this.pdfService.generatePdfBlob(character);
          this.pdfRawUrl.set(url);
        } catch (e) {
          console.error(e);
          this.pdfFailed.set(true);
        }
      }
    } finally {
      this.loading.set(false);
    }
  }

  ngOnDestroy(): void {
    const url = this.pdfRawUrl();
    if (url) URL.revokeObjectURL(url);
    if (this.liveSaveTimer) clearTimeout(this.liveSaveTimer);
  }

  onLivePatch(patch: CharacterLivePatch): void {
    if (this.isConsult()) return;
    const current = this.character();
    if (!current) return;

    let next: Character = { ...current, vitality: { ...current.vitality } };
    if (patch.hitPointsCurrent != null) {
      next.vitality.hitPointsCurrent = patch.hitPointsCurrent;
    }
    if (patch.hitPointsTemporary != null) {
      next.vitality.hitPointsTemporary = patch.hitPointsTemporary;
    }
    if (patch.inspiration != null) {
      next.vitality.inspiration = patch.inspiration;
    }
    if (patch.spellSlotUsed && next.spellcasting) {
      const sc = { ...next.spellcasting };
      const listKey = patch.spellSlotUsed.pact ? 'pactSlots' : 'spellSlots';
      const slots = [...(sc[listKey] ?? [])];
      const idx = slots.findIndex((s) => s.level === patch.spellSlotUsed!.level);
      if (idx >= 0) {
        const slot = slots[idx]!;
        slots[idx] = {
          ...slot,
          used: Math.max(0, Math.min(slot.max, patch.spellSlotUsed.used)),
        };
        sc[listKey] = slots;
        next = { ...next, spellcasting: sc };
      }
    }

    next = { ...next, updatedAt: new Date().toISOString() };
    this.character.set(next);
    this.handoff.setCurrent(next);
    this.scheduleLivePersist(next);
  }

  private scheduleLivePersist(character: Character): void {
    if (!character.id || !character.cloudSynced) {
      this.liveSaveHint.set('Modifications locales (non synchronisées).');
      return;
    }
    if (this.liveSaveTimer) clearTimeout(this.liveSaveTimer);
    this.liveSaveHint.set('Enregistrement…');
    this.liveSaveTimer = setTimeout(() => {
      this.cloud.save(character, { updateExisting: true }).subscribe({
        next: () => this.liveSaveHint.set('Enregistré.'),
        error: () => this.liveSaveHint.set('Échec cloud — valeurs gardées localement.'),
      });
    }, 450);
  }

  setViewMode(mode: SheetViewMode): void {
    this.viewMode.set(mode);
    if (mode === 'illustrated') {
      this.illustratedPage.set(1);
      this.illustratedPdfJsFailed.set(false);
    }
  }

  toggleViewMode(): void {
    this.setViewMode(this.viewMode() === 'illustrated' ? 'ui' : 'illustrated');
  }

  prevIllustratedPage(): void {
    this.illustratedPage.update((p) => Math.max(1, p - 1));
  }

  nextIllustratedPage(): void {
    this.illustratedPage.update((p) => Math.min(4, p + 1));
  }

  onIllustratedPdfJsFailed(): void {
    this.illustratedPdfJsFailed.set(true);
  }

  getName(): string {
    return this.character()?.name || 'Héros';
  }

  getSpecies(): string {
    const c = this.character();
    const sp = c?.species;
    if (!sp?.label) return '';
    return sp.subspeciesLabel ? `${sp.label} (${sp.subspeciesLabel})` : sp.label;
  }

  getClass(): string {
    const c = this.character();
    const classes = c?.classes ?? [];
    if (!classes.length) return '';
    return classes
      .map((cls) =>
        cls.subclassLabel
          ? `${cls.classLabel} — ${cls.subclassLabel} (niv. ${cls.level})`
          : `${cls.classLabel} (niv. ${cls.level})`,
      )
      .join(' · ');
  }

  getLevel(): number {
    return this.character()?.totalLevel ?? 1;
  }

  getHp(): number {
    return this.character()?.vitality?.hitPointsMax ?? 0;
  }

  getAc(): number {
    return this.character()?.defense?.armorClass ?? 10;
  }

  async downloadPdf(): Promise<void> {
    const c = this.character();
    if (!c || this.pdfDownloading()) return;
    this.pdfDownloading.set(true);
    try {
      await this.pdfService.generatePdf(c);
    } finally {
      this.pdfDownloading.set(false);
    }
  }

  editCharacter(): void {
    if (this.isConsult()) return;
    const c = this.character();
    if (!c) return;
    this.handoff.stashEdit(c);
    this.router.navigate(['/create']);
  }

  approveProposal(): void {
    this.resolveProposal('approve');
  }

  rejectProposal(): void {
    this.resolveProposal('reject');
  }

  private resolveProposal(action: 'approve' | 'reject'): void {
    const review = this.proposalReview();
    if (!review || this.proposalActionBusy()) return;
    this.proposalActionBusy.set(true);
    this.proposalActionError.set(null);
    const req =
      action === 'approve'
        ? this.campaigns.approveProposal(review.campaignId, review.memberId)
        : this.campaigns.rejectProposal(review.campaignId, review.memberId);
    req.subscribe({
      next: () => {
        this.notifications.refresh();
        this.handoff.clearCurrent();
        this.proposalReview.set(null);
        this.proposalActionBusy.set(false);
        this.backToList();
      },
      error: () => {
        this.proposalActionBusy.set(false);
        this.proposalActionError.set(
          action === 'approve'
            ? 'Impossible d’accepter cette proposition.'
            : 'Impossible de refuser cette proposition.',
        );
      },
    });
  }

  backToList(): void {
    if (this.isConsult()) {
      const returnUrl = this.consultReturnUrl() ?? this.handoff.peekReturnUrl();
      if (returnUrl) {
        void this.router.navigateByUrl(returnUrl);
        return;
      }
      void this.router.navigate(['/']);
      return;
    }
    this.router.navigate(['/characters']);
  }
}
