import { Suspense } from "react";
import EditMeetingForm from "@/components/meetings/EditMeetingForm";
import type { Metadata } from "next";
import SectionLoading from "@/components/behaviors/SectionLoading";
import type { MeetingPageProps } from "@/lib/db/interfaces/meetings";

export async function generateMetadata({
    params,
}: MeetingPageProps): Promise<Metadata> {
    const { id } = await params;
    return {
        title: `Edit Meeting #${id}`,
        description: `Edit sacrament meeting #${id} and its agenda.`,
    };
}

export default function EditMeetingPage({ params }: MeetingPageProps) {
    return (
        <section>
            <h1 className="text-3xl font-semibold">Edit meeting</h1>
            <p className="mb-6 mt-3 text-muted">
                Update the meeting date and agenda.
            </p>
            <Suspense
                fallback={
                    <SectionLoading
                        label="Loading meeting form..."
                        variant="meeting-form"
                    />
                }
            >
                <EditMeetingForm params={params} />
            </Suspense>
        </section>
    );
}
