"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function AccountDashboardError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error("The account dashboard could not load:", error);
    }, [error]);

    return (
        <section role="alert" className="mx-auto max-w-3xl rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-accent">Account unavailable</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight">Your account could not be loaded</h1>
            <p className="mt-4 text-muted">Try loading your profile again or return to the public meeting pages.</p>
            <div className="mt-6 flex flex-wrap gap-4">
                <button type="button" onClick={reset} className="rounded-lg bg-action px-4 py-3 font-semibold text-foreground hover:bg-action-hover">Retry account</button>
                <Link href="/meetings" className="rounded-lg border border-border px-4 py-3 font-semibold hover:border-accent">View meetings</Link>
            </div>
        </section>
    );
}
