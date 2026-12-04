// This import provides the hymn shape used inside a complete meeting.
// ExistingHymn differs from meeting-specific hymn ID fields because it includes
// the hymn ID and title instead of only the database reference.
// Example use of this type is in the NewSacramentMeeting interface, which uses ExistingHymn for its hymn properties.
import type { ExistingHymn } from "@/types/hymns-types";

// This union restricts meeting_type to values supported by the application.
// It differs from a free-form string by preventing unsupported meeting categories
// from being assigned at compile time.
// Example use of this type is in the NewSacramentMeeting interface, which uses MeetingType for its meeting_type property.
export type MeetingType = "testimony" | "regular" | "stake" | "general";

// This interface defines one speaker or talk entry for a meeting.
// It stores the person's name and talk topic instead of a form string or database
// relationship, and it differs from WardBusinessItem because it has different fields.
// Example use of this interface is when a meeting includes a speaker or talk entry.
export interface SpeakerItem {
    name: string;
    topic: string;
}

// This interface defines one ward business entry for a meeting.
// It is needed to keep structured descriptions in ward_business instead of
// accepting arbitrary strings, and it differs from SpeakerItem because it has no name or topic.
// Example use of this interface is when a meeting includes a ward business entry.
export interface WardBusinessItem {
    description: string;
}

// This interface defines a complete sacrament meeting before or after processing.
// It uses nested hymn, speaker, and ward business objects so API and UI data remain
// structured, unlike ExistingSacramentMeeting, which stores hymn relationships as IDs.
// Example use of this interface is when a new sacrament meeting is created or updated through the API.
export interface NewSacramentMeeting {
    id: number;
    date: string; // ISO date string: 'YYYY-MM-DD'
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
// It reuses NewSacramentMeeting fields but replaces nested hymn objects with numeric
// hymn IDs, making it different from NewSacramentMeeting and suitable for database writes.
// Example use of this interface is when a sacrament meeting is stored in the database with hymn IDs.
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

// This interface defines the raw string values collected from a meeting form submission.
// It is needed because HTML form controls and form state use strings, so it differs
// from NewSacramentMeeting and ExistingSacramentMeeting, whose fields use typed values.
// Example use of this interface is when a meeting form is submitted, before the string values are converted to typed values.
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

// This interface represents the form submission status and validation feedback.
// It differs from NewMeetingFormSubmission because it stores a general message and
// optional field-specific error lists instead of the values being submitted.
// Example use of this interface is when a meeting form displays validation errors for its fields.
export interface MeetingFormErrors {
    message: string;
    errors: Partial<Record<keyof NewMeetingFormSubmission, string[]>>;
}
