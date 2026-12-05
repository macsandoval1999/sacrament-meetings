import type { ExistingHymn } from "@/lib/interfaces/hymns";
import type { NewSacramentMeeting } from "@/lib/interfaces/meetings";
import AdminMeetingOptions from "./AdminMeetingOptions";

export default function MeetingRow({
    meeting,
    hymns,
    canEdit,
}: {
    meeting: NewSacramentMeeting;
    hymns: ExistingHymn[];
    canEdit: boolean;
}) {
    return (
        <tr className="border-t border-border bg-surface transition-colors hover:bg-background">
            <td className="px-4 py-4 font-semibold">{meeting.date}</td>
            <td className="px-4 py-4">{meeting.meeting_type}</td>
            <td className="px-4 py-4">{meeting.presiding}</td>
            <td className="px-4 py-4">{meeting.conducting}</td>
            <td className="px-4 py-4">
                <AdminMeetingOptions
                    meeting={meeting}
                    hymns={hymns}
                    canEdit={canEdit}
                />
            </td>
        </tr>
    );
}
