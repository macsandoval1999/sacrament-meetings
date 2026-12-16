import { Suspense } from "react";
import SectionLoading from "@/components/behaviors/SectionLoading";
import MeetingList from "@/components/admin/meetings/MeetingList";
import type { Metadata } from "next";
import type { AdminListPageProps } from "@/lib/db/interfaces/admin";

export const metadata: Metadata = {
    title: "Admin - Meetings",
    description: "Search, filter, view, edit, and delete sacrament meeting agendas.",
};

export default function MeetingsPage({ searchParams }: AdminListPageProps) {
    return (
        <section>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-accent">Agendas</p>
            <h2 className="mt-3 text-2xl font-semibold">Meetings</h2>
            <Suspense fallback={<SectionLoading label="Loading meetings..." variant="admin-table" />}>
                <MeetingList searchParams={searchParams} />
            </Suspense>
        </section>
    );
}
