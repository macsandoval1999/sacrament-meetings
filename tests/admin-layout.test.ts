import { createElement } from "react";
import { renderToReadableStream } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/server", () => ({
    connection: vi.fn(),
}));
vi.mock("@/lib/auth/access", () => ({
    requireMeetingManagerPage: vi.fn(),
}));
vi.mock("@/components/layout/SubNavLinks", () => ({
    default: () => null,
}));

import { connection } from "next/server";
import { requireMeetingManagerPage } from "@/lib/auth/access";
import ManagerPageAccess from "@/components/auth/ManagerPageAccess";
import AdminLayout from "@/app/(admin)/layout";

beforeEach(() => {
    vi.resetAllMocks();
});

describe("manager page access", () => {
    it("does not stream the admin shell or children before authorization", async () => {
        let finishCheck: () => void = () => {
            throw new Error("Authorization check did not start.");
        };
        vi.mocked(connection).mockResolvedValue(undefined);
        vi.mocked(requireMeetingManagerPage).mockImplementation(
            () =>
                new Promise((resolve) => {
                    finishCheck = () =>
                        resolve({
                            id: 1,
                            displayName: "Manager",
                            username: "manager",
                            email: "manager@example.test",
                            role: "bishopric",
                        });
                })
        );

        const stream = await renderToReadableStream(
            createElement(
                AdminLayout,
                null,
                createElement("p", null, "Protected content")
            )
        );
        const reader = stream.getReader();
        const decoder = new TextDecoder();
        const firstRead = reader.read();
        const beforeAuthorization = await Promise.race([
            firstRead,
            new Promise<null>((resolve) => setTimeout(() => resolve(null), 50)),
        ]);
        if (beforeAuthorization) {
            const shell = decoder.decode(beforeAuthorization.value);
            expect(shell).not.toContain("Admin dashboard");
            expect(shell).not.toContain("Protected content");
        }

        finishCheck();
        let remaining = "";
        if (!beforeAuthorization) {
            const first = await firstRead;
            remaining += decoder.decode(first.value, { stream: true });
        }
        let chunk = await reader.read();
        while (!chunk.done) {
            remaining += decoder.decode(chunk.value, { stream: true });
            chunk = await reader.read();
        }
        expect(remaining).toContain("Admin dashboard");
        expect(remaining).toContain("Protected content");
    });

    it("does not return protected children when the authorization check redirects", async () => {
        vi.mocked(connection).mockResolvedValue(undefined);
        vi.mocked(requireMeetingManagerPage).mockRejectedValue(
            new Error("NEXT_REDIRECT")
        );

        await expect(
            ManagerPageAccess({ children: "Protected content" })
        ).rejects.toThrow("NEXT_REDIRECT");
    });
});
