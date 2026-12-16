import { Suspense } from "react";
import SectionLoading from "@/components/behaviors/SectionLoading";
import HymnList from "@/components/admin/hymns/HymnList";
import type { Metadata } from "next";
import type { AdminListPageProps } from "@/lib/db/interfaces/admin";

export const metadata: Metadata = {
    title: "Admin - Hymns",
    description: "Search, filter, view, edit, and delete ward hymns.",
};

export default function HymnsPage({ searchParams }: AdminListPageProps) {
    return (
        <section>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-accent">Hymnbook</p>
            <h2 className="mt-3 text-2xl font-semibold">Hymns</h2>
            <Suspense fallback={<SectionLoading label="Loading hymns..." variant="admin-table" />}>
                <HymnList searchParams={searchParams} />
            </Suspense>
        </section>
    );
}
