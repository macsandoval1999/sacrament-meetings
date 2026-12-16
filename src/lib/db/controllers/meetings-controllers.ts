/* NOTE:
    These controllers validate HTTP requests, call the meeting models, and
    return JSON responses. Route Handlers delegate to the matching controller.
*/

import {
    getApiResponse,
    getErrorResponse,
    readJsonBody,
} from "@/lib/db/utils/helpers";
import { isDuplicateError } from "@/lib/db/utils/validate";
import { managerAccessError } from "@/lib/auth/access";
import {
    createMeeting as createMeetingInDatabase,
    deleteMeeting as deleteMeetingFromDatabase,
    getMeetingByDate,
    getMeetingById,
    getMeetingsCount,
    getPaginatedMeetings,
    ITEMS_PER_PAGE,
    updateMeeting as updateMeetingInDatabase,
} from "@/lib/db/models/meetings-models";
import { MeetingPayloadSchema } from "@/lib/db/models/schemas/meetings-schemas";
import {
    isValidISODate,
    parseMeetingId,
    validateMeetingHymns,
} from "@/lib/db/utils/meetings-validation";
import { getPaginationMetadata, getPaginationParams } from "@/lib/db/utils/pagination";

export async function getMeetings(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const date = searchParams.get("date");

        if (date !== null && !isValidISODate(date)) {
            return getErrorResponse(
                "INVALID_DATE",
                "Provide a valid date in YYYY-MM-DD format.",
                400
            );
        }

        if (date !== null) {
            const meeting = await getMeetingByDate(date);
            if (!meeting) {
                return getErrorResponse(
                    "NOT_FOUND",
                    "Meeting not found for the provided date.",
                    404
                );
            }
            return getApiResponse(
                200,
                "Meeting retrieved successfully.",
                meeting
            );
        }

        const pagination = getPaginationParams(searchParams, ITEMS_PER_PAGE);
        if (pagination.response) {
            return pagination.response;
        }
        const { page, limit } = pagination;

        const query = searchParams.get("query") ?? "";
        let totalMeetingsPromise: Promise<number | null> =
            Promise.resolve(null);
        if (query) {
            totalMeetingsPromise = getMeetingsCount();
        }
        const [meetings, totalItems, totalMeetings] = await Promise.all([
            getPaginatedMeetings(query, page, limit),
            getMeetingsCount(query),
            totalMeetingsPromise,
        ]);
        let message = "No meetings found for the requested page and search.";
        if (meetings.length > 0) {
            message = "Meetings retrieved successfully.";
        }
        let queryFilter: { query?: string } = {};
        if (query) {
            queryFilter = { query };
        }
        let totalMeetingCount = totalItems;
        if (totalMeetings !== null) {
            totalMeetingCount = totalMeetings;
        }

        return getApiResponse(200, message, {
            meetings,
            query: queryFilter,
            sort: { field: "date", order: "desc" },
            pagination: {
                ...getPaginationMetadata(page, limit, totalItems, meetings.length),
                totalMeetings: totalMeetingCount,
            },
        });
    } catch (error) {
        console.error("Failed to retrieve meetings:", error);
        return getErrorResponse(
            "INTERNAL_SERVER_ERROR",
            "Something went wrong. Please try again later.",
            500
        );
    }
}

export async function getMeeting(
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const id = parseMeetingId((await params).id);
        if (id === null) {
            return getErrorResponse(
                "INVALID_MEETING_ID",
                "The meeting ID is invalid.",
                400
            );
        }

        const meeting = await getMeetingById(id);
        if (!meeting) {
            return getErrorResponse(
                "MEETING_NOT_FOUND",
                "No meeting was found with that ID.",
                404
            );
        }
        return getApiResponse(200, "Meeting retrieved successfully.", meeting);
    } catch (error) {
        console.error("Failed to retrieve meeting:", error);
        return getErrorResponse(
            "INTERNAL_SERVER_ERROR",
            "Something went wrong. Please try again later.",
            500
        );
    }
}

export async function createMeeting(request: Request) {
    try {
        const accessError = await managerAccessError();
        if (accessError) return accessError;
        const body = await readJsonBody(request);
        if ("response" in body) {
            return body.response;
        }

        const parsed = MeetingPayloadSchema.safeParse(body.data);
        if (!parsed.success) {
            return getErrorResponse(
                "INVALID_MEETING",
                "The meeting data is invalid.",
                400,
                parsed.error.issues.map((issue) => ({
                    field: issue.path.join("."),
                    message: issue.message,
                }))
            );
        }
        const hymnErrors = await validateMeetingHymns(parsed.data);
        if (Object.keys(hymnErrors).length > 0) {
            return getErrorResponse(
                "INVALID_MEETING",
                "The meeting data is invalid.",
                400,
                Object.entries(hymnErrors).flatMap(([field, messages]) =>
                    messages.map((message) => ({ field, message }))
                )
            );
        }
        if (await getMeetingByDate(parsed.data.date)) {
            return getErrorResponse(
                "MEETING_DATE_EXISTS",
                "A meeting already exists for this date.",
                409,
                [
                    {
                        field: "date",
                        message:
                            "Choose a date that does not already have an agenda.",
                    },
                ]
            );
        }

        const meeting = await createMeetingInDatabase(parsed.data);
        return getApiResponse(201, "Meeting created successfully.", meeting);
    } catch (error) {
        if (isDuplicateError(error, "meetings_date_key")) {
            return getErrorResponse(
                "MEETING_DATE_EXISTS",
                "A meeting already exists for this date.",
                409,
                [
                    {
                        field: "date",
                        message:
                            "Choose a date that does not already have an agenda.",
                    },
                ]
            );
        }
        console.error("Failed to create meeting:", error);
        return getErrorResponse(
            "INTERNAL_SERVER_ERROR",
            "The meeting could not be created.",
            500
        );
    }
}

export async function updateMeeting(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const accessError = await managerAccessError();
        if (accessError) return accessError;
        const id = parseMeetingId((await params).id);
        if (id === null) {
            return getErrorResponse(
                "INVALID_MEETING_ID",
                "The meeting ID is invalid.",
                400
            );
        }

        const body = await readJsonBody(request);
        if ("response" in body) {
            return body.response;
        }

        const parsed = MeetingPayloadSchema.safeParse(body.data);
        if (!parsed.success) {
            return getErrorResponse(
                "INVALID_MEETING",
                "The meeting data is invalid.",
                400,
                parsed.error.issues.map((issue) => ({
                    field: issue.path.join("."),
                    message: issue.message,
                }))
            );
        }
        const hymnErrors = await validateMeetingHymns(parsed.data);
        if (Object.keys(hymnErrors).length > 0) {
            return getErrorResponse(
                "INVALID_MEETING",
                "The meeting data is invalid.",
                400,
                Object.entries(hymnErrors).flatMap(([field, messages]) =>
                    messages.map((message) => ({ field, message }))
                )
            );
        }
        const existingMeeting = await getMeetingByDate(parsed.data.date);
        if (existingMeeting && existingMeeting.id !== id) {
            const meeting = await getMeetingById(id);
            if (!meeting) {
                return getErrorResponse(
                    "MEETING_NOT_FOUND",
                    "No meeting was found with that ID.",
                    404
                );
            }
            return getErrorResponse(
                "MEETING_DATE_EXISTS",
                "A meeting already exists for this date.",
                409,
                [
                    {
                        field: "date",
                        message:
                            "Choose a date that does not already have an agenda.",
                    },
                ]
            );
        }

        const meeting = await updateMeetingInDatabase(id, parsed.data);
        if (!meeting) {
            return getErrorResponse(
                "MEETING_NOT_FOUND",
                "No meeting was found with that ID.",
                404
            );
        }
        return getApiResponse(200, "Meeting updated successfully.", meeting);
    } catch (error) {
        if (isDuplicateError(error, "meetings_date_key")) {
            return getErrorResponse(
                "MEETING_DATE_EXISTS",
                "A meeting already exists for this date.",
                409,
                [
                    {
                        field: "date",
                        message:
                            "Choose a date that does not already have an agenda.",
                    },
                ]
            );
        }
        console.error("Failed to update meeting:", error);
        return getErrorResponse(
            "INTERNAL_SERVER_ERROR",
            "The meeting could not be updated.",
            500
        );
    }
}

export async function deleteMeeting(
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const accessError = await managerAccessError();
        if (accessError) return accessError;
        const id = parseMeetingId((await params).id);
        if (id === null) {
            return getErrorResponse(
                "INVALID_MEETING_ID",
                "The meeting ID is invalid.",
                400
            );
        }

        const meeting = await deleteMeetingFromDatabase(id);
        if (!meeting) {
            return getErrorResponse(
                "MEETING_NOT_FOUND",
                "No meeting was found with that ID.",
                404
            );
        }
        return getApiResponse(200, "Meeting deleted successfully.", meeting);
    } catch (error) {
        console.error("Failed to delete meeting:", error);
        return getErrorResponse(
            "INTERNAL_SERVER_ERROR",
            "The meeting could not be deleted.",
            500
        );
    }
}
