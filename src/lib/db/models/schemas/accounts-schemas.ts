import { z } from "zod";

export const roleSchema = z.enum(["member", "bishopric", "admin"]);
const passwordSchema = z.string().min(8).refine(
    (password) => new TextEncoder().encode(password).length <= 72,
    "Password must be at most 72 bytes."
);

export const loginAccountSchema = z.object({
    identifier: z.string().trim().min(1).max(254),
    password: passwordSchema,
}).strict();

const accountFields = {
    displayName: z.string().trim().min(1).max(100),
    username: z.string().trim().min(3).max(50).regex(/^[a-zA-Z0-9_]+$/),
    email: z.string().trim().email().max(254),
};

export const registerAccountSchema = z.object({
    ...accountFields,
    password: passwordSchema,
}).strict();

export const updateProfileSchema = z.object({
    ...accountFields,
    password: passwordSchema.optional(),
}).strict();

export const updateAccountSchema = updateProfileSchema.extend({
    role: roleSchema,
});

export const accountSchema = z.object({
    id: z.number().int().positive(),
    displayName: z.string(),
    username: z.string(),
    email: z.string(),
    role: roleSchema,
});

export const credentialAccountSchema = accountSchema.extend({
    passwordHash: z.string(),
});
