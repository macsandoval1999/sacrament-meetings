"use server";

/* NOTE:
    These Server Actions validate meeting form submissions, write meeting data
    through the database models, and refresh the meetings route after changes.
    Validation errors return to the forms; unexpected database failures reach
    the meetings error boundary.
*/

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
    createMeeting as createMeetingInDatabase,
    deleteMeeting as deleteMeetingFromDatabase,
    updateMeeting as updateMeetingInDatabase,
} from "@/lib/db/models/meetings-models";
import {
    formatMeetingFormErrors,
    readMeetingForm,
} from "@/lib/db/models/schemas/meetings-schemas";
import {
    parseMeetingId,
    validateMeetingHymns,
} from "@/lib/db/utils/meetings-validation";
import { isDuplicateError } from "@/lib/db/utils/validate";
import { requireMeetingManager } from "@/lib/auth/access";
import type {
    MeetingFormErrors,
    NewSacramentMeeting,
} from "@/lib/db/interfaces/meetings";

function refreshMeetings() {
    revalidatePath("/meetings", "layout");
}

export async function createMeeting(
    _previousState: MeetingFormErrors,
    formData: FormData
): Promise<MeetingFormErrors> {
    await requireMeetingManager();
    const parsed = readMeetingForm(formData);
    if (!parsed.success) {
        return formatMeetingFormErrors(parsed.error);
    }

    try {
        const errors = await validateMeetingHymns(parsed.data);
        if (Object.keys(errors).length > 0) {
            return {
                message: "Please correct the highlighted fields.",
                errors,
            };
        }
        await createMeetingInDatabase(parsed.data);
    } catch (error) {
        if (isDuplicateError(error, "meetings_date_key")) {
            return {
                message: "A meeting already exists for this date.",
                errors: {
                    date: [
                        "Choose a date that does not already have an agenda.",
                    ],
                },
            };
        }
        console.error("Failed to create meeting:", error);
        throw new Error("Unable to create the meeting. Please try again.");
    }

    refreshMeetings();
    redirect("/meetings");
}

export async function updateMeeting(
    id: string,
    _previousState: MeetingFormErrors,
    formData: FormData
): Promise<MeetingFormErrors> {
    await requireMeetingManager();
    const meetingId = parseMeetingId(id);
    if (meetingId === null) {
        return { message: "The meeting ID is invalid.", errors: {} };
    }

    const parsed = readMeetingForm(formData);
    if (!parsed.success) {
        return formatMeetingFormErrors(parsed.error);
    }

    let updated: NewSacramentMeeting | null;
    try {
        const errors = await validateMeetingHymns(parsed.data);
        if (Object.keys(errors).length > 0) {
            return {
                message: "Please correct the highlighted fields.",
                errors,
            };
        }
        updated = await updateMeetingInDatabase(meetingId, parsed.data);
    } catch (error) {
        if (isDuplicateError(error, "meetings_date_key")) {
            return {
                message: "A meeting already exists for this date.",
                errors: {
                    date: [
                        "Choose a date that does not already have an agenda.",
                    ],
                },
            };
        }
        console.error("Failed to update meeting:", error);
        throw new Error("Unable to update the meeting. Please try again.");
    }
    if (!updated) {
        return { message: "This meeting no longer exists.", errors: {} };
    }

    refreshMeetings();
    redirect("/meetings");
}

export async function deleteMeeting(id: string): Promise<void> {
    await requireMeetingManager();
    const meetingId = parseMeetingId(id);
    if (meetingId === null) {
        throw new Error("The meeting ID is invalid.");
    }

    let deleted: NewSacramentMeeting | null;
    try {
        deleted = await deleteMeetingFromDatabase(meetingId);
    } catch (error) {
        console.error("Failed to delete meeting:", error);
        throw new Error("Unable to delete the meeting. Please try again.");
    }
    if (!deleted) {
        throw new Error("This meeting no longer exists.");
    }

    refreshMeetings();
    redirect("/meetings");
}

export async function updateAdminMeeting(
    id: string,
    formData: FormData
): Promise<{ success: boolean; message: string }> {
    await requireMeetingManager();
    const meetingId = parseMeetingId(id);
    if (meetingId === null) {
        return { success: false, message: "The meeting ID is invalid." };
    }
    const parsed = readMeetingForm(formData);
    if (!parsed.success) {
        return { success: false, message: "The meeting data is invalid." };
    }
    try {
        const errors = await validateMeetingHymns(parsed.data);
        if (Object.keys(errors).length > 0) {
            return {
                success: false,
                message: "One or more selected hymns are invalid.",
            };
        }
        const updated = await updateMeetingInDatabase(meetingId, parsed.data);
        if (!updated) {
            return { success: false, message: "Meeting not found." };
        }
        revalidatePath("/admin", "layout");
        revalidatePath("/meetings", "layout");
        return { success: true, message: "Meeting updated successfully." };
    } catch (error) {
        if (isDuplicateError(error, "meetings_date_key")) {
            return {
                success: false,
                message: "A meeting already exists for this date.",
            };
        }
        console.error("Failed to update meeting:", error);
        return { success: false, message: "Unable to update the meeting." };
    }
}

export async function deleteAdminMeeting(
    id: string
): Promise<{ success: boolean; message: string }> {
    await requireMeetingManager();
    const meetingId = parseMeetingId(id);
    if (meetingId === null) {
        return { success: false, message: "The meeting ID is invalid." };
    }
    try {
        const deleted = await deleteMeetingFromDatabase(meetingId);
        if (!deleted) {
            return { success: false, message: "Meeting not found." };
        }
        revalidatePath("/admin", "layout");
        revalidatePath("/meetings", "layout");
        return { success: true, message: "Meeting deleted successfully." };
    } catch (error) {
        console.error("Failed to delete meeting:", error);
        return { success: false, message: "Unable to delete the meeting." };
    }
}
