import type { AccountRole } from "@/lib/db/types/accounts-types";

// This interface defines account data submitted to register a new account.
// It contains public profile fields and a password needed to create the account.
// It differs from ExistingAccount because NewAccount omits the database ID and role.
// Example use is when the register account schema validates a registration form.
export interface NewAccount {
    displayName: string;
    username: string;
    email: string;
    password: string;
}

// This interface defines public account data returned to authenticated users.
// It includes the persisted ID and role needed for profile and authorization UI.
// It differs from NewAccount because it has an ID and role instead of a password.
// Example use is when account rows and the session UI display an existing account.
export interface ExistingAccount {
    id: number;
    displayName: string;
    username: string;
    email: string;
    role: AccountRole;
}

// This interface defines account data used by the credentials login provider.
// It extends ExistingAccount with passwordHash, which is needed to verify a password.
// It differs from ExistingAccount because passwordHash must never be returned publicly.
// Example use is when an account is loaded by email or username during login.
export interface ExistingAccountWithPassword extends ExistingAccount {
    passwordHash: string;
}

// This interface defines profile fields an account owner can update.
// It differs from NewAccount because password is optional and role is omitted.
// A blank password means the existing password should remain unchanged.
// Example use is when an account submits profile changes from My account.
export interface UpdateExistingAccountSubmission {
    displayName: string;
    username: string;
    email: string;
    password?: string;
}

// This interface defines fields an administrator can update for another account.
// It differs from UpdateExistingAccountSubmission because it adds role for authorization.
// Example use is when an admin changes another user's role or profile.
export interface AdminUpdateExistingAccountSubmission
    extends UpdateExistingAccountSubmission {
    role: AccountRole;
}

// This interface defines credentials submitted by the login form.
// Identifier accepts a username or email, while password is checked against passwordHash.
// It differs from UpdateExistingAccountSubmission because it authenticates instead of updating.
// Example use is when a user submits the sign-in form.
export interface ExistingAccountLoginSubmission {
    identifier: string;
    password: string;
}

// This interface defines raw string values collected by an account form.
// It differs from NewAccount and update submission interfaces because HTML controls
// provide strings and role is not yet converted to AccountRole.
// Example use is when registration or account edit forms submit before validation.
export interface NewAccountFormSubmission {
    displayName: string;
    username: string;
    email: string;
    password?: string;
    role?: string;
}

// This interface represents account form status and field-level validation feedback.
// It differs from NewAccountFormSubmission because it stores messages and errors,
// not submitted values.
// Example use is when an account form displays invalid username or email feedback.
export interface AccountFormErrors {
    message: string;
    errors: Partial<Record<keyof NewAccountFormSubmission, string[]>>;
}

// This interface defines props accepted by the reusable account form component.
// It differs from submitted account interfaces because it controls rendering and behavior.
// Mode determines registration, profile, or admin behavior; account supplies existing values.
// Example use is when AccountForm renders a register, profile, or admin form.
export interface AccountFormProps {
    mode: "register" | "profile" | "admin";
    account?: ExistingAccount;
}

export interface AdminAccountOptionsProps {
    account: ExistingAccount;
    canEdit: boolean;
}

export interface UserCardProps {
    account: ExistingAccount;
    canEdit: boolean;
}

// This interface defines the serializable result returned by account mutation actions.
// It differs from AccountFormErrors because it reports success and one message,
// rather than general form state and per-field validation errors.
// Example use is when an admin updates or deletes an account.
export interface AdminAccountActionResult {
    success: boolean;
    message: string;
}
