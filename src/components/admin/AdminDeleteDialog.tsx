"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminDeleteDialog({
    title,
    description,
    action,
    itemId,
    confirmLabel,
}: {
    title: string;
    description: string;
    action: (id: string) => Promise<{ success: boolean; message: string }>;
    itemId: string;
    confirmLabel: string;
}) {
    const router = useRouter();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const cancelRef = useRef<HTMLButtonElement>(null);
    const [message, setMessage] = useState("");
    const titleId = useId();
    const descriptionId = useId();

    function open() {
        setMessage("");
        if (dialogRef.current) dialogRef.current.showModal();
        if (cancelRef.current) cancelRef.current.focus();
    }

    function close() {
        if (dialogRef.current) dialogRef.current.close();
    }

    async function remove() {
        const result = await action(itemId);
        if (!result.success) {
            setMessage(result.message);
            return;
        }
        close();
        router.refresh();
    }

    return (
        <>
            <button
                type="button"
                onClick={open}
                className="font-semibold text-red-700 underline underline-offset-4 hover:text-red-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
                Delete
            </button>
            <dialog
                ref={dialogRef}
                aria-labelledby={titleId}
                aria-describedby={descriptionId}
                onKeyDown={(event) => {
                    if (event.key === "Escape") {
                        event.preventDefault();
                        event.stopPropagation();
                        close();
                    }
                }}
                onClick={(event) => {
                    if (event.target !== event.currentTarget) return;
                    close();
                }}
                className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-border bg-surface p-6 text-foreground shadow-xl backdrop:bg-black/75"
            >
                <h2 id={titleId} className="text-2xl font-semibold">
                    {title}
                </h2>
                <p id={descriptionId} className="mt-4 text-muted">
                    {description}
                </p>
                {message && (
                    <p role="alert" className="mt-3 text-sm text-red-700">
                        {message}
                    </p>
                )}
                <div className="mt-6 flex gap-3">
                    <button
                        ref={cancelRef}
                        type="button"
                        onClick={close}
                        className="rounded-lg border border-border px-4 py-3 font-semibold hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={remove}
                        className="rounded-lg bg-action px-4 py-3 font-semibold hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                        {confirmLabel}
                    </button>
                </div>
            </dialog>
        </>
    );
}
