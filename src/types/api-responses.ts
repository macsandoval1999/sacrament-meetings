
import type { NewSacramentMeeting } from "@/types/meetings-types";

// This interface identifies one validation problem at a specific API field.
// It differs from ApiResponseError because it describes a field and message pair
// instead of a top-level error code and general message.
// Example use of this interface is when a validation error identifies a specific form field.
export interface ApiFieldError {
    field: string;
    message: string;
}

// This interface describes one top-level API error returned to a caller.
// It differs from ApiFieldError because it represents the error category and
// optional grouped field validation details instead of a single field problem.
// Example use of this interface is when an API response includes a code and message
// Example use of this interface is when an API response includes a code and message
// along with optional fieldErrors for validation problems.
export interface ApiResponseError {
    code: string;
    message: string;
    fieldErrors?: ApiFieldError[];
}

// This generic interface defines the common shape shared by every API response.
// It differs from endpoint-specific response types because TData allows callers
// to replace data with the shape returned by an individual endpoint.
// Example use of this interface is when an API response returns data for a specific endpoint.
export interface ApiResponse<TData> {
    statusCode: number;
    message: string;
    data: TData | null;
    errors: ApiResponseError[] | null;
}

// This interface defines the data returned for a paginated meetings request.
// It differs from MeetingResponse because it contains a meeting list plus search,
// sorting, and pagination metadata rather than one meeting.
// Example use of this interface is when a meetings request returns a list with pagination metadata.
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
// It differs from ApiResponseError because it wraps the error in the common API response shape.
// This interface is to be used when an API operation fails, whereas ApiResponseError represents an individual error within the response.
// Example use is when an endpoint rejects a request with an error response.
export interface ApiErrorResponse extends ApiResponse<never> {
    data: null;
}

// This interface defines the successful response for a paginated meetings request.
// It differs from PaginatedMeetingsData because it wraps the meeting list and pagination metadata in the common API response shape.
// This interface is to be used when an API operation returns a page of meetings, whereas PaginatedMeetingsData represents the meeting list and pagination metadata without the common API response wrapper.
// Example use is when the meetings page loads one page of meeting results.
export interface PaginatedMeetingsResponse
    extends ApiResponse<PaginatedMeetingsData> {
    data: PaginatedMeetingsData | null;
}

// This interface defines the successful response for a meeting lookup by date.
// This interface is to be used when an API operation looks up a meeting by date, whereas NewSacramentMeeting represents the meeting data without the common API response wrapper.
// It differs from MeetingResponse because the interface name communicates that the meeting was selected by date, even though both currently wrap the same NewSacramentMeeting data shape.
// It is needed to keep route-specific response intent explicit and help callers understand that the client should process a date-based lookup.
// Example use is when the current-meeting page finds a meeting for an upcoming Sunday.
export interface MeetingByDateResponse
    extends ApiResponse<NewSacramentMeeting> {
    data: NewSacramentMeeting | null;
}

// This interface defines the successful response for a single-meeting operation.
// It differs from ApiResponse because it requires data to be a NewSacramentMeeting or null.
// This interface is to be used when an API operation returns one meeting, whereas NewSacramentMeeting represents the meeting data without the common API response wrapper.
// It differs from MeetingByDateResponse because it represents a general single-meeting endpoint instead of a lookup performed with a date.
// It is needed to give ID, creation, update, and deletion retrieval responses a specific, reusable type that documents the successful data shape.
// Example use is when an endpoint retrieves or updates one meeting.
export interface MeetingResponse
    extends ApiResponse<NewSacramentMeeting> {
    data: NewSacramentMeeting | null;
}