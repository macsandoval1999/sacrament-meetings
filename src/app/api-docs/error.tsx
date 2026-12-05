"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ApiDocsError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error("API documentation could not load:", error);
    }, [error]);

    return (
        <section role="alert" className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-accent">API docs unavailable</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight">The API documentation could not load</h1>
            <p className="mt-4 text-muted">Try loading Swagger again or return to the admin dashboard.</p>
            <div className="mt-6 flex flex-wrap gap-4">
                <button type="button" onClick={reset} className="rounded-lg bg-action px-4 py-3 font-semibold text-foreground hover:bg-action-hover">Reload API docs</button>
                <Link href="/admin" className="rounded-lg border border-border px-4 py-3 font-semibold hover:border-accent">Admin overview</Link>
            </div>
        </section>
    );
}
