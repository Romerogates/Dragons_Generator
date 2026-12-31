import {
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { CampaignLiveService } from '@core/services/campaign-live.service';
import type { CampaignMember, CampaignSession, ScheduleRsvp } from '@core/models/Campaign/campaign';
import { RsvpPresenceBoard } from '@shared/components/rsvp-presence-board/rsvp-presence-board';
import type { CampaignActivityItem } from '@core/services/campaign-cloud.service';
import { CampaignDetailStats, type CampaignStatsNav } from '../campaign-detail-stats/campaign-detail-stats';
import {
  CampaignDetailRoster,
  type MemberCharacterAction,
} from '../campaign-detail-roster/campaign-detail-roster';
import { CampaignDetailActivity } from '../campaign-detail-activity/campaign-detail-activity';
import { CampaignPlayerSheet } from '../../campaign-player-sheet/campaign-player-sheet';
import { CampaignFirstSessionChecklist } from '../campaign-first-session-checklist';
import {
  buildFirstSessionChecklist,
  type FirstSessionAction,
  type FirstSessionChecklistInput,
} from '../campaign-first-session-checklist.util';
import { AdventureSynopsisView } from '@shared/components/adventure-synopsis-view/adventure-synopsis-view';

@Component({
  selector: 'app-campaign-detail-overview',
  standalone: true,
  imports: [
    CampaignDetailStats,
    CampaignDetailRoster,
    CampaignDetailActivity,
    CampaignPlayerSheet,
    RsvpPresenceBoard,
    CampaignFirstSessionChecklist,
    AdventureSynopsisView,
  ],
  templateUrl: './campaign-detail-overview.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class CampaignDetailOverview {
  private readonly live = inject(CampaignLiveService);
  readonly presence = this.live.presence;
  readonly isOwner = input.required<boolean>();
  readonly liveSession = input<CampaignSession | null>(null);
  readonly nextSession = input<CampaignSession | null>(null);
  /** Date calendrier (si plus tôt qu’une session, ou seule prochaine table). */
  readonly nextSchedule = input<{
    title: string;
    startsAt: string;
    rsvpSummary?: string | null;
    rsvps?: ScheduleRsvp[] | null;
  } | null>(null);
  readonly rsvpMembers = input<{ userId: string; displayName: string }[]>([]);
  readonly liveSessionDateLabel = input('');
  readonly liveSessionModeLabel = input('');
  readonly nextSessionDateLabel = input('');
  readonly nextSessionModeLabel = input('');
  readonly nextScheduleDateLabel = input('');

  readonly creatureCount = input(0);
  readonly encounterCount = input(0);
  readonly playerCount = input(0);
  readonly plannedSessionCount = input(0);
  readonly playedSessionCount = input(0);
  readonly documentCount = input(0);
  readonly totalXpAwarded = input(0);
  readonly myXpEarned = input(0);
  readonly approvedCharacterName = input<string | null | undefined>(null);

  readonly adventure = input('');
  readonly showRoster = input(false);
  readonly rosterFeedback = input<string | null>(null);
  readonly playersNeedingCharacter = input<CampaignMember[]>([]);
  readonly pendingProposals = input<CampaignMember[]>([]);
  readonly approvedPlayers = input<CampaignMember[]>([]);
  readonly characterRequestLoadingId = input<string | null>(null);
  readonly memberCharacterLoadingKey = input<string | null>(null);

  readonly myPlayerMember = input<CampaignMember | null>(null);
  readonly lastHandoutTitle = input<string | null>(null);
  readonly lastRecap = input<{ title: string; recap: string; at: string } | null>(null);
  readonly publishedHandoutsCount = input(0);
  readonly campaignId = input.required<string>();

  readonly activityLoading = input(false);
  readonly activity = input<CampaignActivityItem[]>([]);

  /** Checklist première session (MJ). */
  readonly firstSession = input<FirstSessionChecklistInput | null>(null);

  readonly firstSessionView = computed(() => {
    const state = this.firstSession();
    return state ? buildFirstSessionChecklist(state) : null;
  });

  readonly openPlayFullscreen = output<void>();
  readonly startPlaySession = output<string>();
  readonly goSessions = output<void>();
  readonly goCalendar = output<void>();
  readonly convertNextSchedule = output<void>();
  readonly openPrepScenario = output<void>();
  readonly statsNavigate = output<CampaignStatsNav>();
  readonly requestCharacterPick = output<CampaignMember>();
  readonly removeMember = output<CampaignMember>();
  readonly approveMember = output<CampaignMember>();
  readonly rejectMember = output<CampaignMember>();
  readonly viewMemberCharacter = output<MemberCharacterAction>();
  readonly printMemberFullSheet = output<MemberCharacterAction>();
  readonly activityItemClick = output<CampaignActivityItem>();
  readonly goHandouts = output<void>();
  readonly firstSessionAction = output<FirstSessionAction>();
  readonly levelUp = output<void>();
  readonly openOwnHero = output<void>();
}
