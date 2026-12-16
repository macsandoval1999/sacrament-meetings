import { connection } from "next/server";
import MeetingForm from "@/components/meetings/MeetingForm";
import { createMeeting } from "@/lib/actions/meetings-actions";
import { requireMeetingManagerPage } from "@/lib/auth/access";
import { getAllHymns } from "@/lib/db/models/hymns-models";

export default async function NewMeetingForm() {
    await connection();
    await requireMeetingManagerPage();
    const hymns = await getAllHymns();
    return <MeetingForm action={createMeeting} hymns={hymns} />;
}
