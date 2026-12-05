"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function RootError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error("An unexpected application error occurred:", error);
    }, [error]);

    return (
        <section
            role="alert"
            className="mx-auto max-w-3xl rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
        >
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-accent">
                Something went wrong
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                This page could not be loaded
            </h1>
            <p className="mt-4 text-muted">
                An unexpected application error occurred. Try loading the page
                again or return to the home page.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
                <button
                    type="button"
                    onClick={reset}
                    className="rounded-lg bg-action px-4 py-3 font-semibold text-foreground hover:bg-action-hover"
                >
                    Try again
                </button>
                <Link
                    href="/"
                    className="rounded-lg border border-border px-4 py-3 font-semibold hover:border-accent"
                >
                    Go home
                </Link>
            </div>
        </section>
    );
}
