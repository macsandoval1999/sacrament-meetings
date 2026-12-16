"use server";

import { revalidatePath } from "next/cache";
import { getCurrentAccount, requireMeetingManager } from "@/lib/auth/access";
import {
    deleteHymnById,
    createHymn,
    getHymnById,
    getHymnByTitle,
    updateHymnById,
} from "@/lib/db/models/hymns-models";
import { HymnSchema } from "@/lib/db/models/schemas/hymns-schemas";
import { isDuplicateError, parseWholeNumber } from "@/lib/db/utils/validate";
import type { AdminHymnActionResult } from "@/lib/db/interfaces/hymns";

export async function createAdminHymn(
    formData: FormData
): Promise<AdminHymnActionResult> {
    const current = await getCurrentAccount();
    if (!current) {
        return { success: false, message: "Authentication is required." };
    }
    if (current.role !== "admin") {
        return { success: false, message: "Admin access is required." };
    }
    const hymnId = parseWholeNumber(String(formData.get("id") ?? ""), 1, 2147483647);
    if (hymnId === null) {
        return { success: false, message: "The hymn number is invalid." };
    }
    const parsed = HymnSchema.safeParse({
        id: hymnId,
        title: formData.get("title"),
    });
    if (!parsed.success) {
        return { success: false, message: "The hymn data is invalid." };
    }
    try {
        const existingId = await getHymnById(hymnId);
        if (existingId) {
            return {
                success: false,
                message: "A hymn already uses that number.",
            };
        }
        const existingTitle = await getHymnByTitle(parsed.data.title);
        if (existingTitle) {
            return {
                success: false,
                message: "A hymn already uses that title.",
            };
        }
        await createHymn(parsed.data);
        revalidatePath("/admin", "layout");
        revalidatePath("/meetings", "layout");
        return { success: true, message: "Hymn created successfully." };
    } catch (error) {
        if (isDuplicateError(error)) {
            return {
                success: false,
                message: "A hymn already uses that number or title.",
            };
        }
        console.error("Failed to create hymn:", error);
        return { success: false, message: "Unable to create the hymn." };
    }
}

export async function updateAdminHymn(
    id: string,
    formData: FormData
): Promise<AdminHymnActionResult> {
    await requireMeetingManager();
    const hymnId = parseWholeNumber(id, 1, 2147483647);
    if (hymnId === null) {
        return { success: false, message: "The hymn ID is invalid." };
    }
    const existing = await getHymnById(hymnId);
    if (!existing) {
        return { success: false, message: "Hymn not found." };
    }
    const parsed = HymnSchema.safeParse({
        id: hymnId,
        title: formData.get("title"),
    });
    if (!parsed.success) {
        return { success: false, message: "The hymn data is invalid." };
    }
    try {
        const matchingTitle = await getHymnByTitle(parsed.data.title);
        if (matchingTitle && matchingTitle.id !== hymnId) {
            return {
                success: false,
                message: "A hymn already uses that title.",
            };
        }
        const updated = await updateHymnById(hymnId, parsed.data);
        if (!updated) {
            return { success: false, message: "Hymn not found." };
        }
        revalidatePath("/admin", "layout");
        revalidatePath("/meetings", "layout");
        return { success: true, message: "Hymn updated successfully." };
    } catch (error) {
        if (isDuplicateError(error)) {
            return {
                success: false,
                message: "A hymn already uses that title.",
            };
        }
        console.error("Failed to update hymn:", error);
        return { success: false, message: "Unable to update the hymn." };
    }
}

export async function deleteAdminHymn(
    id: string
): Promise<AdminHymnActionResult> {
    await requireMeetingManager();
    const hymnId = parseWholeNumber(id, 1, 2147483647);
    if (hymnId === null) {
        return { success: false, message: "The hymn ID is invalid." };
    }
    try {
        const deleted = await deleteHymnById(hymnId);
        if (!deleted) {
            return {
                success: false,
                message: "This hymn is used by a meeting and cannot be deleted.",
            };
        }
        revalidatePath("/admin", "layout");
        revalidatePath("/meetings", "layout");
        return { success: true, message: "Hymn deleted successfully." };
    } catch (error) {
        console.error("Failed to delete hymn:", error);
        return { success: false, message: "Unable to delete the hymn." };
    }
}