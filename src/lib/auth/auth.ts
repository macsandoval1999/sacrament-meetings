import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "@/lib/auth/auth.config";
import { getAccountByIdentifier } from "@/lib/db/models/accounts-models";
import { validateNewData, verifyPassword } from "@/lib/db/utils/validate";

// Configure NextAuth with credentials authentication, JWT sessions, and callbacks to add custom account fields to the token and session.
// This authenticates users with an email or username and password, and adds the account ID, username, role, and preferred city to the JWT token and session.
// Example use is to call signIn("credentials", { identifier, password }) to authenticate a user and create a JWT session.
export const { handlers, auth, signIn, signOut } = NextAuth({
    ...authConfig,
    secret: process.env.AUTH_SECRET,
    providers: [
        Credentials({
            credentials: {
                identifier: {
                    label: "Email or username",
                    type: "text",
                },
                password: {
                    label: "Password",
                    type: "password",
                },
            },
            async authorize(credentials) {
                if (!credentials) return null;
                const parsed = validateNewData("loginAccount", {
                    identifier: credentials.identifier,
                    password: credentials.password,
                });
                if (!parsed.success) return null;
                const account = await getAccountByIdentifier(
                    parsed.data.identifier
                );
                if (!account) return null;
                const passwordMatches = await verifyPassword(
                    parsed.data.password,
                    account.passwordHash
                );
                if (!passwordMatches) return null;
                return {
                    id: String(account.id),
                    name: account.displayName,
                    email: account.email,
                    username: account.username,
                    role: account.role,
                };
            },
        }),
    ],
    session: {
        strategy: "jwt",
    },
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id;
                token.username = user.username;
                token.role = user.role;
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.id = String(token.id);
                session.user.username = token.username;
                session.user.role = token.role;
            }
            return session;
        },
    },
});
