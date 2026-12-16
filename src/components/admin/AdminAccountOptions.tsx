"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import type { AdminAccountOptionsProps } from "@/lib/db/interfaces/accounts";
import AdminDeleteDialog from "./AdminDeleteDialog";
import {
    deleteAdminAccount,
    updateAdminAccount,
} from "@/lib/actions/accounts-actions";
import { useMutationForm } from "@/components/behaviors/useMutationForm";

export default function AdminAccountOptions({
    account,
    canEdit,
}: AdminAccountOptionsProps) {
    const router = useRouter();
    const viewRef = useRef<HTMLDialogElement>(null);
    const editRef = useRef<HTMLDialogElement>(null);
    const { formAction, pending, message, onReset, clearMessage } = useMutationForm(
        (formData) => updateAdminAccount(String(account.id), formData),
        () => {
            close(editRef.current);
            router.refresh();
        }
    );

    function open(dialog: HTMLDialogElement | null) {
        if (dialog) dialog.showModal();
    }
    function close(dialog: HTMLDialogElement | null) {
        if (dialog) dialog.close();
    }

    return (
        <div className="flex flex-wrap gap-3">
            <button
                type="button"
                onClick={() => open(viewRef.current)}
                className="font-semibold text-accent underline underline-offset-4 hover:text-accent-dark"
            >
                View
            </button>
            {canEdit && (
                <button
                    type="button"
                    onClick={() => {
                        clearMessage();
                        open(editRef.current);
                    }}
                    className="font-semibold text-accent underline underline-offset-4 hover:text-accent-dark"
                >
                    Edit
                </button>
            )}
            {canEdit && (
                <AdminDeleteDialog
                    title="Delete account?"
                    description={`Delete ${account.displayName}? This cannot be undone.`}
                    action={deleteAdminAccount}
                    itemId={String(account.id)}
                    confirmLabel="Delete account"
                />
            )}

            <dialog
                ref={viewRef}
                onKeyDown={(event) => {
                    if (event.key === "Escape") {
                        event.preventDefault();
                        close(viewRef.current);
                    }
                }}
                onClick={(event) => {
                    if (event.target !== event.currentTarget) return;
                    close(viewRef.current);
                }}
                className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl border border-border bg-surface p-6 text-foreground shadow-xl backdrop:bg-black/75"
            >
                <h2 className="text-2xl font-semibold">View account</h2>
                <dl className="mt-5 grid gap-3">
                    <div>
                        <dt className="text-sm text-muted">Name</dt>
                        <dd className="font-semibold">{account.displayName}</dd>
                    </div>
                    <div>
                        <dt className="text-sm text-muted">Username</dt>
                        <dd>{account.username}</dd>
                    </div>
                    <div>
                        <dt className="text-sm text-muted">Email</dt>
                        <dd>{account.email}</dd>
                    </div>
                    <div>
                        <dt className="text-sm text-muted">Role</dt>
                        <dd>{account.role}</dd>
                    </div>
                </dl>
                <button
                    type="button"
                    onClick={() => close(viewRef.current)}
                    className="mt-6 rounded-lg border border-border px-4 py-3 font-semibold hover:border-accent"
                >
                    Close
                </button>
            </dialog>

            {canEdit && (
                <dialog
                    ref={editRef}
                    onKeyDown={(event) => {
                        if (event.key === "Escape") {
                            event.preventDefault();
                            close(editRef.current);
                        }
                    }}
                    onClick={(event) => {
                        if (event.target !== event.currentTarget) return;
                        close(editRef.current);
                    }}
                    className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl border border-border bg-surface p-6 text-foreground shadow-xl backdrop:bg-black/75"
                >
                    <h2 className="text-2xl font-semibold">Edit account</h2>
                    <form action={formAction} onReset={onReset} className="mt-5 space-y-4">
                        <label className="block text-sm font-semibold">
                            Name
                            <input
                                name="displayName"
                                defaultValue={account.displayName}
                                required
                                maxLength={100}
                                className="mt-1 min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2"
                            />
                        </label>
                        <label className="block text-sm font-semibold">
                            Username
                            <input
                                name="username"
                                defaultValue={account.username}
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
                                defaultValue={account.email}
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
                                minLength={8}
                                placeholder="Leave blank to keep unchanged"
                                className="mt-1 min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2"
                            />
                        </label>
                        <label className="block text-sm font-semibold">
                            Role
                            <select
                                name="role"
                                defaultValue={account.role}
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
                                onClick={() => close(editRef.current)}
                                className="rounded-lg border border-border px-4 py-3 font-semibold hover:border-accent"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={pending}
                                className="rounded-lg bg-action px-4 py-3 font-semibold hover:bg-action-hover"
                            >
                                Save changes
                            </button>
                        </div>
                    </form>
                </dialog>
            )}
        </div>
    );
}
