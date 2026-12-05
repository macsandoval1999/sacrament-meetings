import bcrypt from "bcryptjs";
import {
    loginAccountSchema,
    registerAccountSchema,
    updateAccountSchema,
    updateProfileSchema,
} from "@/lib/db/models/schemas/accounts-schemas";

export function parseWholeNumber(
    value: string,
    minimum: number,
    maximum: number
): number | null {
    if (!/^\d+$/.test(value)) {
        return null;
    }
    const number = Number(value);
    if (!Number.isSafeInteger(number) || number < minimum || number > maximum) {
        return null;
    }
    return number;
}

export function isDuplicateError(error: unknown, constraint?: string): boolean {
    if (typeof error !== "object" || error === null || !("code" in error)) {
        return false;
    }
    if (error.code !== "23505") {
        return false;
    }
    if (constraint) {
        return "constraint" in error && error.constraint === constraint;
    }
    return true;
}

export function validateNewData(
    schemaName: "loginAccount",
    data: unknown
): ReturnType<typeof loginAccountSchema.safeParse>;

export function validateNewData(
    schemaName: "registerAccount",
    data: unknown
): ReturnType<typeof registerAccountSchema.safeParse>;

export function validateNewData(
    schemaName: "updateProfile",
    data: unknown
): ReturnType<typeof updateProfileSchema.safeParse>;

export function validateNewData(
    schemaName: "updateAccount",
    data: unknown
): ReturnType<typeof updateAccountSchema.safeParse>;

export function validateNewData(
    schemaName:
        | "loginAccount"
        | "registerAccount"
        | "updateProfile"
        | "updateAccount",
    data: unknown
): ReturnType<
    | typeof loginAccountSchema.safeParse
    | typeof registerAccountSchema.safeParse
    | typeof updateProfileSchema.safeParse
    | typeof updateAccountSchema.safeParse
> {
    if (schemaName === "loginAccount") {
        return loginAccountSchema.safeParse(data);
    }
    if (schemaName === "registerAccount") {
        return registerAccountSchema.safeParse(data);
    }
    if (schemaName === "updateProfile") {
        return updateProfileSchema.safeParse(data);
    }
    return updateAccountSchema.safeParse(data);
}

export async function verifyPassword(
    password: string,
    passwordHash: string
): Promise<boolean> {
    return bcrypt.compare(password, passwordHash);
}