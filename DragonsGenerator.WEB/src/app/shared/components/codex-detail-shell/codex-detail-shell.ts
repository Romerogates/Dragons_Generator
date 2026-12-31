import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { Location } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import {
  notificationActionQueryParams,
  parseNotificationActionPath,
} from '@core/utils/notification-action-path.util';

export interface CodexBreadcrumb {
  label: string;
  path?: string;
}

export interface CodexNextEntry {
  label: string;
  path: string;
}

/**
 * Coquille plein écran pour les fiches Codex (bestiaire, sorts, …).
 * Sortie = Escape (ou lien catalogue). Pas de bouton Fermer texte.
 */
@Component({
  selector: 'app-codex-detail-shell',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="fixed inset-0 z-[85] flex flex-col bg-[#0a0d13] text-slate-300 animate-fade-in"
      role="dialog"
      aria-modal="true"
      [attr.aria-label]="title()"
      [attr.data-codex-accent]="accent()"
    >
      <header
        class="shrink-0 sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-slate-800/80 bg-[#12161c]/95 px-3 py-2 backdrop-blur-sm pt-[max(0.5rem,env(safe-area-inset-top))]"
      >
        <a
          [routerLink]="backNav().commands"
          [queryParams]="backQuery()"
          class="min-h-11 min-w-11 inline-flex items-center justify-center rounded-xl border border-slate-700 px-3 text-sm font-semibold text-slate-300 hover:text-slate-100"
        >
          ← {{ backLabel() }}
        </a>
        <div class="min-w-0 flex-1 text-center px-1">
          <p class="text-sm font-serif font-bold truncate text-slate-100">{{ title() }}</p>
          @if (breadcrumbs().length) {
            <nav
              class="hidden sm:flex mt-0.5 flex-wrap items-center justify-center gap-1 text-[10px] font-black uppercase tracking-widest text-slate-600"
              aria-label="Fil d’Ariane"
            >
              @for (crumb of breadcrumbs(); track crumb.label; let last = $last) {
                @if (crumb.path && !last) {
                  <a [routerLink]="crumb.path" class="hover:text-slate-300">{{ crumb.label }}</a>
                } @else {
                  <span [class.text-slate-400]="last">{{ crumb.label }}</span>
                }
                @if (!last) {
                  <span aria-hidden="true">/</span>
                }
              }
            </nav>
          }
        </div>
        @if (nextEntry(); as next) {
          <a
            [routerLink]="next.path"
            class="min-h-11 min-w-11 hidden sm:inline-flex items-center rounded-xl border border-slate-700 px-3 text-sm font-semibold text-slate-300 hover:text-slate-100 max-w-[9rem] truncate"
            [attr.title]="next.label"
          >
            Suivant →
          </a>
        } @else {
          <span class="min-w-11 w-11 hidden sm:inline-block" aria-hidden="true"></span>
        }
      </header>

      <div class="flex-1 overflow-y-auto overscroll-contain custom-scrollbar">
        <div class="max-w-5xl mx-auto px-4 py-5 sm:py-8 pb-28 sm:pb-24">
          <ng-content />
        </div>
      </div>

      @if (nextEntry(); as next) {
        <nav
          class="sm:hidden shrink-0 border-t border-slate-800/80 bg-[#12161c]/95 px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
          aria-label="Fiche suivante"
        >
          <a
            [routerLink]="next.path"
            class="min-h-12 w-full inline-flex items-center justify-center rounded-xl border border-slate-700 px-4 text-sm font-semibold text-slate-200"
            [attr.title]="next.label"
          >
            Suivant : {{ next.label }}
          </a>
        </nav>
      }
    </div>
  `,
})
export class CodexDetailShell implements OnInit, OnDestroy {
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  /** Titre affiché dans la barre (nom de la fiche). */
  readonly title = input('Fiche');
  /** Route de secours / lien catalogue (ex. /creatures). */
  readonly backLink = input('/creatures');
  readonly backLabel = input('Catalogue');
  readonly breadcrumbs = input<CodexBreadcrumb[]>([]);
  readonly nextEntry = input<CodexNextEntry | null>(null);

  readonly backNav = computed(() => parseNotificationActionPath(this.backLink()));
  readonly backQuery = computed(() => notificationActionQueryParams(this.backNav()));
  /** Accent Tailwind text color token: red | fuchsia | sky | amber | emerald | violet | orange */
  readonly accent = input<
    'red' | 'fuchsia' | 'sky' | 'amber' | 'emerald' | 'violet' | 'orange' | 'slate'
  >('slate');

  private previousOverflow = '';
  private onKeydown = (ev: KeyboardEvent): void => {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      this.close();
    }
  };

  ngOnInit(): void {
    if (typeof document !== 'undefined') {
      this.previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', this.onKeydown);
    }
    this.destroyRef.onDestroy(() => this.restoreBody());
  }

  ngOnDestroy(): void {
    this.restoreBody();
  }

  close(): void {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      this.location.back();
      return;
    }
    void this.router.navigateByUrl(this.backLink());
  }

  private restoreBody(): void {
    if (typeof document === 'undefined') return;
    document.removeEventListener('keydown', this.onKeydown);
    document.body.style.overflow = this.previousOverflow;
  }
}
