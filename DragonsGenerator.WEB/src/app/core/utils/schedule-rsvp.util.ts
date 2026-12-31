import type { ScheduleRsvp, ScheduleRsvpStatus } from '@core/models/Campaign/campaign';

export interface RsvpCounts {
  yes: number;
  no: number;
  maybe: number;
  total: number;
}

export function countScheduleRsvps(rsvps: ScheduleRsvp[] | null | undefined): RsvpCounts {
  const list = rsvps ?? [];
  let yes = 0;
  let no = 0;
  let maybe = 0;
  for (const r of list) {
    if (r.status === 'yes') yes++;
    else if (r.status === 'no') no++;
    else if (r.status === 'maybe') maybe++;
  }
  return { yes, no, maybe, total: list.length };
}

/** Ex. `2 oui · 1 peut-être · 0 non` ou `Aucune réponse`. */
export function formatRsvpSummary(rsvps: ScheduleRsvp[] | null | undefined): string {
  const c = countScheduleRsvps(rsvps);
  if (c.total === 0) return 'Aucune réponse';
  return `${c.yes} oui · ${c.maybe} peut-être · ${c.no} non`;
}

export function formatRsvpCounts(c: Pick<RsvpCounts, 'yes' | 'no' | 'maybe' | 'total'>): string {
  if (!c.total) return 'Aucune réponse';
  return `${c.yes} oui · ${c.maybe} peut-être · ${c.no} non`;
}

export function isScheduleRsvpStatus(v: string): v is ScheduleRsvpStatus {
  return v === 'yes' || v === 'no' || v === 'maybe';
}

export interface RsvpPerson {
  userId: string;
  name: string;
}

export interface GroupedScheduleRsvps {
  yes: RsvpPerson[];
  maybe: RsvpPerson[];
  no: RsvpPerson[];
  pending: RsvpPerson[];
}

function rsvpDisplayName(
  userId: string,
  displayName: string | undefined,
  members: { userId: string; displayName: string }[] | null | undefined,
): string {
  const fromMember = members?.find((m) => m.userId === userId)?.displayName?.trim();
  return (displayName?.trim() || fromMember || 'Joueur').trim();
}

/** Groupe les réponses Oui / Peut-être / Non, plus les membres sans réponse. */
export function groupScheduleRsvps(
  rsvps: ScheduleRsvp[] | null | undefined,
  members?: { userId: string; displayName: string }[] | null,
): GroupedScheduleRsvps {
  const yes: RsvpPerson[] = [];
  const maybe: RsvpPerson[] = [];
  const no: RsvpPerson[] = [];
  const answered = new Set<string>();
  for (const r of rsvps ?? []) {
    if (!isScheduleRsvpStatus(r.status)) continue;
    answered.add(r.userId);
    const person = { userId: r.userId, name: rsvpDisplayName(r.userId, r.displayName, members) };
    if (r.status === 'yes') yes.push(person);
    else if (r.status === 'maybe') maybe.push(person);
    else no.push(person);
  }
  const pending: RsvpPerson[] = [];
  for (const m of members ?? []) {
    if (!m.userId || answered.has(m.userId)) continue;
    pending.push({ userId: m.userId, name: m.displayName?.trim() || 'Joueur' });
  }
  return { yes, maybe, no, pending };
}

/** Deep-link calendrier campagne vers une date précise. */
export function campaignScheduleEventUrl(campaignId: string, eventId: string): string {
  const base =
    typeof window !== 'undefined' ? window.location.origin : 'https://dragons-generator.top';
  return `${base}/campaigns/${campaignId}?tab=calendar&event=${encodeURIComponent(eventId)}`;
}
