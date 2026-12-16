// This interface defines a hymn submitted to create or update a hymn.
// It contains the numeric ID and title required for hymn write operations.
// It differs from ExistingHymn because NewHymn represents pending input rather
// than a record returned from the database or a public API.
// Example use is when the HymnSchema validates a hymn create or update.
export interface NewHymn {
    id: number;
    title: string;
}

// This interface defines a hymn record returned from the database or public APIs.
// It represents persisted hymn data instead of pending hymn form data.
// It differs from NewHymn by representing a returned record, but currently has
// the same fields because database hymn records do not add extra properties.
// Example use is when meetings include opening, sacrament, or closing hymns.
export interface ExistingHymn {
    id: number;
    title: string;
}

export interface HymnAdminItemProps {
    hymn: ExistingHymn;
    canEdit: boolean;
}

// This interface defines raw string values collected by a hymn form.
// HTML form controls provide string values, so the ID differs from NewHymn,
// which uses a validated number for API and database operations.
// Example use is when a hymn form submits an ID and title before validation.
export interface NewHymnFormSubmission {
    id: string;
    title: string;
}

// This interface represents hymn form status and field-level validation feedback.
// It differs from NewHymnFormSubmission because it stores messages and error lists
// rather than the values entered by the user.
// Example use is when a hymn form displays an invalid title or hymn ID.
export interface HymnFormErrors {
    message: string;
    errors: Partial<Record<keyof NewHymnFormSubmission, string[]>>;
}

// This interface defines the serializable result returned by hymn mutation actions.
// It differs from HymnFormErrors because it reports success and one user-facing
// message instead of a general form message with per-field validation errors.
// Example use is when an admin updates or deletes a hymn.
export interface AdminHymnActionResult {
    success: boolean;
    message: string;
}
