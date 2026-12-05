"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function AdminError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error("An admin dashboard error occurred:", error);
    }, [error]);

    return (
        <section role="alert" className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-accent">
                Admin dashboard error
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight">
                The admin data could not be loaded
            </h1>
            <p className="mt-4 text-muted">
                There was a problem loading the users, meetings, hymns, or
                admin tools you requested. Try again before leaving this area.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
                <button type="button" onClick={reset} className="rounded-lg bg-action px-4 py-3 font-semibold text-foreground hover:bg-action-hover">
                    Retry admin data
                </button>
                <Link href="/dashboard" className="rounded-lg border border-border px-4 py-3 font-semibold hover:border-accent">
                    Return to My Account
                </Link>
            </div>
        </section>
    );
}
