import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getAccounts } from "@/lib/db/models/accounts-models";
import { getAllHymns } from "@/lib/db/models/hymns-models";
import { getMeetingsCount } from "@/lib/db/models/meetings-models";
import { requireMeetingManagerPage } from "@/lib/auth/access";

export const metadata: Metadata = {
    title: "Admin Dashboard",
    description: "Manage users, meetings, and hymns.",
};

async function AdminOverview() {
    await connection();
    await requireMeetingManagerPage();
    const [accounts, hymns, meetingCount] = await Promise.all([
        getAccounts(),
        getAllHymns(),
        getMeetingsCount(),
    ]);
    const roleCounts = {
        member: accounts.filter((account) => account.role === "member").length,
        bishopric: accounts.filter((account) => account.role === "bishopric").length,
        admin: accounts.filter((account) => account.role === "admin").length,
    };

    return (
        <div className="mt-8 space-y-6">
            <section aria-label="Admin data totals" className="grid gap-4 md:grid-cols-3">
                <Link href="/admin/users" className="group rounded-2xl border border-border bg-surface p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-accent hover:bg-background">
                    <p className="text-sm font-semibold text-muted">Users</p>
                    <p className="mt-3 text-4xl font-semibold">{accounts.length}</p>
                    <p className="mt-3 text-sm text-muted">{roleCounts.member} members · {roleCounts.bishopric} bishopric · {roleCounts.admin} admins</p>
                    <span className="mt-5 inline-flex font-semibold text-accent group-hover:text-accent-dark">Manage users <span aria-hidden="true" className="ml-2">&rarr;</span></span>
                </Link>
                <Link href="/admin/meetings" className="group rounded-2xl border border-border bg-surface p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-accent hover:bg-background">
                    <p className="text-sm font-semibold text-muted">Meetings</p>
                    <p className="mt-3 text-4xl font-semibold">{meetingCount}</p>
                    <p className="mt-3 text-sm text-muted">Sacrament meeting agendas</p>
                    <span className="mt-5 inline-flex font-semibold text-accent group-hover:text-accent-dark">Manage meetings <span aria-hidden="true" className="ml-2">&rarr;</span></span>
                </Link>
                <Link href="/admin/hymns" className="group rounded-2xl border border-border bg-surface p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-accent hover:bg-background">
                    <p className="text-sm font-semibold text-muted">Hymns</p>
                    <p className="mt-3 text-4xl font-semibold">{hymns.length}</p>
                    <p className="mt-3 text-sm text-muted">Hymnbook entries available</p>
                    <span className="mt-5 inline-flex font-semibold text-accent group-hover:text-accent-dark">Manage hymns <span aria-hidden="true" className="ml-2">&rarr;</span></span>
                </Link>
            </section>
        </div>
    );
}

export default function AdminDashboardPage() {
    return (
        <Suspense fallback={<div role="status" aria-label="Loading admin overview" className="mt-8 h-48 motion-safe:animate-pulse rounded-2xl border border-border bg-surface" />}>
            <AdminOverview />
        </Suspense>
    );
}
