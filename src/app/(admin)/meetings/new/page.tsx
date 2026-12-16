import NewMeetingForm from "@/components/meetings/NewMeetingForm";
import { Suspense } from "react";
import type { Metadata } from "next";
import SectionLoading from "@/components/behaviors/SectionLoading";

export const metadata: Metadata = {
    title: "New Meeting",
    description: "Create a new sacrament meeting agenda.",
};

export default function NewMeetingPage() {
    return (
        <section>
            <h1 className="text-3xl font-semibold">New meeting</h1>
            <p className="mb-6 mt-3 text-muted">
                Add the meeting date and complete agenda.
            </p>
            <Suspense
                fallback={
                    <SectionLoading
                        label="Loading meeting form..."
                        variant="meeting-form"
                    />
                }
            >
                <NewMeetingForm />
            </Suspense>
        </section>
    );
}
