import { connection } from "next/server";
import { notFound } from "next/navigation";
import MeetingForm from "@/components/meetings/MeetingForm";
import { updateMeeting } from "@/lib/actions/meetings-actions";
import { requireMeetingManagerPage } from "@/lib/auth/access";
import type { MeetingPageProps } from "@/lib/db/interfaces/meetings";
import { getAllHymns } from "@/lib/db/models/hymns-models";
import { getMeetingById } from "@/lib/db/models/meetings-models";

export default async function EditMeetingForm({ params }: MeetingPageProps) {
    await connection();
    await requireMeetingManagerPage();
    const { id } = await params;
    if (!/^\d+$/.test(id)) {
        notFound();
    }

    const meetingId = Number(id);
    if (
        !Number.isSafeInteger(meetingId) ||
        meetingId < 0 ||
        meetingId > 2147483647
    ) {
        notFound();
    }

    const meeting = await getMeetingById(meetingId);
    if (!meeting) {
        notFound();
    }

    const action = updateMeeting.bind(null, id);
    const hymns = await getAllHymns();
    return <MeetingForm action={action} meeting={meeting} hymns={hymns} />;
}
