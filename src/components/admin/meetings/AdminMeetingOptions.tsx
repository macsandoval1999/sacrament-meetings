"use client";

import { useRef, useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import type { ExistingHymn } from "@/lib/interfaces/hymns";
import type { NewSacramentMeeting } from "@/lib/interfaces/meetings";
import AdminDeleteDialog from "../AdminDeleteDialog";
import {
    deleteAdminMeeting,
    updateAdminMeeting,
} from "@/lib/actions/meetings-actions";

export default function AdminMeetingOptions({
    meeting,
    hymns,
    canEdit,
}: {
    meeting: NewSacramentMeeting;
    hymns: ExistingHymn[];
    canEdit: boolean;
}) {
    const router = useRouter();
    const viewRef = useRef<HTMLDialogElement>(null);
    const editRef = useRef<HTMLDialogElement>(null);
    const [message, setMessage] = useState("");

    function open(dialog: HTMLDialogElement | null) {
        if (dialog) dialog.showModal();
    }
    function close(dialog: HTMLDialogElement | null) {
        if (dialog) dialog.close();
    }

    async function update(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const result = await updateAdminMeeting(String(meeting.id), form);
        if (!result.success) {
            setMessage(result.message);
            return;
        }
        close(editRef.current);
        router.refresh();
    }

    const hymnOptions = hymns.map((hymn) => (
        <option key={hymn.id} value={hymn.id}>
            {hymn.id} - {hymn.title}
        </option>
    ));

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
                    onClick={() => open(editRef.current)}
                    className="font-semibold text-accent underline underline-offset-4 hover:text-accent-dark"
                >
                    Edit
                </button>
            )}
            {canEdit && (
                <AdminDeleteDialog
                    title="Delete meeting?"
                    description={`Delete the meeting on ${meeting.date}? This cannot be undone.`}
                    action={deleteAdminMeeting}
                    itemId={String(meeting.id)}
                    confirmLabel="Delete meeting"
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
                className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-xl border border-border bg-surface p-6 text-foreground shadow-xl backdrop:bg-black/75"
            >
                <h2 className="text-2xl font-semibold">View meeting</h2>
                <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                    <div>
                        <dt className="text-sm text-muted">Date</dt>
                        <dd>{meeting.date}</dd>
                    </div>
                    <div>
                        <dt className="text-sm text-muted">Type</dt>
                        <dd>{meeting.meeting_type}</dd>
                    </div>
                    <div>
                        <dt className="text-sm text-muted">Presiding</dt>
                        <dd>{meeting.presiding}</dd>
                    </div>
                    <div>
                        <dt className="text-sm text-muted">Conducting</dt>
                        <dd>{meeting.conducting}</dd>
                    </div>
                    <div>
                        <dt className="text-sm text-muted">Opening hymn</dt>
                        <dd>{meeting.opening_hymn.title}</dd>
                    </div>
                    <div>
                        <dt className="text-sm text-muted">Sacrament hymn</dt>
                        <dd>{meeting.sacrament_hymn.title}</dd>
                    </div>
                    <div>
                        <dt className="text-sm text-muted">Closing hymn</dt>
                        <dd>{meeting.closing_hymn.title}</dd>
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
                    className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto rounded-xl border border-border bg-surface p-6 text-foreground shadow-xl backdrop:bg-black/75"
                >
                    <h2 className="text-2xl font-semibold">Edit meeting</h2>
                    <form
                        onSubmit={update}
                        className="mt-5 grid gap-4 sm:grid-cols-2"
                    >
                        <label className="text-sm font-semibold">
                            Date
                            <input
                                name="date"
                                type="date"
                                defaultValue={meeting.date}
                                required
                                className="mt-1 min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2"
                            />
                        </label>
                        <label className="text-sm font-semibold">
                            Meeting type
                            <select
                                name="meeting_type"
                                defaultValue={meeting.meeting_type}
                                className="mt-1 min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2"
                            >
                                <option value="testimony">Testimony</option>
                                <option value="regular">Regular</option>
                                <option value="stake">Stake</option>
                                <option value="general">General</option>
                            </select>
                        </label>
                        <label className="text-sm font-semibold">
                            Presiding
                            <input
                                name="presiding"
                                defaultValue={meeting.presiding}
                                required
                                className="mt-1 min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2"
                            />
                        </label>
                        <label className="text-sm font-semibold">
                            Conducting
                            <input
                                name="conducting"
                                defaultValue={meeting.conducting}
                                required
                                className="mt-1 min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2"
                            />
                        </label>
                        <label className="text-sm font-semibold">
                            Opening hymn
                            <select
                                name="opening_hymn_id"
                                defaultValue={meeting.opening_hymn.id}
                                className="mt-1 min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2"
                            >
                                {hymnOptions}
                            </select>
                        </label>
                        <label className="text-sm font-semibold">
                            Opening prayer
                            <input
                                name="opening_prayer"
                                defaultValue={meeting.opening_prayer}
                                required
                                className="mt-1 min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2"
                            />
                        </label>
                        <label className="text-sm font-semibold">
                            Sacrament hymn
                            <select
                                name="sacrament_hymn_id"
                                defaultValue={meeting.sacrament_hymn.id}
                                className="mt-1 min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2"
                            >
                                {hymnOptions}
                            </select>
                        </label>
                        <label className="text-sm font-semibold">
                            Intermediate hymn
                            <select
                                name="intermediate_hymn_id"
                                defaultValue={
                                    meeting.intermediate_hymn?.id ?? ""
                                }
                                className="mt-1 min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2"
                            >
                                <option value="">None</option>
                                {hymnOptions}
                            </select>
                        </label>
                        <label className="text-sm font-semibold">
                            Closing hymn
                            <select
                                name="closing_hymn_id"
                                defaultValue={meeting.closing_hymn.id}
                                className="mt-1 min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2"
                            >
                                {hymnOptions}
                            </select>
                        </label>
                        <label className="text-sm font-semibold">
                            Closing prayer
                            <input
                                name="closing_prayer"
                                defaultValue={meeting.closing_prayer}
                                required
                                className="mt-1 min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2"
                            />
                        </label>
                        <label className="flex items-center gap-3 text-sm font-semibold sm:col-span-2">
                            <input
                                name="stake_business"
                                type="checkbox"
                                defaultChecked={meeting.stake_business}
                            />{" "}
                            Stake business
                        </label>
                        <label className="text-sm font-semibold sm:col-span-2">
                            Announcements
                            <textarea
                                name="announcements"
                                defaultValue={(
                                    meeting.announcements ?? []
                                ).join("\n")}
                                rows={3}
                                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
                            />
                        </label>
                        <label className="text-sm font-semibold sm:col-span-2">
                            Ward business
                            <textarea
                                name="ward_business"
                                defaultValue={meeting.ward_business
                                    .map((item) => item.description)
                                    .join("\n")}
                                rows={3}
                                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
                            />
                        </label>
                        <label className="text-sm font-semibold sm:col-span-2">
                            Musical numbers (hymn IDs, comma or line separated)
                            <textarea
                                name="musical_number_ids"
                                defaultValue={(meeting.musical_numbers ?? [])
                                    .map((hymn) => hymn.id)
                                    .join("\n")}
                                rows={2}
                                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
                            />
                        </label>
                        <label className="text-sm font-semibold sm:col-span-2">
                            Speakers (Name | Topic, one per line)
                            <textarea
                                name="speakers"
                                defaultValue={meeting.speakers
                                    .map((speaker) =>
                                        speaker.topic
                                            ? `${speaker.name} | ${speaker.topic}`
                                            : speaker.name
                                    )
                                    .join("\n")}
                                rows={4}
                                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
                            />
                        </label>
                        {message && (
                            <p
                                role="alert"
                                className="text-sm text-red-700 sm:col-span-2"
                            >
                                {message}
                            </p>
                        )}
                        <div className="flex gap-3 sm:col-span-2">
                            <button
                                type="button"
                                onClick={() => close(editRef.current)}
                                className="rounded-lg border border-border px-4 py-3 font-semibold hover:border-accent"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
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
