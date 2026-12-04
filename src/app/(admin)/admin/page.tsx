import Link from "next/link";
import AccountForm from "@/components/accounts/AccountForm";
import { getCurrentAccount, canManageMeetings } from "@/lib/auth/access";
import { getAccounts } from "@/lib/db/models/accounts-models";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

async function AdminContent() {
    await connection();
    const current = await getCurrentAccount();
    if (!current) redirect("/login");
    if (!canManageMeetings(current.role)) redirect("/dashboard");
    const accounts = await getAccounts();
    return (
        <section>
            <h1 className="text-3xl font-semibold">Admin dashboard</h1>
            <p className="mt-3 text-muted">
                Manage meetings and view ward accounts.
            </p>
            <Link
                href="/meetings/new"
                className="mt-5 inline-block rounded-lg bg-action px-4 py-3 font-semibold"
            >
                Create a meeting
            </Link>
            <h2 className="mb-4 mt-8 text-2xl font-semibold">Accounts</h2>
            <div className="grid gap-5 md:grid-cols-2">
                {accounts.map((account) => (
                    <section key={account.id} className="space-y-3">
                        <h3 className="text-lg font-semibold">
                            {account.displayName} ({account.role})
                        </h3>
                        {current.role === "admin" && (
                            <AccountForm mode="admin" account={account} />
                        )}
                        {current.role === "bishopric" && (
                            <div className="rounded-xl border border-border bg-surface p-6">
                                <p>Username: {account.username}</p>
                                <p>Email: {account.email}</p>
                            </div>
                        )}
                    </section>
                ))}
            </div>
        </section>
    );
}

export default function AdminPage() {
    return (
        <Suspense fallback={<p role="status">Loading accounts...</p>}>
            <AdminContent />
        </Suspense>
    );
}
