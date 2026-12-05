import type { AccountRole } from "@/lib/db/types/accounts-types";
import "next-auth";
import "@auth/core/jwt";

// declaring a module means extending the existing module's types with our custom properties. Because we have added custom properties like username, role, and preferredCity to the session, user, and JWT, we need to extend the NextAuth types to include them.
// These declarations ensure TypeScript recognizes the custom properties when accessing the session, user, and JWT.
declare module "next-auth" {
    // Example use is accessing the custom properties on the session, such as session.user.username, session.user.role, and session.user.preferredCity.
    interface Session {
        user: {
            id: string;
            name?: string | null;
            email?: string | null;
            image?: string | null;
            username: string;
            role: AccountRole;
        };
    }
    // Example use is accessing the custom properties on the user, such as user.username, user.role, and user.preferredCity.
    interface User {
        id: string;
        username: string;
        role: AccountRole;
    }
}

// This allows TypeScript to recognize the custom properties when accessing the JWT token, such as token.username, token.role, and token.preferredCity.
// Extend the JWT type to include the custom properties added in the jwt callback.
declare module "@auth/core/jwt" {
    // Example use is accessing the custom properties on the JWT, such as token.username, token.role, and token.preferredCity.
    interface JWT {
        id: string;
        username: string;
        role: AccountRole;
    }
}
