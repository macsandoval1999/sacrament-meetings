import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Session } from "next-auth";
import { jsonRequest } from "./test-utils";

const authMock = vi.hoisted(() => vi.fn<() => Promise<Session | null>>());
vi.mock("@/lib/auth/auth", () => ({ auth: authMock }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/db/models/accounts-models", () => ({
    getAccountById: vi.fn(),
}));

vi.mock("@/lib/db/models/hymns-models", () => ({
    createHymn: vi.fn(),
    deleteHymnById: vi.fn(),
    getHymnByTitle: vi.fn(),
    getAllHymns: vi.fn(),
    getAllPaginatedHymns: vi.fn(),
    getHymnById: vi.fn(),
    getHymnsCount: vi.fn(),
    updateHymnById: vi.fn(),
    ITEMS_PER_PAGE: 10,
}));

import * as models from "@/lib/db/models/hymns-models";
import { getAccountById } from "@/lib/db/models/accounts-models";
import { GET, POST } from "@/app/api/hymns/route";
import { GET as GET_ID, PUT, DELETE } from "@/app/api/hymns/[id]/route";
import { GET as GET_PAGE } from "@/app/api/hymns/paginated/route";
import { createAdminHymn } from "@/lib/actions/hymns-actions";

const hymn = { id: 1, title: "Test Hymn" };
const context = { params: Promise.resolve({ id: "1" }) };

function request(method: string, value: unknown) {
    return jsonRequest("/api/hymns/1", method, value);
}

beforeEach(() => {
    vi.resetAllMocks();
    authMock.mockResolvedValue({
        user: { id: "1", username: "admin", role: "admin" },
        expires: "2100-01-01",
    });
    vi.mocked(getAccountById).mockResolvedValue({
        id: 1,
        displayName: "Admin",
        username: "admin",
        email: "admin@example.test",
        role: "admin",
    });
});

describe("Hymn API routes", () => {
    it("lists and retrieves hymns, including pagination", async () => {
        vi.mocked(models.getAllHymns).mockResolvedValue([hymn]);
        vi.mocked(models.getHymnById).mockResolvedValue(hymn);
        vi.mocked(models.getAllPaginatedHymns).mockResolvedValue([hymn]);
        vi.mocked(models.getHymnsCount).mockResolvedValue(1);
        expect(
            (await GET(new Request("http://localhost/api/hymns"))).status
        ).toBe(200);
        expect(
            (await GET_ID(new Request("http://localhost/api/hymns/1"), context))
                .status
        ).toBe(200);
        const page = await GET_PAGE(
            new Request("http://localhost/api/hymns/paginated")
        );
        expect((await page.json()).data.pagination.totalItems).toBe(1);
    });

    it("creates, updates, and deletes valid hymns", async () => {
        vi.mocked(models.getHymnById).mockResolvedValue(hymn);
        vi.mocked(models.getHymnByTitle).mockResolvedValue(null);
        vi.mocked(models.createHymn).mockResolvedValue(hymn);
        vi.mocked(models.updateHymnById).mockResolvedValue(hymn);
        vi.mocked(models.deleteHymnById).mockResolvedValue(hymn);
        expect((await POST(request("POST", hymn))).status).toBe(201);
        expect((await PUT(request("PUT", hymn), context)).status).toBe(200);
        expect(
            (
                await DELETE(
                    new Request("http://localhost", { method: "DELETE" }),
                    context
                )
            ).status
        ).toBe(200);
    });

    it("rejects invalid input and missing hymns", async () => {
        expect(
            (await POST(request("POST", { id: -1, title: "" }))).status
        ).toBe(400);
        expect(
            (
                await GET_PAGE(
                    new Request("http://localhost/api/hymns/paginated?page=0")
                )
            ).status
        ).toBe(400);
        vi.mocked(models.getHymnById).mockResolvedValue(null);
        expect(
            (await GET_ID(new Request("http://localhost"), context)).status
        ).toBe(404);
    });

    it("blocks hymn changes for guests and members", async () => {
        authMock.mockResolvedValue(null);
        expect((await POST(request("POST", hymn))).status).toBe(401);
        authMock.mockResolvedValue({
            user: { id: "1", username: "member", role: "member" },
            expires: "2100-01-01",
        });
        vi.mocked(getAccountById).mockResolvedValue({
            id: 1,
            displayName: "Member",
            username: "member",
            email: "member@example.test",
            role: "member",
        });
        expect((await PUT(request("PUT", hymn), context)).status).toBe(403);
        expect(
            (
                await DELETE(
                    new Request("http://localhost", { method: "DELETE" }),
                    context
                )
            ).status
        ).toBe(403);
        expect(models.updateHymnById).not.toHaveBeenCalled();
        expect(models.deleteHymnById).not.toHaveBeenCalled();
    });

    it("allows only admins to create hymns through the API and action", async () => {
        const formData = new FormData();
        formData.set("id", "1");
        formData.set("title", hymn.title);
        for (const role of ["member", "bishopric"] as const) {
            vi.mocked(getAccountById).mockResolvedValue({
                id: 1,
                displayName: "User",
                username: "user",
                email: "user@example.test",
                role,
            });
            expect((await POST(request("POST", hymn))).status).toBe(403);
            expect((await createAdminHymn(formData)).success).toBe(false);
        }
        authMock.mockResolvedValue(null);
        expect((await createAdminHymn(formData)).success).toBe(false);
        expect(models.createHymn).not.toHaveBeenCalled();

        authMock.mockResolvedValue({
            user: { id: "1", username: "admin", role: "admin" },
            expires: "2100-01-01",
        });
        vi.mocked(getAccountById).mockResolvedValue({
            id: 1,
            displayName: "Admin",
            username: "admin",
            email: "admin@example.test",
            role: "admin",
        });
        vi.mocked(models.getHymnById).mockResolvedValue(null);
        vi.mocked(models.getHymnByTitle).mockResolvedValue(null);
        vi.mocked(models.createHymn).mockResolvedValue(hymn);
        expect((await createAdminHymn(formData)).success).toBe(true);
        expect(models.createHymn).toHaveBeenCalledWith(hymn);
    });
});
