import type { AdminMeetingItemProps } from "@/lib/db/interfaces/meetings";
import AdminMeetingOptions from "./AdminMeetingOptions";

export default function MeetingRow({
    meeting,
    hymns,
    canEdit,
}: AdminMeetingItemProps) {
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
