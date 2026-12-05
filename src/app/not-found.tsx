import Link from "next/link";

export default function RootNotFound() {
    return (
        <section
            role="status"
            className="mx-auto max-w-3xl rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
        >
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-accent">
                Page not found
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                We couldn&apos;t find that page
            </h1>
            <p className="mt-4 text-muted">
                The address may be incorrect, the page may have moved, or the
                record may no longer be available.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
                <Link
                    href="/"
                    className="rounded-lg bg-action px-4 py-3 font-semibold text-foreground hover:bg-action-hover"
                >
                    Go home
                </Link>
                <Link
                    href="/meetings"
                    className="rounded-lg border border-border px-4 py-3 font-semibold hover:border-accent"
                >
                    View meetings
                </Link>
            </div>
        </section>
    );
}
