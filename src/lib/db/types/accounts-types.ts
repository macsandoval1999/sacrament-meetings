// This union restricts account roles to values supported by authentication and authorization.
// It differs from account interfaces because it defines one allowed role value instead of
// the complete set of fields that describes an account.
// Example use of this type is when an account is assigned a role during registration or an administrator update.
export type AccountRole = "member" | "bishopric" | "admin";
