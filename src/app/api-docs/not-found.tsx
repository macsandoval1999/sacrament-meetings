import Link from "next/link";

export default function ApiDocsNotFound() {
    return (
        <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-accent">API docs not found</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight">That documentation page does not exist</h1>
            <p className="mt-4 text-muted">Return to the API documentation or open the admin overview.</p>
            <div className="mt-6 flex flex-wrap gap-4">
                <Link href="/api-docs" className="rounded-lg bg-action px-4 py-3 font-semibold text-foreground hover:bg-action-hover">Open API docs</Link>
                <Link href="/admin" className="rounded-lg border border-border px-4 py-3 font-semibold hover:border-accent">Admin overview</Link>
            </div>
        </section>
    );
}
