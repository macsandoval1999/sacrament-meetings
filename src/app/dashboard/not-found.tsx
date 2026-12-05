import Link from "next/link";

export default function AccountNotFound() {
    return (
        <section className="mx-auto max-w-3xl rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-accent">Account not found</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight">Your account is unavailable</h1>
            <p className="mt-4 text-muted">The account may have been deleted or the sign-in session may no longer be valid.</p>
            <div className="mt-6 flex flex-wrap gap-4">
                <Link href="/login" className="rounded-lg bg-action px-4 py-3 font-semibold text-foreground hover:bg-action-hover">Sign in</Link>
                <Link href="/meetings" className="rounded-lg border border-border px-4 py-3 font-semibold hover:border-accent">View meetings</Link>
            </div>
        </section>
    );
}
