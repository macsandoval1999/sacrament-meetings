import Link from "next/link";

export default function AuthNotFound() {
    return (
        <section className="mx-auto max-w-md rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-accent">Authentication page not found</p>
            <h1 className="mt-3 text-2xl font-semibold">That sign-in page does not exist</h1>
            <p className="mt-3 text-muted">Choose sign-in or return to the meetings page.</p>
            <div className="mt-6 flex flex-wrap gap-4">
                <Link href="/login" className="rounded-lg bg-action px-4 py-3 font-semibold text-foreground hover:bg-action-hover">Sign in</Link>
                <Link href="/meetings" className="rounded-lg border border-border px-4 py-3 font-semibold hover:border-accent">View meetings</Link>
            </div>
        </section>
    );
}
