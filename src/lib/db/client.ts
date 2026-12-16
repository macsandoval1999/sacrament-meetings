// This module provides a shared database client for the application.
import { neon } from "@neondatabase/serverless";

// This function returns a Neon database client using the configured DATABASE_URL.
// We use this in our database models to execute queries against the Neon database.
export function getDatabase() {
    const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
    if (!url) {
        throw new Error("DATABASE_URL or POSTGRES_URL is not configured.");
    }
    return neon(url);
}
