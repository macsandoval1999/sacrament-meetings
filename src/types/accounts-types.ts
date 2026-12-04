// This union restricts account roles to values supported by authentication and authorization.
// It differs from account interfaces because it defines one allowed role value instead of
// the complete set of fields that describes an account.
// Example use of this type is when an account is assigned a role during registration or an administrator update.
export type AccountRole = "member" | "bishopric" | "admin";

// This interface defines account data submitted to register a new account.
// It contains the public profile fields and password needed to create an account.
// It differs from ExistingAccount because NewAccount includes a password and omits the database ID.
// Example use of this interface is when a registration form is submitted to create an account.
export interface NewAccount {
    displayName: string;
    username: string;
    email: string;
    password: string;
}

// This interface defines an account record returned to authenticated application users.
// It contains the persisted ID and public profile fields needed by sessions and account pages.
// It differs from NewAccount because it has an ID and role instead of a password.
// Example use of this interface is when an authenticated session returns an account for a profile page.
export interface ExistingAccount {
    id: number;
    displayName: string;
    username: string;
    email: string;
    role: AccountRole;
}

// This interface defines account data used by the login credential provider.
// It extends ExistingAccount with the password hash required for authentication.
// Example use of this interface is when a login provider loads an account to verify the submitted password.
// It differs from ExistingAccount because passwordHash must never be returned in public API responses.
// Example use of this interface is when a login provider loads an account to verify the submitted password.
export interface ExistingAccountWithPassword extends ExistingAccount {
    passwordHash: string;
}

// This interface defines profile fields that an account owner can update.
// It differs from NewAccount because password is optional and the account role is omitted.
// A blank password means the existing password should remain unchanged.
// Example use of this interface is when an account owner submits profile changes, leaving password blank to keep the existing password.
export interface UpdateExistingAccountSubmission {
    displayName: string;
    username: string;
    email: string;
    password?: string;
}

// This interface defines fields that an administrator can update for another account.
// It differs from UpdateExistingAccountSubmission because it adds role, which changes authorization.
// Example use of this interface is when an administrator changes another account's role.
export interface AdminUpdateExistingAccountSubmission extends UpdateExistingAccountSubmission {
    role: AccountRole;
}

// This interface defines credentials submitted by a login form.
// Identifier accepts either a username or email, while password is compared with the stored password hash.
// It differs from UpdateExistingAccountSubmission because these fields authenticate an existing account instead of updating it.
// Example use of this interface is when a login form submits a username or email and password for authentication.
export interface ExistingAccountLoginSubmission {
    identifier: string;
    password: string;
}

// This interface defines raw string values collected by an account form.
// It differs from NewAccount and UpdateExistingAccountSubmission because HTML form controls provide strings
// and the role remains text until it is validated and converted to AccountRole.
// Example use of this interface is when a registration form is submitted, before the role is validated and converted to AccountRole.
export interface NewAccountFormSubmission {
    displayName: string;
    username: string;
    email: string;
    password?: string;
    role?: string;
}

// This interface represents an account form's overall message and field errors.
// It differs from NewAccountFormSubmission because it stores validation feedback instead of submitted values.
// It maps optional error lists to the account form field names.
// Example use of this interface is when a registration form displays a message and field errors after validation fails.
export interface AccountFormErrors {
    message: string;
    errors: Partial<Record<keyof NewAccountFormSubmission, string[]>>;
}
