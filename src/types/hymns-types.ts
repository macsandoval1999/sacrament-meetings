// This interface defines a hymn submitted to create or update a hymn.
// It contains the numeric ID and title that become the input for hymn API operations.
// This differs from ExistingHymn because NewHymn is the write shape, even though
// their current fields are the same.
// Example use of this interface is when a hymn is submitted to create or update a hymn.
export interface NewHymn {
    id: number;
    title: string;
}

// This interface defines a hymn record returned from the database or public APIs.
// It represents persisted hymn data instead of the pending data used for a write.
// Keeping this shape separate from NewHymn follows the NewSacramentMeeting
// and ExistingSacramentMeeting convention used in meetings-types.ts.
// Example use of this interface is when a hymn is returned from the database or a public API.
export interface ExistingHymn {
    id: number;
    title: string;
}

// This interface defines string values collected by a hymn form.
// HTML form controls provide string values, so this shape differs from NewHymn,
// which uses a number for id and is intended for validated API or database data.
// Example use of this interface is when a hymn form is submitted, before the id is converted to a number.
export interface NewHymnFormSubmission {
    id: string;
    title: string;
}

// This interface represents the hymn form's overall message and field errors.
// It differs from NewHymnFormSubmission because it stores validation feedback rather
// than submitted values, and maps each optional error list to a form field name.
// Example use of this interface is when a hymn form displays validation errors for the id or title fields.
export interface HymnFormErrors {
    message: string;
    errors: Partial<Record<keyof NewHymnFormSubmission, string[]>>;
}
