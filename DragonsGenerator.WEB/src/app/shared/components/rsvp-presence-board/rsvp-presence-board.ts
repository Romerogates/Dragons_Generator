import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { ScheduleRsvp } from '@core/models/Campaign/campaign';
import { groupScheduleRsvps } from '@core/utils/schedule-rsvp.util';

@Component({
  selector: 'app-rsvp-presence-board',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid grid-cols-3 gap-2" data-testid="rsvp-presence-board">
      <div class="rounded-xl border border-emerald-900/40 bg-emerald-950/20 px-2 py-2 min-h-[4.5rem]">
        <p class="text-[10px] font-black uppercase tracking-widest text-emerald-400/90">
          Oui · {{ groups().yes.length }}
        </p>
        @if (groups().yes.length) {
          <ul class="mt-1 space-y-0.5">
            @for (p of groups().yes; track p.userId) {
              <li class="text-xs text-emerald-100 truncate">{{ p.name }}</li>
            }
          </ul>
        } @else {
          <p class="mt-1 text-[11px] text-slate-500">Personne</p>
        }
      </div>
      <div class="rounded-xl border border-amber-900/40 bg-amber-950/15 px-2 py-2 min-h-[4.5rem]">
        <p class="text-[10px] font-black uppercase tracking-widest text-amber-400/90">
          Peut-être · {{ groups().maybe.length }}
        </p>
        @if (groups().maybe.length) {
          <ul class="mt-1 space-y-0.5">
            @for (p of groups().maybe; track p.userId) {
              <li class="text-xs text-amber-100 truncate">{{ p.name }}</li>
            }
          </ul>
        } @else {
          <p class="mt-1 text-[11px] text-slate-500">Personne</p>
        }
      </div>
      <div class="rounded-xl border border-rose-900/40 bg-rose-950/15 px-2 py-2 min-h-[4.5rem]">
        <p class="text-[10px] font-black uppercase tracking-widest text-rose-400/90">
          Non · {{ groups().no.length }}
        </p>
        @if (groups().no.length) {
          <ul class="mt-1 space-y-0.5">
            @for (p of groups().no; track p.userId) {
              <li class="text-xs text-rose-100 truncate">{{ p.name }}</li>
            }
          </ul>
        } @else {
          <p class="mt-1 text-[11px] text-slate-500">Personne</p>
        }
      </div>
    </div>
    @if (groups().pending.length) {
      <p class="mt-2 text-[11px] text-slate-500" data-testid="rsvp-pending">
        Sans réponse :
        {{ pendingNames() }}
      </p>
    }
  `,
})
export class RsvpPresenceBoard {
  readonly rsvps = input<ScheduleRsvp[] | null | undefined>([]);
  readonly members = input<{ userId: string; displayName: string }[] | null>(null);
  readonly groups = computed(() => groupScheduleRsvps(this.rsvps(), this.members()));
  readonly pendingNames = computed(() =>
    this.groups()
      .pending.map((p) => p.name)
      .join(', '),
  );
}
