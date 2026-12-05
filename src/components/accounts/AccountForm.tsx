"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import type { AccountFormProps } from "@/lib/interfaces/accounts";

const inputClass =
    "mt-1 min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const buttonClass =
    "min-h-11 rounded-lg bg-action px-4 py-2 font-semibold text-foreground hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export default function AccountForm({ mode, account }: AccountFormProps) {
    const router = useRouter();
    const [message, setMessage] = useState("");
    const [pending, setPending] = useState(false);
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

    async function submit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        const formData = new FormData(form);
        const input: Record<string, string> = {
            displayName: String(formData.get("displayName") || ""),
            username: String(formData.get("username") || ""),
            email: String(formData.get("email") || ""),
        };
        const password = String(formData.get("password") || "");
        if (password || mode === "register") input.password = password;
        let url = "/api/auth/register";
        let method = "POST";
        if (mode === "profile") {
            url = "/api/me/account";
            method = "PUT";
        }
        if (mode === "admin" && account) {
            url = `/api/accounts/${account.id}`;
            method = "PUT";
            input.role = String(formData.get("role") || "");
        }
        setPending(true);
        setMessage("");
        try {
            const response = await fetch(url, {
                method,
                headers: { "content-type": "application/json" },
                body: JSON.stringify(input),
            });
            const result = await response.json();
            if (!response.ok) {
                setMessage(result.message || "Unable to save the account.");
                return;
            }
            if (mode === "register") {
                router.push("/login");
                return;
            }
            const passwordInput = form.elements.namedItem("password");
            if (passwordInput instanceof HTMLInputElement)
                passwordInput.value = "";
            setMessage("Account updated.");
            router.refresh();
        } catch (error) {
            console.error("Could not save account:", error);
            setMessage("Unable to save the account. Please try again.");
        } finally {
            setPending(false);
        }
    }

    async function remove() {
        if (
            !account ||
            !window.confirm(`Delete ${account.displayName}'s account?`)
        )
            return;
        setPending(true);
        setMessage("");
        try {
            const response = await fetch(`/api/accounts/${account.id}`, {
                method: "DELETE",
            });
            const result = await response.json();
            if (!response.ok) {
                setMessage(result.message || "Unable to delete the account.");
                return;
            }
            router.refresh();
        } catch (error) {
            console.error("Could not delete account:", error);
            setMessage("Unable to delete the account. Please try again.");
        } finally {
            setPending(false);
        }
    }

    return (
        <form
            onSubmit={submit}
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
            <div className="flex flex-wrap gap-3">
                <button
                    type="submit"
                    disabled={pending}
                    className={buttonClass}
                >
                    {buttonLabel}
                </button>
                {mode === "admin" && (
                    <button
                        type="button"
                        disabled={pending}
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
