import type { ExistingHymn } from "@/lib/db/interfaces/hymns";
import type { MeetingType } from "@/lib/db/types/meetings-types";

// This interface defines one speaker or talk entry in a meeting.
// It differs from WardBusinessItem because it stores a person and topic instead of a description.
// Example use is in NewSacramentMeeting.speakers.
export interface SpeakerItem {
    name: string;
    topic: string;
}

// This interface defines one ward business entry in a meeting.
// It differs from SpeakerItem because it contains a description and no person or topic.
// Example use is in NewSacramentMeeting.ward_business.
export interface WardBusinessItem {
    description: string;
}

// This interface defines a complete sacrament meeting used by API and UI responses.
// It contains nested hymn, speaker, and ward business objects for structured display.
// It differs from ExistingSacramentMeeting because nested objects replace numeric hymn IDs.
// Example use is when a meeting is returned by an API or displayed in MeetingDetails.
export interface NewSacramentMeeting {
    id: number;
    date: string;
    meeting_type: MeetingType;
    presiding: string;
    conducting: string;
    announcements?: string[];
    opening_hymn: ExistingHymn;
    opening_prayer: string;
    ward_business: WardBusinessItem[];
    stake_business: boolean;
    sacrament_hymn: ExistingHymn;
    intermediate_hymn?: ExistingHymn | null;
    musical_numbers?: ExistingHymn[];
    speakers: SpeakerItem[];
    closing_hymn: ExistingHymn;
    closing_prayer: string;
}

// This interface defines the sacrament meeting record shape stored in the database.
// It reuses NewSacramentMeeting fields but replaces nested hymns with numeric hymn IDs.
// It differs from NewSacramentMeeting and is the write/storage shape.
// Example use is when meeting rows are read or validated before database operations.
export interface ExistingSacramentMeeting extends Omit<
    NewSacramentMeeting,
    | "opening_hymn"
    | "sacrament_hymn"
    | "intermediate_hymn"
    | "musical_numbers"
    | "closing_hymn"
> {
    opening_hymn_id: number;
    sacrament_hymn_id: number;
    intermediate_hymn_id: number | null;
    musical_number_ids: number[];
    closing_hymn_id: number;
}

// This interface defines raw string values collected by a meeting form.
// It differs from NewSacramentMeeting and ExistingSacramentMeeting because HTML
// controls provide strings, while validated meeting values use numbers and objects.
// Example use is when MeetingFormSchema validates submitted meeting form data.
export interface NewMeetingFormSubmission {
    date: string;
    meeting_type: string;
    presiding: string;
    conducting: string;
    announcements: string;
    opening_hymn_id: string;
    opening_prayer: string;
    ward_business: string;
    stake_business: boolean;
    sacrament_hymn_id: string;
    intermediate_hymn_id: string;
    musical_number_ids: string;
    speakers: string;
    closing_hymn_id: string;
    closing_prayer: string;
}

// This interface represents meeting form status and field-level validation feedback.
// It differs from NewMeetingFormSubmission because it stores a general message and
// optional field errors instead of submitted values.
// Example use is when a meeting form highlights invalid date or hymn fields.
export interface MeetingFormErrors {
    message: string;
    errors: Partial<Record<keyof NewMeetingFormSubmission, string[]>>;
}

export interface MeetingFormProps {
    action: (
        state: MeetingFormErrors,
        formData: FormData
    ) => Promise<MeetingFormErrors>;
    meeting?: NewSacramentMeeting;
    hymns: ExistingHymn[];
}

export interface MeetingPageProps {
    params: Promise<{ id: string }>;
}

export interface MeetingFormFieldErrorProps {
    field: keyof NewMeetingFormSubmission;
    errors: MeetingFormErrors["errors"];
}

export interface MeetingCardProps {
    meeting: NewSacramentMeeting;
    conducted?: boolean;
    canManage: boolean;
}

export interface MeetingDetailsProps {
    meeting: NewSacramentMeeting;
}

export interface HymnEntryProps {
    hymn: ExistingHymn;
}

export interface DeleteMeetingButtonProps {
    id: number;
    date: string;
}

export interface MeetingsListProps {
    canManage: boolean;
}

export interface MeetingPaginationProps {
    currentPage: number;
    totalPages: number;
}

export interface MeetingPaginationMetadata {
    page: number;
    limit: number;
    totalItems: number;
    startItem: number;
    endItem: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface MeetingsListResult {
    query: string;
    page: number;
    meetings: NewSacramentMeeting[];
    pagination: MeetingPaginationMetadata & { totalMeetings: number };
}

export interface MeetingsListError {
    query: string;
    page: number;
    message: string;
}

export interface AdminMeetingItemProps {
    meeting: NewSacramentMeeting;
    hymns: ExistingHymn[];
    canEdit: boolean;
}
