import Link from "next/link";
import { notFound } from "next/navigation";
import MeetingDetails from "@/components/meetings/MeetingDetails";
import type { MeetingPageProps } from "@/lib/db/interfaces/meetings";
import { getMeetingById } from "@/lib/db/models/meetings-models";
import { parseMeetingId } from "@/lib/db/utils/meetings-validation";

export default async function MeetingContent({ params }: MeetingPageProps) {
    const { id } = await params;
    const meetingId = parseMeetingId(id);
    if (meetingId === null) {
        notFound();
    }

    const meeting = await getMeetingById(meetingId);
    if (!meeting) {
        notFound();
    }

    return (
        <>
            <Link
                href="/meetings"
                className="mb-8 inline-block text-sm font-semibold text-accent hover:text-accent-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
                &larr; All meetings
            </Link>
            <MeetingDetails meeting={meeting} />
        </>
    );
}
