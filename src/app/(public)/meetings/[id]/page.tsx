import { Suspense } from "react";
import SectionLoading from "@/components/behaviors/SectionLoading";
import MeetingContent from "@/components/meetings/MeetingContent";
import type { Metadata } from "next";
import type { MeetingPageProps } from "@/lib/db/interfaces/meetings";

export async function generateMetadata({
    params,
}: PageProps<"/meetings/[id]">): Promise<Metadata> {
    const { id } = await params;

    return {
        title: `Meeting #${id}`,
        description: `View the agenda, hymns, speakers, and announcements for sacrament meeting #${id}.`,
    };
}

export default function MeetingPage({ params }: MeetingPageProps) {
    return (
        <Suspense
            fallback={
                <SectionLoading
                    label="Loading meeting details..."
                    variant="meeting-details"
                />
            }
        >
            <MeetingContent params={params} />
        </Suspense>
    );
}
