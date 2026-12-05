import Link from "next/link";

export default function AdminNotFound() {
    return (
        <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-accent">
                Admin page not found
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight">
                This admin resource does not exist
            </h1>
            <p className="mt-4 text-muted">
                The admin page or record may have been deleted or the address
                may be incorrect.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
                <Link href="/admin" className="rounded-lg bg-action px-4 py-3 font-semibold text-foreground hover:bg-action-hover">
                    Admin overview
                </Link>
                <Link href="/admin/users" className="rounded-lg border border-border px-4 py-3 font-semibold hover:border-accent">
                    View users
                </Link>
            </div>
        </section>
    );
}
