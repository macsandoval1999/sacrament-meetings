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
    it("renders the page shell without waiting for a layout access check", async () => {
        const stream = await renderToReadableStream(
            createElement(
                AdminLayout,
                null,
                createElement("p", null, "Page heading")
            )
        );
        const shell = await new Response(stream).text();
        expect(shell).toContain("Admin dashboard");
        expect(shell).toContain("Page heading");
        expect(requireMeetingManagerPage).not.toHaveBeenCalled();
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
