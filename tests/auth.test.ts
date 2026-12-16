import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Session } from "next-auth";

const mocks = vi.hoisted(() => ({
    auth: vi.fn<() => Promise<Session | null>>(),
}));
vi.mock("@/lib/auth/auth", () => ({ auth: mocks.auth }));
vi.mock("@/lib/db/models/accounts-models", () => ({
    getAccountById: vi.fn(),
}));

import { getAccountById } from "@/lib/db/models/accounts-models";
import { getCurrentAccount, requireMeetingManagerPage } from "@/lib/auth/access";

beforeEach(() => vi.resetAllMocks());

describe("Current account", () => {
    it("rejects sessions without a valid account ID", async () => {
        mocks.auth.mockResolvedValueOnce(null);
        expect(await getCurrentAccount()).toBeNull();
        expect(getAccountById).not.toHaveBeenCalled();
    });

    it("loads the current role from the database and rejects deleted accounts", async () => {
        mocks.auth.mockResolvedValue({
            user: { id: "1", username: "member", role: "member" },
            expires: "2100-01-01",
        });
        const demoted = {
            id: 1,
            displayName: "Member",
            username: "member",
            email: "member@example.test",
            role: "member" as const,
        };
        vi.mocked(getAccountById)
            .mockResolvedValueOnce(demoted)
            .mockResolvedValueOnce(null);
        expect(await getCurrentAccount()).toEqual(demoted);
        expect(await getCurrentAccount()).toBeNull();
    });

    it("checks the current database role before allowing manager pages", async () => {
        mocks.auth.mockResolvedValue({
            user: { id: "1", username: "user", role: "admin" },
            expires: "2100-01-01",
        });
        const account = {
            id: 1,
            displayName: "User",
            username: "user",
            email: "user@example.test",
            role: "member" as const,
        };
        vi.mocked(getAccountById).mockResolvedValueOnce(account);
        await expect(requireMeetingManagerPage()).rejects.toThrow("NEXT_REDIRECT");
        vi.mocked(getAccountById).mockResolvedValueOnce({
            ...account,
            role: "bishopric",
        });
        expect((await requireMeetingManagerPage()).role).toBe("bishopric");
    });
});
