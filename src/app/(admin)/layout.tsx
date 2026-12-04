import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { canManageMeetings, getCurrentAccount } from "@/lib/auth/access";

export default function AdminLayout({ children }: { children: ReactNode }) {
    return (
        <Suspense fallback={null}>
            <AdminContent>{children}</AdminContent>
        </Suspense>
    );
}

async function AdminContent({ children }: { children: ReactNode }) {
    await connection();
    const account = await getCurrentAccount();
    if (!account) redirect("/login");
    if (!canManageMeetings(account.role)) redirect("/dashboard");
    return children;
}
