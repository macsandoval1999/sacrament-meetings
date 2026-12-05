import {
    getApiResponse,
    getErrorResponse,
    readJsonBody,
} from "@/lib/db/utils/helpers";
import { getCurrentAccount, canManageMeetings } from "@/lib/auth/access";
import { isDuplicateError, parseWholeNumber } from "@/lib/db/utils/validate";
import {
    registerAccountSchema,
    updateAccountSchema,
    updateProfileSchema,
} from "../models/schemas/accounts-schemas";
import {
    createAccount,
    deleteAccount,
    getAccountById,
    getAccounts,
    updateAccount,
    updateProfile,
} from "../models/accounts-models";

type RouteContext = { params: Promise<{ id: string }> };

function accountError(error: unknown) {
    if (isDuplicateError(error, "accounts_email_unique")) {
        return getErrorResponse(
            "DUPLICATE_EMAIL",
            "That email is already in use.",
            409
        );
    }
    if (isDuplicateError(error, "accounts_username_unique")) {
        return getErrorResponse(
            "DUPLICATE_USERNAME",
            "That username is already in use.",
            409
        );
    }
    console.error("Account operation failed:", error);
    return getErrorResponse(
        "INTERNAL_SERVER_ERROR",
        "The account operation failed.",
        500
    );
}

export async function register(request: Request) {
    try {
        const body = await readJsonBody(request);
        if ("response" in body) return body.response;
        const parsed = registerAccountSchema.safeParse(body.data);
        if (!parsed.success) {
            return getErrorResponse(
                "INVALID_ACCOUNT",
                "The account data is invalid.",
                400,
                parsed.error.issues.map((issue) => ({
                    field: issue.path.join("."),
                    message: issue.message,
                }))
            );
        }
        const account = await createAccount(parsed.data);
        return getApiResponse(201, "Account registered successfully.", account);
    } catch (error) {
        return accountError(error);
    }
}

export async function listAccounts() {
    try {
        const account = await getCurrentAccount();
        if (!account)
            return getErrorResponse(
                "UNAUTHORIZED",
                "Authentication is required.",
                401
            );
        if (!canManageMeetings(account.role)) {
            return getErrorResponse(
                "FORBIDDEN",
                "Bishopric or admin access is required.",
                403
            );
        }
        return getApiResponse(
            200,
            "Accounts retrieved successfully.",
            await getAccounts()
        );
    } catch (error) {
        return accountError(error);
    }
}

export async function getMe() {
    try {
        const account = await getCurrentAccount();
        if (!account)
            return getErrorResponse(
                "UNAUTHORIZED",
                "Authentication is required.",
                401
            );
        return getApiResponse(200, "Account retrieved successfully.", account);
    } catch (error) {
        return accountError(error);
    }
}

export async function updateMe(request: Request) {
    try {
        const account = await getCurrentAccount();
        if (!account)
            return getErrorResponse(
                "UNAUTHORIZED",
                "Authentication is required.",
                401
            );
        const body = await readJsonBody(request);
        if ("response" in body) return body.response;
        if (
            typeof body.data === "object" &&
            body.data !== null &&
            "role" in body.data
        ) {
            return getErrorResponse(
                "FORBIDDEN",
                "Roles can only be changed by an admin.",
                403
            );
        }
        const parsed = updateProfileSchema.safeParse(body.data);
        if (!parsed.success) {
            return getErrorResponse(
                "INVALID_ACCOUNT",
                "The account data is invalid.",
                400
            );
        }
        const updated = await updateProfile(account.id, parsed.data);
        if (!updated)
            return getErrorResponse(
                "ACCOUNT_NOT_FOUND",
                "Account not found.",
                404
            );
        return getApiResponse(200, "Account updated successfully.", updated);
    } catch (error) {
        return accountError(error);
    }
}

export async function getAccount(_request: Request, { params }: RouteContext) {
    try {
        const current = await getCurrentAccount();
        if (!current)
            return getErrorResponse(
                "UNAUTHORIZED",
                "Authentication is required.",
                401
            );
        const id = parseWholeNumber((await params).id, 1, 2147483647);
        if (id === null)
            return getErrorResponse(
                "INVALID_ACCOUNT_ID",
                "The account ID is invalid.",
                400
            );
        if (current.id !== id && !canManageMeetings(current.role)) {
            return getErrorResponse(
                "FORBIDDEN",
                "You cannot view this account.",
                403
            );
        }
        const account = await getAccountById(id);
        if (!account)
            return getErrorResponse(
                "ACCOUNT_NOT_FOUND",
                "Account not found.",
                404
            );
        return getApiResponse(200, "Account retrieved successfully.", account);
    } catch (error) {
        return accountError(error);
    }
}

export async function replaceAccount(
    request: Request,
    { params }: RouteContext
) {
    try {
        const current = await getCurrentAccount();
        if (!current)
            return getErrorResponse(
                "UNAUTHORIZED",
                "Authentication is required.",
                401
            );
        if (current.role !== "admin")
            return getErrorResponse(
                "FORBIDDEN",
                "Admin access is required.",
                403
            );
        const id = parseWholeNumber((await params).id, 1, 2147483647);
        if (id === null)
            return getErrorResponse(
                "INVALID_ACCOUNT_ID",
                "The account ID is invalid.",
                400
            );
        const body = await readJsonBody(request);
        if ("response" in body) return body.response;
        const parsed = updateAccountSchema.safeParse(body.data);
        if (!parsed.success)
            return getErrorResponse(
                "INVALID_ACCOUNT",
                "The account data is invalid.",
                400
            );
        const updated = await updateAccount(id, parsed.data);
        if (!updated)
            return getErrorResponse(
                "ACCOUNT_NOT_FOUND",
                "Account not found.",
                404
            );
        return getApiResponse(200, "Account updated successfully.", updated);
    } catch (error) {
        return accountError(error);
    }
}

export async function removeAccount(
    _request: Request,
    { params }: RouteContext
) {
    try {
        const current = await getCurrentAccount();
        if (!current)
            return getErrorResponse(
                "UNAUTHORIZED",
                "Authentication is required.",
                401
            );
        if (current.role !== "admin")
            return getErrorResponse(
                "FORBIDDEN",
                "Admin access is required.",
                403
            );
        const id = parseWholeNumber((await params).id, 1, 2147483647);
        if (id === null)
            return getErrorResponse(
                "INVALID_ACCOUNT_ID",
                "The account ID is invalid.",
                400
            );
        if (!(await deleteAccount(id)))
            return getErrorResponse(
                "ACCOUNT_NOT_FOUND",
                "Account not found.",
                404
            );
        return getApiResponse(200, "Account deleted successfully.", null);
    } catch (error) {
        return accountError(error);
    }
}
