// This union restricts meeting_type to values supported by the application.
// It differs from a free-form string by preventing unsupported meeting categories
// from being assigned at compile time.
// Example use of this type is in the NewSacramentMeeting interface, which uses MeetingType for its meeting_type property.
export type MeetingType = "testimony" | "regular" | "stake" | "general";
