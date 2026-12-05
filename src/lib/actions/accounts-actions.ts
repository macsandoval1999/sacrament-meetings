"use server";

import { AuthError } from "next-auth";
import { revalidatePath } from "next/cache";
import { signIn, signOut } from "@/lib/auth/auth";
import { getCurrentAccount } from "@/lib/auth/access";
import { deleteAccount, updateAccount } from "@/lib/db/models/accounts-models";
import { updateAccountSchema } from "@/lib/db/models/schemas/accounts-schemas";
import { parseWholeNumber, isDuplicateError } from "@/lib/db/utils/validate";
import type { AdminAccountActionResult } from "@/lib/interfaces/accounts";

export async function authenticate(
    _state: string | undefined,
    formData: FormData
) {
    try {
        await signIn("credentials", {
            identifier: formData.get("identifier"),
            password: formData.get("password"),
            redirectTo: "/",
        });
    } catch (error) {
        if (error instanceof AuthError) {
            if (error.type === "CredentialsSignin") {
                return "Invalid email, username, or password.";
            }
            console.error("Authentication failed:", error);
            return "Unable to sign in. Please try again.";
        }
        throw error;
    }
}

export async function signOutAction() {
    await signOut({ redirectTo: "/" });
}

export async function updateAdminAccount(
    id: string,
    formData: FormData
): Promise<AdminAccountActionResult> {
    const current = await getCurrentAccount();
    if (!current) {
        return { success: false, message: "Authentication is required." };
    }
    if (current.role !== "admin") {
        return { success: false, message: "Admin access is required." };
    }
    const accountId = parseWholeNumber(id, 1, 2147483647);
    if (accountId === null) {
        return { success: false, message: "The account ID is invalid." };
    }
    const password = String(formData.get("password") ?? "");
    const body: Record<string, unknown> = {
        displayName: formData.get("displayName"),
        username: formData.get("username"),
        email: formData.get("email"),
        role: formData.get("role"),
    };
    if (password) body.password = password;
    const parsed = updateAccountSchema.safeParse(body);
    if (!parsed.success) {
        return { success: false, message: "The account data is invalid." };
    }
    try {
        const updated = await updateAccount(accountId, parsed.data);
        if (!updated) {
            return { success: false, message: "Account not found." };
        }
        revalidatePath("/admin", "layout");
        return { success: true, message: "Account updated successfully." };
    } catch (error) {
        if (isDuplicateError(error)) {
            return {
                success: false,
                message: "An account already uses that email or username.",
            };
        }
        console.error("Failed to update account:", error);
        return { success: false, message: "Unable to update the account." };
    }
}

export async function deleteAdminAccount(
    id: string
): Promise<AdminAccountActionResult> {
    const current = await getCurrentAccount();
    if (!current) {
        return { success: false, message: "Authentication is required." };
    }
    if (current.role !== "admin") {
        return { success: false, message: "Admin access is required." };
    }
    const accountId = parseWholeNumber(id, 1, 2147483647);
    if (accountId === null) {
        return { success: false, message: "The account ID is invalid." };
    }
    try {
        const deleted = await deleteAccount(accountId);
        if (!deleted) {
            return { success: false, message: "Account not found." };
        }
        revalidatePath("/admin", "layout");
        return { success: true, message: "Account deleted successfully." };
    } catch (error) {
        console.error("Failed to delete account:", error);
        return { success: false, message: "Unable to delete the account." };
    }
}
