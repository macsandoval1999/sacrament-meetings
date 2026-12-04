import { Suspense } from "react";
import SectionLoading from "@/components/behaviors/SectionLoading";
import MeetingList from "@/components/meetings/MeetingsList";
import { MeetingSearch } from "@/components/meetings/MeetingSearch";
import Link from "next/link";
import type { Metadata } from "next";
import { connection } from "next/server";
import { canManageMeetings, getCurrentAccount } from "@/lib/auth/access";

export const metadata: Metadata = {
    title: "Meetings",
    description: "Sacrament meeting agendas and ward announcements.",
};

async function MeetingCreateLink() {
    await connection();
    const account = await getCurrentAccount();
    if (!account || !canManageMeetings(account.role)) return null;
    return (
        <Link
            href="/meetings/new"
            className="mt-5 inline-block rounded-lg bg-action px-4 py-3 font-semibold text-foreground hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
            Create a meeting
        </Link>
    );
}

async function MeetingsWithAccess() {
    await connection();
    const account = await getCurrentAccount();
    let canManage = false;
    if (account) canManage = canManageMeetings(account.role);
    return <MeetingList canManage={canManage} />;
}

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
