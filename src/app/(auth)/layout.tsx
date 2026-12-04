import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getCurrentAccount } from "@/lib/auth/access";

export default function AuthLayout({ children }: { children: ReactNode }) {
    return (
        <Suspense fallback={null}>
            <AuthContent>{children}</AuthContent>
        </Suspense>
    );
}

async function AuthContent({ children }: { children: ReactNode }) {
    await connection();
    const account = await getCurrentAccount();
    if (account) redirect("/dashboard");
    return children;
}
