import { getErrorResponse } from "@/lib/db/utils/helpers";
import { parseWholeNumber } from "@/lib/db/utils/validate";

export function getPaginationParams(
    searchParams: URLSearchParams,
    defaultLimit: number
) {
    const pageParam = searchParams.get("page");
    let page = 1;
    if (pageParam !== null) {
        const parsedPage = parseWholeNumber(pageParam, 1, Number.MAX_SAFE_INTEGER);
        if (parsedPage === null) {
            return {
                response: getErrorResponse(
                    "INVALID_PAGE",
                    "Page must be a positive whole number.",
                    400
                ),
            };
        }
        page = parsedPage;
    }

    const limitParam = searchParams.get("limit");
    let limit = defaultLimit;
    if (limitParam !== null) {
        const parsedLimit = parseWholeNumber(limitParam, 1, 50);
        if (parsedLimit === null) {
            return {
                response: getErrorResponse(
                    "INVALID_LIMIT",
                    "Limit must be a whole number between 1 and 50.",
                    400
                ),
            };
        }
        limit = parsedLimit;
    }
    if (!Number.isSafeInteger((page - 1) * limit)) {
        return {
            response: getErrorResponse(
                "INVALID_PAGE",
                "Page number is too large for the requested limit.",
                400
            ),
        };
    }
    return { page, limit };
}

export function getPaginationMetadata(
    page: number,
    limit: number,
    totalItems: number,
    itemCount: number
) {
    const totalPages = Math.ceil(totalItems / limit);
    let startItem = 0;
    let endItem = 0;
    if (itemCount > 0) {
        startItem = (page - 1) * limit + 1;
        endItem = startItem + itemCount - 1;
    }
    return {
        page,
        limit,
        totalItems,
        startItem,
        endItem,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
    };
}
