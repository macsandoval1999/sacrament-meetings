"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { createAdminAccount } from "@/lib/actions/accounts-actions";
import { useMutationForm } from "@/components/behaviors/useMutationForm";

export default function CreateAccountButton() {
    const router = useRouter();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const { formAction, pending, message, onReset, clearMessage } =
        useMutationForm(createAdminAccount, () => {
            close();
            router.refresh();
        });

    function open() {
        clearMessage();
        dialogRef.current?.showModal();
    }

    function close() {
        dialogRef.current?.close();
    }

    return (
        <>
            <button
                type="button"
                onClick={open}
                className="min-h-11 rounded-lg bg-action px-4 py-3 font-semibold hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
                Create user
            </button>
            <dialog
                ref={dialogRef}
                onKeyDown={(event) => {
                    if (event.key === "Escape") {
                        event.preventDefault();
                        close();
                    }
                }}
                onClick={(event) => {
                    if (event.target !== event.currentTarget) return;
                    close();
                }}
                className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl border border-border bg-surface p-6 text-foreground shadow-xl backdrop:bg-black/75"
            >
                <h2 className="text-2xl font-semibold">Create user</h2>
                <form action={formAction} onReset={onReset} className="mt-5 space-y-4">
                    <label className="block text-sm font-semibold">
                        Name
                        <input
                            name="displayName"
                            required
                            maxLength={100}
                            className="mt-1 min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2"
                        />
                    </label>
                    <label className="block text-sm font-semibold">
                        Username
                        <input
                            name="username"
                            required
                            minLength={3}
                            maxLength={50}
                            pattern="[A-Za-z0-9_]+"
                            className="mt-1 min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2"
                        />
                    </label>
                    <label className="block text-sm font-semibold">
                        Email
                        <input
                            name="email"
                            type="email"
                            required
                            maxLength={254}
                            className="mt-1 min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2"
                        />
                    </label>
                    <label className="block text-sm font-semibold">
                        Password
                        <input
                            name="password"
                            type="password"
                            required
                            minLength={8}
                            autoComplete="new-password"
                            className="mt-1 min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2"
                        />
                    </label>
                    <label className="block text-sm font-semibold">
                        Role
                        <select
                            name="role"
                            defaultValue="member"
                            className="mt-1 min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2"
                        >
                            <option value="member">Member</option>
                            <option value="bishopric">Bishopric</option>
                            <option value="admin">Admin</option>
                        </select>
                    </label>
                    {message && (
                        <p role="alert" className="text-sm text-red-700">
                            {message}
                        </p>
                    )}
                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={close}
                            className="rounded-lg border border-border px-4 py-3 font-semibold hover:border-accent"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={pending}
                            className="rounded-lg bg-action px-4 py-3 font-semibold hover:bg-action-hover"
                        >
                            Create user
                        </button>
                    </div>
                </form>
            </dialog>
        </>
    );
}
