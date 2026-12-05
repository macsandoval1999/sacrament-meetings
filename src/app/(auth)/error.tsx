"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function AuthError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error("Authentication page error:", error);
    }, [error]);

    return (
        <section role="alert" className="mx-auto max-w-md rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-accent">Sign-in unavailable</p>
            <h1 className="mt-3 text-2xl font-semibold">The authentication page could not load</h1>
            <p className="mt-3 text-muted">Try loading sign-in or registration again.</p>
            <div className="mt-6 flex flex-wrap gap-4">
                <button type="button" onClick={reset} className="rounded-lg bg-action px-4 py-3 font-semibold text-foreground hover:bg-action-hover">Try again</button>
                <Link href="/meetings" className="rounded-lg border border-border px-4 py-3 font-semibold hover:border-accent">View meetings</Link>
            </div>
        </section>
    );
}
