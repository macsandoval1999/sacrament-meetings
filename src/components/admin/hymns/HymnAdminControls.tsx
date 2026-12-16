"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import type { HymnAdminItemProps } from "@/lib/db/interfaces/hymns";
import AdminDeleteDialog from "../AdminDeleteDialog";
import { deleteAdminHymn, updateAdminHymn } from "@/lib/actions/hymns-actions";
import { useMutationForm } from "@/components/behaviors/useMutationForm";

export default function HymnAdminControls({
    hymn,
    canEdit,
}: HymnAdminItemProps) {
    const router = useRouter();
    const viewRef = useRef<HTMLDialogElement>(null);
    const editRef = useRef<HTMLDialogElement>(null);
    const { formAction, pending, message, onReset, clearMessage } = useMutationForm(
        (formData) => updateAdminHymn(String(hymn.id), formData),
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
                    title="Delete hymn?"
                    description={`Delete ${hymn.title}? This cannot be undone.`}
                    action={deleteAdminHymn}
                    itemId={String(hymn.id)}
                    confirmLabel="Delete hymn"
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
                className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-border bg-surface p-6 text-foreground shadow-xl backdrop:bg-black/75"
            >
                <h2 className="text-2xl font-semibold">View hymn</h2>
                <dl className="mt-5 grid gap-3">
                    <div>
                        <dt className="text-sm text-muted">Number</dt>
                        <dd className="font-semibold">{hymn.id}</dd>
                    </div>
                    <div>
                        <dt className="text-sm text-muted">Title</dt>
                        <dd>{hymn.title}</dd>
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
                    className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-border bg-surface p-6 text-foreground shadow-xl backdrop:bg-black/75"
                >
                    <h2 className="text-2xl font-semibold">Edit hymn</h2>
                    <form action={formAction} onReset={onReset} className="mt-5 space-y-4">
                        <label className="block text-sm font-semibold">
                            Number
                            <input
                                value={hymn.id}
                                readOnly
                                className="mt-1 min-h-11 w-full rounded-lg border border-border bg-border px-3 py-2"
                            />
                        </label>
                        <label className="block text-sm font-semibold">
                            Title
                            <input
                                name="title"
                                defaultValue={hymn.title}
                                required
                                maxLength={255}
                                className="mt-1 min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2"
                            />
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
