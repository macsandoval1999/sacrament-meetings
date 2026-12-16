import type { NextAuthConfig } from "next-auth";

// Configure the NextAuth pages and route authorization callback.
// This protects dashboard, admin, and meeting-management routes, and redirects signed-in users away from login and registration.
// Example use is to redirect unauthenticated users to /login when they access a protected route.
export const authConfig = {
    pages: {
        signIn: "/login",
    },
    callbacks: {
        async session({ session, token }) {
            if (session.user) {
                session.user.id = String(token.id);
                session.user.username = token.username;
                session.user.role = token.role;
            }
            return session;
        },
        authorized({ auth, request: { nextUrl } }) {
            const isLoggedIn = Boolean(auth?.user);
            const pathname = nextUrl.pathname;
            const isProtected =
                pathname.startsWith("/dashboard") ||
                pathname.startsWith("/admin") ||
                pathname.startsWith("/api-docs") ||
                pathname === "/meetings/new" ||
                /^\/meetings\/[^/]+\/edit$/.test(pathname);

            if (isProtected) {
                if (!isLoggedIn) return false;
                if (
                    pathname.startsWith("/admin") ||
                    pathname.startsWith("/api-docs") ||
                    pathname === "/meetings/new" ||
                    /^\/meetings\/[^/]+\/edit$/.test(pathname)
                ) {
                    if (
                        auth?.user?.role !== "bishopric" &&
                        auth?.user?.role !== "admin"
                    ) {
                        return Response.redirect(
                            new URL("/dashboard", nextUrl)
                        );
                    }
                }
                return true;
            }

            if (
                isLoggedIn &&
                (pathname === "/login" || pathname === "/register")
            ) {
                return Response.redirect(new URL("/", nextUrl));
            }

            return true;
        },
    },
    providers: [],
} satisfies NextAuthConfig;
