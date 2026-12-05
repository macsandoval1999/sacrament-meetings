import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";
import {
    accountSchema,
    credentialAccountSchema,
    registerAccountSchema,
    updateAccountSchema,
    updateProfileSchema,
} from "./schemas/accounts-schemas";
import type {
    ExistingAccount,
    NewAccount,
    UpdateExistingAccountSubmission,
    AdminUpdateExistingAccountSubmission,
} from "@/lib/interfaces/accounts";

function getDatabase() {
    if (!process.env.DATABASE_URL) {
        throw new Error("DATABASE_URL is not configured.");
    }
    return neon(process.env.DATABASE_URL);
}

export async function getAccountById(
    id: number
): Promise<ExistingAccount | null> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT id, display_name AS "displayName", username, email, role
        FROM accounts WHERE id = ${id}
    `;
    if (!rows[0]) return null;
    return accountSchema.parse(rows[0]);
}

export async function getAccounts(): Promise<ExistingAccount[]> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT id, display_name AS "displayName", username, email, role
        FROM accounts ORDER BY display_name, id
    `;
    return accountSchema.array().parse(rows);
}

export async function getAccountByIdentifier(identifier: string) {
    const sql = getDatabase();
    const rows = await sql`
        SELECT id, display_name AS "displayName", username, email, role,
            password_hash AS "passwordHash"
        FROM accounts
        WHERE lower(email) = lower(${identifier}) OR lower(username) = lower(${identifier})
    `;
    if (!rows[0]) return null;
    return credentialAccountSchema.parse(rows[0]);
}

export async function createAccount(
    input: NewAccount
): Promise<ExistingAccount> {
    const account = registerAccountSchema.parse(input);
    const passwordHash = await bcrypt.hash(account.password, 12);
    const sql = getDatabase();
    const rows = await sql`
        INSERT INTO accounts (display_name, username, email, password_hash)
        VALUES (${account.displayName}, ${account.username}, ${account.email}, ${passwordHash})
        RETURNING id, display_name AS "displayName", username, email, role
    `;
    return accountSchema.parse(rows[0]);
}

export async function updateProfile(
    id: number,
    input: UpdateExistingAccountSubmission
): Promise<ExistingAccount | null> {
    const account = updateProfileSchema.parse(input);
    let passwordHash: string | null = null;
    if (account.password) {
        passwordHash = await bcrypt.hash(account.password, 12);
    }
    const sql = getDatabase();
    const rows = await sql`
        UPDATE accounts SET display_name = ${account.displayName},
            username = ${account.username}, email = ${account.email},
            password_hash = COALESCE(${passwordHash}, password_hash)
        WHERE id = ${id}
        RETURNING id, display_name AS "displayName", username, email, role
    `;
    if (!rows[0]) return null;
    return accountSchema.parse(rows[0]);
}

export async function updateAccount(
    id: number,
    input: AdminUpdateExistingAccountSubmission
): Promise<ExistingAccount | null> {
    const account = updateAccountSchema.parse(input);
    let passwordHash: string | null = null;
    if (account.password) {
        passwordHash = await bcrypt.hash(account.password, 12);
    }
    const sql = getDatabase();
    const rows = await sql`
        UPDATE accounts SET display_name = ${account.displayName},
            username = ${account.username}, email = ${account.email}, role = ${account.role},
            password_hash = COALESCE(${passwordHash}, password_hash)
        WHERE id = ${id}
        RETURNING id, display_name AS "displayName", username, email, role
    `;
    if (!rows[0]) return null;
    return accountSchema.parse(rows[0]);
}

export async function deleteAccount(id: number): Promise<boolean> {
    const sql = getDatabase();
    const rows = await sql`DELETE FROM accounts WHERE id = ${id} RETURNING id`;
    return rows.length > 0;
}
