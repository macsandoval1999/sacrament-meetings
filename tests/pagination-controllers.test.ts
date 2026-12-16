import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth/access", () => ({
    adminAccessError: vi.fn(),
    managerAccessError: vi.fn(),
}));
vi.mock("@/lib/db/models/meetings-models", () => ({
    getPaginatedMeetings: vi.fn(),
    getMeetingsCount: vi.fn(),
    ITEMS_PER_PAGE: 6,
}));
vi.mock("@/lib/db/models/hymns-models", () => ({
    getAllPaginatedHymns: vi.fn(),
    getHymnsCount: vi.fn(),
    ITEMS_PER_PAGE: 50,
}));

import { getMeetings } from "@/lib/db/controllers/meetings-controllers";
import { getAllPaginatedHymns } from "@/lib/db/controllers/hymns-controllers";
import * as meetings from "@/lib/db/models/meetings-models";
import * as hymns from "@/lib/db/models/hymns-models";

beforeEach(() => {
    vi.resetAllMocks();
});

describe.each([
    ["meetings", getMeetings],
    ["hymns", getAllPaginatedHymns],
] as const)("%s pagination", (_name, handler) => {
    it.each([
        ["page=0", "INVALID_PAGE", "Page must be a positive whole number."],
        ["page=1.5", "INVALID_PAGE", "Page must be a positive whole number."],
        ["limit=51", "INVALID_LIMIT", "Limit must be a whole number between 1 and 50."],
        ["limit=", "INVALID_LIMIT", "Limit must be a whole number between 1 and 50."],
        [
            "page=9007199254740991&limit=2",
            "INVALID_PAGE",
            "Page number is too large for the requested limit.",
        ],
    ])("rejects %s", async (params, code, message) => {
        const response = await handler(
            new Request(`http://localhost/api/items?${params}`)
        );
        expect(response.status).toBe(400);
        expect(await response.json()).toEqual({
            statusCode: 400,
            message,
            data: null,
            errors: [{ code, message }],
        });
    });
});

it("preserves filtered meeting pagination metadata", async () => {
    vi.mocked(meetings.getPaginatedMeetings).mockResolvedValue([]);
    vi.mocked(meetings.getMeetingsCount)
        .mockResolvedValueOnce(12)
        .mockResolvedValueOnce(3);

    const response = await getMeetings(
        new Request("http://localhost/api/meetings?page=2&limit=2&query=test")
    );
    const body = await response.json();
    expect(body.data).toEqual({
        meetings: [],
        query: { query: "test" },
        sort: { field: "date", order: "desc" },
        pagination: {
            page: 2,
            limit: 2,
            totalItems: 3,
            startItem: 0,
            endItem: 0,
            totalPages: 2,
            hasNextPage: false,
            hasPreviousPage: true,
            totalMeetings: 12,
        },
    });
    expect(meetings.getPaginatedMeetings).toHaveBeenCalledWith("test", 2, 2);
});

it("preserves filtered hymn pagination metadata", async () => {
    vi.mocked(hymns.getAllPaginatedHymns).mockResolvedValue([
        { id: 3, title: "Test" },
    ]);
    vi.mocked(hymns.getHymnsCount)
        .mockResolvedValueOnce(12)
        .mockResolvedValueOnce(3);

    const response = await getAllPaginatedHymns(
        new Request("http://localhost/api/hymns/paginated?page=2&limit=2&query=test")
    );
    const body = await response.json();
    expect(body.data).toEqual({
        hymns: [{ id: 3, title: "Test" }],
        query: { query: "test" },
        sort: { field: "id", order: "asc" },
        pagination: {
            page: 2,
            limit: 2,
            totalItems: 3,
            startItem: 3,
            endItem: 3,
            totalPages: 2,
            hasNextPage: false,
            hasPreviousPage: true,
            totalHymns: 12,
        },
    });
    expect(hymns.getAllPaginatedHymns).toHaveBeenCalledWith("test", 2, 2);
});
