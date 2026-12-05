import type { ExistingHymn } from "@/lib/interfaces/hymns";
import type { NewSacramentMeeting } from "@/lib/interfaces/meetings";
import AdminMeetingOptions from "./AdminMeetingOptions";

export default function MeetingCard({
    meeting,
    hymns,
    canEdit,
}: {
    meeting: NewSacramentMeeting;
    hymns: ExistingHymn[];
    canEdit: boolean;
}) {
    return (
        <article className="rounded-xl border border-border bg-surface p-5 shadow-sm">
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <p className="text-sm text-muted">Date</p>
                    <h3 className="mt-1 font-semibold">{meeting.date}</h3>
                </div>
                <span className="shrink-0 rounded-full border border-border px-3 py-1 text-xs font-semibold">
                    {meeting.meeting_type}
                </span>
            </div>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                    <dt className="text-xs text-muted">Presiding</dt>
                    <dd className="mt-1">{meeting.presiding}</dd>
                </div>
                <div>
                    <dt className="text-xs text-muted">Conducting</dt>
                    <dd className="mt-1">{meeting.conducting}</dd>
                </div>
            </dl>
            <div className="mt-5 border-t border-border pt-4">
                <AdminMeetingOptions
                    meeting={meeting}
                    hymns={hymns}
                    canEdit={canEdit}
                />
            </div>
        </article>
    );
}
