import { describe, expect, it } from "vitest";
import NextAuth, { type NextAuthRequest } from "next-auth";
import { encode } from "next-auth/jwt";
import { NextRequest, NextResponse, type NextFetchEvent } from "next/server";
import { authConfig } from "@/lib/auth/auth.config";

describe("proxy session roles", () => {
    it("allows managers and redirects members using signed session cookies", async () => {
        const secret = process.env.AUTH_SECRET;
        if (!secret) throw new Error("Missing test auth secret.");
        const salt = "authjs.session-token";
        const passThrough: (request: NextAuthRequest, event: NextFetchEvent) => NextResponse =
            () => NextResponse.next();
        const middleware = NextAuth(authConfig).auth(passThrough);

        for (const role of ["bishopric", "member"]) {
            const token = await encode({
                token: { id: "1", username: "test", role },
                secret,
                salt,
            });
            for (const path of ["/admin", "/meetings/new", "/meetings/1/edit"]) {
                const request = new NextRequest(`http://localhost:3000${path}`, {
                    headers: { cookie: `${salt}=${token}` },
                });
                const response = await middleware(request, {} as NextFetchEvent);
                if (!(response instanceof Response)) throw new Error("Expected proxy response.");
                if (role === "bishopric") {
                    expect(response.status).toBe(200);
                } else {
                    expect(response.status).toBe(302);
                    expect(response.headers.get("location")).toBe("http://localhost:3000/dashboard");
                }
            }
        }
    });
});
