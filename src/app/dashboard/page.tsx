import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import AccountForm from "@/components/accounts/AccountForm";
import SectionLoading from "@/components/behaviors/SectionLoading";
import { getCurrentAccount } from "@/lib/auth/access";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "My Account",
    description: "View and update your Adobe Villa Ward account profile.",
};

async function DashboardContent() {
    await connection();
    const account = await getCurrentAccount();
    if (!account) redirect("/login");
    let adminLink = null;
    if (account.role === "bishopric" || account.role === "admin") {
        adminLink = (
            <Link
                href="/admin"
                className="rounded-lg bg-action px-4 py-3 font-semibold text-foreground transition-colors hover:bg-action-hover"
            >
                Open admin dashboard
            </Link>
        );
    }
    return (
        <section>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,0.78fr)_minmax(18rem,1.22fr)]">
                <aside className="relative overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
                    <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-accent/10 blur-2xl" />
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">
                        My account
                    </p>
                    <h1 className="mt-3 text-3xl font-semibold tracking-tight">
                        {account.displayName}
                    </h1>
                    <p className="mt-3 text-muted">@{account.username}</p>
                    <div className="mt-6 flex flex-wrap gap-3">
                        <span className="rounded-full border border-border bg-background px-3 py-2 text-sm font-semibold">
                            {account.role}
                        </span>
                        <span className="rounded-full border border-border bg-background px-3 py-2 text-sm text-muted">
                            {account.email}
                        </span>
                    </div>
                    <div className="mt-8 border-t border-border pt-5">
                        <p className="text-sm font-semibold">Account tools</p>
                        <div className="mt-4 flex flex-col gap-3">
                            <Link
                                href="/meetings"
                                className="rounded-lg border border-border px-4 py-3 font-semibold transition-colors hover:border-accent hover:bg-background"
                            >
                                View meetings
                            </Link>
                            {adminLink}
                        </div>
                    </div>
                </aside>
                <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">
                        Profile settings
                    </p>
                    <h2 className="mt-3 text-2xl font-semibold">
                        Update your information
                    </h2>
                    <p className="mb-6 mt-3 text-muted">
                        Keep your account details and password current.
                    </p>
                    <AccountForm mode="profile" account={account} />
                </div>
            </div>
        </section>
    );
}

export default function DashboardPage() {
    return (
        <Suspense
            fallback={
                <SectionLoading
                    label="Loading account..."
                    variant="meeting-details"
                />
            }
        >
            <DashboardContent />
        </Suspense>
    );
}
