import MeetingForm from "@/components/meetings/MeetingForm";
import { createMeeting } from "@/lib/actions/meetings-actions";
import { getAllHymns } from "@/lib/db/models/hymns-models";
import { Suspense } from "react";
import type { Metadata } from "next";
import { requireMeetingManagerPage } from "@/lib/auth/access";

export const metadata: Metadata = {
    title: "New Meeting",
    description: "Create a new sacrament meeting agenda.",
};

async function NewMeetingForm() {
    await requireMeetingManagerPage();
    const hymns = await getAllHymns();
    return <MeetingForm action={createMeeting} hymns={hymns} />;
}

export default function NewMeetingPage() {
    return (
        <section>
            <h1 className="text-3xl font-semibold">New meeting</h1>
            <p className="mb-6 mt-3 text-muted">
                Add the meeting date and complete agenda.
            </p>
            <Suspense
                fallback={
                    <p role="status" className="text-muted">
                        Loading hymns...
                    </p>
                }
            >
                <NewMeetingForm />
            </Suspense>
        </section>
    );
}
