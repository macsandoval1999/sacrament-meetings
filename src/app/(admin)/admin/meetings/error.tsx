"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function AdminMeetingsError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error("The admin meeting list could not load:", error);
    }, [error]);

    return (
        <section role="alert" className="mt-6 rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-accent">Meetings unavailable</p>
            <h1 className="mt-3 text-2xl font-semibold">The meeting manager could not be loaded</h1>
            <p className="mt-3 text-muted">Try refreshing the meeting records or create a new meeting after the data is available.</p>
            <div className="mt-6 flex flex-wrap gap-4">
                <button type="button" onClick={reset} className="rounded-lg bg-action px-4 py-3 font-semibold text-foreground hover:bg-action-hover">Retry meetings</button>
                <Link href="/meetings/new" className="rounded-lg border border-border px-4 py-3 font-semibold hover:border-accent">Create meeting</Link>
            </div>
        </section>
    );
}
