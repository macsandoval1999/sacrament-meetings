import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { cookieHeader } from "./test-utils";

vi.mock("@/lib/db/models/accounts-models", () => ({
    getAccountByIdentifier: vi.fn(),
}));

import { getAccountByIdentifier } from "@/lib/db/models/accounts-models";

describe("Auth.js credentials routes", () => {
    it("signs in with valid credentials, reads the session, and clears it on sign-out", async () => {
        const { handlers } = await import("@/lib/auth/auth");
        vi.mocked(getAccountByIdentifier).mockResolvedValue({
            id: 1,
            username: "member",
            displayName: "Member",
            email: "member@example.test",
            role: "member",
            passwordHash: await bcrypt.hash("valid-password", 4),
        });
        const csrfResponse = await handlers.GET(
            new NextRequest("http://localhost:3000/api/auth/csrf")
        );
        const csrf = await csrfResponse.json();
        const cookie = cookieHeader(csrfResponse, "authjs.csrf-token");
        const login = await handlers.POST(
            new NextRequest(
                "http://localhost:3000/api/auth/callback/credentials",
                {
                    method: "POST",
                    headers: {
                        "content-type": "application/x-www-form-urlencoded",
                        cookie,
                    },
                    body: new URLSearchParams({
                        csrfToken: csrf.csrfToken,
                        identifier: "member",
                        password: "valid-password",
                        callbackUrl: "http://localhost:3000/dashboard",
                    }),
                }
            )
        );
        const sessionCookie = cookieHeader(
            login,
            "authjs.session-token"
        );
        const session = await handlers.GET(
            new NextRequest("http://localhost:3000/api/auth/session", {
                headers: { cookie: sessionCookie },
            })
        );
        expect((await session.json()).user.id).toBe("1");
        const logout = await handlers.POST(
            new NextRequest("http://localhost:3000/api/auth/signout", {
                method: "POST",
                headers: {
                    "content-type": "application/x-www-form-urlencoded",
                    cookie: `${cookie}; ${sessionCookie}`,
                },
                body: new URLSearchParams({ csrfToken: csrf.csrfToken }),
            })
        );
        expect(
            logout.headers
                .getSetCookie()
                .some((value) =>
                    value.startsWith("authjs.session-token=;")
                )
        ).toBe(true);
    });

    it("does not issue a session for an incorrect password", async () => {
        const { handlers } = await import("@/lib/auth/auth");
        vi.mocked(getAccountByIdentifier).mockResolvedValue({
            id: 1,
            username: "member",
            displayName: "Member",
            email: "member@example.test",
            role: "member",
            passwordHash: await bcrypt.hash("valid-password", 4),
        });
        const csrfResponse = await handlers.GET(
            new NextRequest("http://localhost:3000/api/auth/csrf")
        );
        const csrf = await csrfResponse.json();
        const cookie = cookieHeader(csrfResponse, "authjs.csrf-token");
        const errorLog = vi
            .spyOn(console, "error")
            .mockImplementation(() => {});
        const login = await handlers.POST(
            new NextRequest(
                "http://localhost:3000/api/auth/callback/credentials",
                {
                    method: "POST",
                    headers: {
                        "content-type": "application/x-www-form-urlencoded",
                        cookie,
                    },
                    body: new URLSearchParams({
                        csrfToken: csrf.csrfToken,
                        identifier: "member",
                        password: "wrong-password",
                    }),
                }
            )
        );
        expect(
            login.headers
                .getSetCookie()
                .some((value) =>
                    value.startsWith("authjs.session-token=")
                )
        ).toBe(false);
        errorLog.mockRestore();
    });
});
