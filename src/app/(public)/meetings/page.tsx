import { Suspense } from "react";
import SectionLoading from "@/components/behaviors/SectionLoading";
import { MeetingSearch } from "@/components/meetings/MeetingSearch";
import MeetingCreateLink from "@/components/meetings/MeetingCreateLink";
import MeetingsWithAccess from "@/components/meetings/MeetingsWithAccess";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Meetings",
    description: "Sacrament meeting agendas and ward announcements.",
};

export default function MeetingsPage() {
    return (
        <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-accent">
                Agendas
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                Sacrament meetings
            </h1>
            <p className="mt-3 text-muted">
                Choose a meeting to view its full agenda.
            </p>
            <Suspense fallback={null}>
                <MeetingCreateLink />
            </Suspense>
            <Suspense
                fallback={
                    <SectionLoading
                        label="Loading meeting search..."
                        variant="search"
                    />
                }
            >
                <MeetingSearch />
            </Suspense>
            <Suspense
                fallback={
                    <SectionLoading
                        label="Loading meetings..."
                        variant="meetings"
                    />
                }
            >
                <MeetingsWithAccess />
            </Suspense>
        </div>
    );
}
