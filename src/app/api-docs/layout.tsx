import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { canManageMeetings, getCurrentAccount } from "@/lib/auth/access";
import SectionLoading from "@/components/behaviors/SectionLoading";

export default function ApiDocsLayout({ children }: { children: ReactNode }) {
    return (
        <Suspense
            fallback={
                <SectionLoading
                    label="Loading API documentation..."
                    variant="api-docs"
                />
            }
        >
            <ApiDocsAccess>{children}</ApiDocsAccess>
        </Suspense>
    );
}

async function ApiDocsAccess({ children }: { children: ReactNode }) {
    await connection();
    const account = await getCurrentAccount();
    if (!account) redirect("/login");
    if (!canManageMeetings(account.role)) redirect("/dashboard");
    return children;
}
