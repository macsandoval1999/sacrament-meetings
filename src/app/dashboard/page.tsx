import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import AccountForm from "@/components/accounts/AccountForm";
import { getCurrentAccount } from "@/lib/auth/access";

async function DashboardContent() {
    await connection();
    const account = await getCurrentAccount();
    if (!account) redirect("/login");
    return (
        <section className="max-w-xl">
            <h1 className="text-3xl font-semibold">My account</h1>
            <p className="mb-6 mt-3 text-muted">Role: {account.role}</p>
            <AccountForm mode="profile" account={account} />
        </section>
    );
}

export default function DashboardPage() {
    return (
        <Suspense fallback={<p role="status">Loading account...</p>}>
            <DashboardContent />
        </Suspense>
    );
}
