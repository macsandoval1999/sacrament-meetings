"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { AccountFormProps } from "@/lib/db/interfaces/accounts";
import {
    deleteAdminAccount,
    registerAccount,
    updateAdminAccount,
    updateOwnAccount,
} from "@/lib/actions/accounts-actions";
import { useMutationForm } from "@/components/behaviors/useMutationForm";

const inputClass =
    "mt-1 min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const buttonClass =
    "min-h-11 rounded-lg bg-action px-4 py-2 font-semibold text-foreground hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export default function AccountForm({ mode, account }: AccountFormProps) {
    const router = useRouter();
    const [deleteMessage, setDeleteMessage] = useState("");
    const [deleting, setDeleting] = useState(false);
    const { formAction, pending, message, onReset, clearMessage } =
        useMutationForm(
            async (formData) => {
                if (mode === "register") return registerAccount(formData);
                if (mode === "profile") return updateOwnAccount(formData);
                if (!account) {
                    return { success: false, message: "Account not found." };
                }
                return updateAdminAccount(String(account.id), formData);
            },
            () => {
                if (mode === "register") {
                    router.push("/login");
                    return;
                }
                router.refresh();
            }
        );
    let prefix = "register";
    let displayName = "";
    let username = "";
    let email = "";
    let role = "member";
    let buttonLabel = "Create account";
    if (account) {
        prefix = `account-${account.id}`;
        displayName = account.displayName;
        username = account.username;
        email = account.email;
        role = account.role;
        buttonLabel = "Save changes";
    }

    async function remove() {
        if (
            !account ||
            !window.confirm(`Delete ${account.displayName}'s account?`)
        )
            return;
        setDeleting(true);
        setDeleteMessage("");
        clearMessage();
        try {
            const result = await deleteAdminAccount(String(account.id));
            if (!result.success) {
                setDeleteMessage(result.message);
                return;
            }
            router.refresh();
        } catch (error) {
            console.error("Could not delete account:", error);
            setDeleteMessage("Unable to delete the account. Please try again.");
        } finally {
            setDeleting(false);
        }
    }

    return (
        <form
            action={formAction}
            onReset={onReset}
            className="space-y-4 rounded-xl border border-border bg-surface p-6 shadow-sm"
        >
            <div>
                <label
                    htmlFor={`${prefix}-name`}
                    className="text-sm font-semibold"
                >
                    Name
                </label>
                <input
                    id={`${prefix}-name`}
                    name="displayName"
                    defaultValue={displayName}
                    maxLength={100}
                    required
                    className={inputClass}
                />
            </div>
            <div>
                <label
                    htmlFor={`${prefix}-username`}
                    className="text-sm font-semibold"
                >
                    Username
                </label>
                <input
                    id={`${prefix}-username`}
                    name="username"
                    defaultValue={username}
                    minLength={3}
                    maxLength={50}
                    pattern="[A-Za-z0-9_]+"
                    required
                    className={inputClass}
                />
            </div>
            <div>
                <label
                    htmlFor={`${prefix}-email`}
                    className="text-sm font-semibold"
                >
                    Email
                </label>
                <input
                    id={`${prefix}-email`}
                    name="email"
                    type="email"
                    defaultValue={email}
                    maxLength={254}
                    required
                    className={inputClass}
                />
            </div>
            <div>
                <label
                    htmlFor={`${prefix}-password`}
                    className="text-sm font-semibold"
                >
                    Password
                </label>
                <input
                    id={`${prefix}-password`}
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    required={mode === "register"}
                    className={inputClass}
                />
                {mode !== "register" && (
                    <p className="mt-1 text-sm text-muted">
                        Leave blank to keep the current password.
                    </p>
                )}
            </div>
            {mode === "admin" && (
                <div>
                    <label
                        htmlFor={`${prefix}-role`}
                        className="text-sm font-semibold"
                    >
                        Role
                    </label>
                    <select
                        id={`${prefix}-role`}
                        name="role"
                        defaultValue={role}
                        className={inputClass}
                    >
                        <option value="member">Member</option>
                        <option value="bishopric">Bishopric</option>
                        <option value="admin">Admin</option>
                    </select>
                </div>
            )}
            {message && (
                <p role="status" className="text-sm">
                    {message}
                </p>
            )}
            {deleteMessage && (
                <p role="status" className="text-sm">
                    {deleteMessage}
                </p>
            )}
            <div className="flex flex-wrap gap-3">
                <button
                    type="submit"
                    disabled={pending || deleting}
                    className={buttonClass}
                >
                    {buttonLabel}
                </button>
                {mode === "admin" && (
                    <button
                        type="button"
                        disabled={pending || deleting}
                        onClick={remove}
                        className="min-h-11 rounded-lg border border-red-700 px-4 py-2 font-semibold text-red-700"
                    >
                        Delete account
                    </button>
                )}
            </div>
        </form>
    );
}
