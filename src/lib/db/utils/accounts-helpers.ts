import { getErrorResponse } from "@/lib/db/utils/helpers";
import { isDuplicateError } from "@/lib/db/utils/validate";

export function accountError(error: unknown) {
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
