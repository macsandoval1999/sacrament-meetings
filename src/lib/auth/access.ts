import { auth } from "@/lib/auth/auth";
import { getAccountById } from "@/lib/db/models/accounts-models";
import type { ExistingAccount } from "@/lib/db/interfaces/accounts";
import type { AccountRole } from "@/lib/db/types/accounts-types";
import { parseWholeNumber } from "@/lib/db/utils/validate";
import { getErrorResponse } from "@/lib/db/utils/helpers";
import { redirect } from "next/navigation";

export async function getCurrentAccount(): Promise<ExistingAccount | null> {
    const session = await auth();
    if (!session?.user?.id) return null;
    const id = parseWholeNumber(session.user.id, 1, 2147483647);
    if (id === null) return null;
    return getAccountById(id);
}

export function canManageMeetings(role: AccountRole): boolean {
    return role === "bishopric" || role === "admin";
}

export async function managerAccessError() {
    const account = await getCurrentAccount();
    if (!account)
        return getErrorResponse(
            "UNAUTHORIZED",
            "Authentication is required.",
            401
        );
    if (!canManageMeetings(account.role)) {
        return getErrorResponse(
            "FORBIDDEN",
            "Bishopric or admin access is required.",
            403
        );
    }
    return null;
}

export async function adminAccessError() {
    const account = await getCurrentAccount();
    if (!account)
        return getErrorResponse("UNAUTHORIZED", "Authentication is required.", 401);
    if (account.role !== "admin")
        return getErrorResponse("FORBIDDEN", "Admin access is required.", 403);
    return null;
}

export async function requireMeetingManager() {
    const account = await getCurrentAccount();
    if (!account) throw new Error("Authentication is required.");
    if (!canManageMeetings(account.role)) {
        throw new Error("Bishopric or admin access is required.");
    }

    return account;
}

export async function requireMeetingManagerPage() {
    const account = await getCurrentAccount();
    if (!account) redirect("/login");
    if (!canManageMeetings(account.role)) redirect("/dashboard");
    return account;
}
