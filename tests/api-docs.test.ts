import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ExistingAccount } from "@/lib/db/interfaces/accounts";

vi.mock("@/lib/auth/access", () => ({ getCurrentAccount: vi.fn() }));
vi.mock("next/server", () => ({ connection: vi.fn().mockResolvedValue(undefined) }));
vi.mock("next/navigation", () => ({
    redirect: vi.fn((path: string) => {
        throw new Error(`Redirect to ${path}`);
    }),
}));
vi.mock("@/components/behaviors/ApiDocsClient", () => ({
    default: () => null,
}));

import { getCurrentAccount } from "@/lib/auth/access";
import ApiDocsContent from "@/components/behaviors/ApiDocsContent";

const account: ExistingAccount = {
    id: 1,
    displayName: "User",
    username: "user",
    email: "user@example.test",
    role: "admin",
};

beforeEach(() => vi.clearAllMocks());

describe("API documentation access", () => {
    it("redirects guests, members and bishopric", async () => {
        for (const actor of [
            null,
            { ...account, role: "member" as const },
            { ...account, role: "bishopric" as const },
        ]) {
            vi.mocked(getCurrentAccount).mockResolvedValue(actor);
            await expect(ApiDocsContent()).rejects.toThrow("Redirect to /");
        }
    });

    it("renders documentation for an admin", async () => {
        vi.mocked(getCurrentAccount).mockResolvedValue(account);
        const page = await ApiDocsContent();
        expect(page.props.spec.openapi).toBeDefined();
    });
});
