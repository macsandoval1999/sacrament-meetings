"use server";

import { AuthError } from "next-auth";
import { revalidatePath } from "next/cache";
import { signIn, signOut } from "@/lib/auth/auth";
import { getCurrentAccount } from "@/lib/auth/access";
import {
    createAccount,
    deleteAccount,
    updateAccount,
    updateProfile,
} from "@/lib/db/models/accounts-models";
import {
    registerAccountSchema,
    roleSchema,
    updateAccountSchema,
    updateProfileSchema,
} from "@/lib/db/models/schemas/accounts-schemas";
import { parseWholeNumber, isDuplicateError } from "@/lib/db/utils/validate";
import type { AdminAccountActionResult } from "@/lib/db/interfaces/accounts";

export async function createAdminAccount(
    formData: FormData
): Promise<AdminAccountActionResult> {
    const current = await getCurrentAccount();
    if (!current) {
        return { success: false, message: "Authentication is required." };
    }
    if (current.role !== "admin") {
        return { success: false, message: "Admin access is required." };
    }
    const parsed = registerAccountSchema.safeParse({
        displayName: formData.get("displayName"),
        username: formData.get("username"),
        email: formData.get("email"),
        password: formData.get("password"),
    });
    if (!parsed.success) {
        return { success: false, message: "The account data is invalid." };
    }
    try {
        const roleResult = roleSchema.safeParse(formData.get("role") ?? "member");
        if (!roleResult.success) {
            return { success: false, message: "The account role is invalid." };
        }
        const role = roleResult.data;
        await createAccount(parsed.data, role);
        revalidatePath("/admin", "layout");
        return { success: true, message: "Account created successfully." };
    } catch (error) {
        if (isDuplicateError(error)) {
            return {
                success: false,
                message: "An account already uses that email or username.",
            };
        }
        console.error("Failed to create account:", error);
        return { success: false, message: "Unable to create the account." };
    }
}

export async function registerAccount(
    formData: FormData
): Promise<AdminAccountActionResult> {
    const parsed = registerAccountSchema.safeParse({
        displayName: formData.get("displayName"),
        username: formData.get("username"),
        email: formData.get("email"),
        password: formData.get("password"),
    });
    if (!parsed.success) {
        return { success: false, message: "The account data is invalid." };
    }
    try {
        await createAccount(parsed.data);
        return { success: true, message: "Account created successfully." };
    } catch (error) {
        if (isDuplicateError(error)) {
            return { success: false, message: "An account already uses that email or username." };
        }
        console.error("Failed to register account:", error);
        return { success: false, message: "Unable to create the account." };
    }
}

export async function updateOwnAccount(
    formData: FormData
): Promise<AdminAccountActionResult> {
    const current = await getCurrentAccount();
    if (!current) {
        return { success: false, message: "Authentication is required." };
    }
    const body: Record<string, unknown> = {
        displayName: formData.get("displayName"),
        username: formData.get("username"),
        email: formData.get("email"),
    };
    const password = String(formData.get("password") ?? "");
    if (password) body.password = password;
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
        return { success: false, message: "The account data is invalid." };
    }
    try {
        const updated = await updateProfile(current.id, parsed.data);
        if (!updated) {
            return { success: false, message: "Account not found." };
        }
        revalidatePath("/dashboard");
        return { success: true, message: "Account updated." };
    } catch (error) {
        if (isDuplicateError(error)) {
            return { success: false, message: "An account already uses that email or username." };
        }
        console.error("Failed to update profile:", error);
        return { success: false, message: "Unable to update the account." };
    }
}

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
