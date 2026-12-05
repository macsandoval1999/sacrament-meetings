import type { NewSacramentMeeting } from "@/lib/interfaces/meetings";

// This interface identifies one validation problem for a specific API field.
// It differs from ApiResponseError because it has a field name and message pair
// instead of a top-level error code and general response message.
// Example use is when invalid form data lists a field-specific validation issue.
export interface ApiFieldError {
    field: string;
    message: string;
}

// This interface describes one top-level API error returned to a caller.
// It differs from ApiFieldError because it represents an error category and optional
// field errors instead of only one field and message.
// Example use is in ApiErrorResponse.errors.
export interface ApiResponseError {
    code: string;
    message: string;
    fieldErrors?: ApiFieldError[];
}

// This generic interface defines the common envelope shared by API responses.
// It differs from endpoint-specific response interfaces because TData selects
// the response payload while status, message, and errors remain consistent.
// Example use is when a controller returns successful or failed response JSON.
export interface ApiResponse<TData> {
    statusCode: number;
    message: string;
    data: TData | null;
    errors: ApiResponseError[] | null;
}

// This interface defines data returned for a paginated meetings request.
// It differs from PaginatedMeetingsResponse because it contains the payload only,
// without the common status, message, and errors envelope.
// Example use is when the meetings page receives a list and pagination metadata.
export interface PaginatedMeetingsData {
    meetings: NewSacramentMeeting[];
    query: { query?: string };
    sort: { field: "date"; order: "desc" };
    pagination: {
        page: number;
        limit: number;
        totalItems: number;
        startItem: number;
        endItem: number;
        totalPages: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
        totalMeetings: number;
    };
}

// This interface defines an API response for a failed operation.
// It differs from ApiResponseError because it wraps the error in the common envelope.
// Example use is when an endpoint rejects a request and data must be null.
export interface ApiErrorResponse extends ApiResponse<never> {
    data: null;
}

// This interface defines a successful paginated meetings response.
// It differs from PaginatedMeetingsData because it adds the common API envelope.
// Example use is when MeetingsList reads a paginated /api/meetings response.
export interface PaginatedMeetingsResponse
    extends ApiResponse<PaginatedMeetingsData> {
    data: PaginatedMeetingsData | null;
}

// This interface defines a successful meeting lookup by date.
// It differs from MeetingResponse by communicating that the meeting was selected
// by date rather than by ID or after a mutation.
// Example use is when CurrentMeeting loads the upcoming Sunday meeting.
export interface MeetingByDateResponse
    extends ApiResponse<NewSacramentMeeting> {
    data: NewSacramentMeeting | null;
}

// This interface defines a successful single-meeting operation response.
// It differs from MeetingByDateResponse because its endpoint intent is general
// rather than specifically a date lookup.
// Example use is when an endpoint retrieves or updates one meeting.
export interface MeetingResponse extends ApiResponse<NewSacramentMeeting> {
    data: NewSacramentMeeting | null;
}
