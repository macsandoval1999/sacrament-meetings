"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/lib/auth/auth";

export async function authenticate(_state: string | undefined, formData: FormData) {
    try {
        await signIn("credentials", {
            identifier: formData.get("identifier"),
            password: formData.get("password"),
            redirectTo: "/dashboard",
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
