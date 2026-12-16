import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ExistingAccount } from "@/lib/db/interfaces/accounts";
import { jsonRequest } from "./test-utils";

vi.mock("next/server", async (importOriginal) => {
    const actual = await importOriginal<typeof import("next/server")>();
    return { ...actual, connection: vi.fn().mockResolvedValue(undefined) };
});
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/auth/auth", () => ({ signIn: vi.fn(), signOut: vi.fn() }));

vi.mock("@/lib/auth/access", () => ({
    getCurrentAccount: vi.fn(),
    canManageMeetings: (role: string) =>
        role === "bishopric" || role === "admin",
}));
vi.mock("@/lib/db/models/accounts-models", () => ({
    createAccount: vi.fn(),
    deleteAccount: vi.fn(),
    getAccountById: vi.fn(),
    getAccounts: vi.fn(),
    updateAccount: vi.fn(),
    updateProfile: vi.fn(),
}));

import { getCurrentAccount } from "@/lib/auth/access";
import * as models from "@/lib/db/models/accounts-models";
import { POST as register } from "@/app/api/auth/register/route";
import { GET as listAccounts } from "@/app/api/accounts/route";
import {
    GET as getAccount,
    PUT as updateAccount,
    DELETE as deleteAccount,
} from "@/app/api/accounts/[id]/route";
import { GET as getMe, PUT as updateMe } from "@/app/api/me/account/route";
import {
    createAdminAccount,
    registerAccount,
    updateOwnAccount,
} from "@/lib/actions/accounts-actions";

const member: ExistingAccount = {
    id: 1,
    displayName: "Member",
    username: "member",
    email: "member@example.test",
    role: "member",
};
const bishopric: ExistingAccount = { ...member, id: 2, role: "bishopric" };
const admin: ExistingAccount = { ...member, id: 3, role: "admin" };
const data = {
    displayName: "Test User",
    username: "test_user",
    email: "test@example.test",
    password: "examplePassword1",
};
const context = { params: Promise.resolve({ id: "4" }) };

function request(method: string, value: unknown) {
    return jsonRequest("/api/accounts", method, value);
}

beforeEach(() => {
    vi.resetAllMocks();
});

describe("Account registration API", () => {
    it("validates input and prevents role selection at registration", async () => {
        expect(
            (await register(request("POST", { ...data, role: "admin" }))).status
        ).toBe(400);
        expect(
            (await register(request("POST", { ...data, email: "invalid" })))
                .status
        ).toBe(400);
        expect(
            (
                await register(
                    request("POST", { ...data, password: "a".repeat(73) })
                )
            ).status
        ).toBe(400);
        expect(models.createAccount).not.toHaveBeenCalled();
    });

    it("registers without returning a password", async () => {
        vi.mocked(models.createAccount).mockResolvedValue(member);
        const response = await register(request("POST", data));
        expect(response.status).toBe(201);
        const body = await response.json();
        expect(body.data).toEqual(member);
        expect(body.data).not.toHaveProperty("password");
        expect(body.data).not.toHaveProperty("passwordHash");
    });

    it("reports known unique conflicts and unexpected errors", async () => {
        vi.mocked(models.createAccount).mockRejectedValueOnce({
            code: "23505",
            constraint: "accounts_email_unique",
        });
        expect((await register(request("POST", data))).status).toBe(409);
        vi.mocked(models.createAccount).mockRejectedValueOnce({
            code: "23505",
            constraint: "accounts_username_unique",
        });
        expect((await register(request("POST", data))).status).toBe(409);
        vi.spyOn(console, "error").mockImplementation(() => {});
        vi.mocked(models.createAccount).mockRejectedValueOnce(
            new Error("Database unavailable")
        );
        expect((await register(request("POST", data))).status).toBe(500);
    });
});

describe("Account authorization API", () => {
    it("requires authentication and restricts listing to bishopric and admins", async () => {
        vi.mocked(getCurrentAccount).mockResolvedValue(null);
        expect((await listAccounts()).status).toBe(401);
        expect((await getMe()).status).toBe(401);
        vi.mocked(getCurrentAccount).mockResolvedValue(member);
        expect((await listAccounts()).status).toBe(403);
        vi.mocked(models.getAccounts).mockResolvedValue([member]);
        for (const actor of [bishopric, admin]) {
            vi.mocked(getCurrentAccount).mockResolvedValue(actor);
            expect((await listAccounts()).status).toBe(200);
        }
    });

    describe("Account form actions", () => {
        function form(values: Record<string, string>) {
            const data = new FormData();
            for (const [key, value] of Object.entries(values)) data.set(key, value);
            return data;
        }

        it("registers members without accepting a role", async () => {
            vi.mocked(models.createAccount).mockResolvedValue(member);
            expect((await registerAccount(form({ ...data, role: "admin" }))).success).toBe(true);
            expect(models.createAccount).toHaveBeenCalledWith(data);
        });

        it("requires authentication and updates only the current profile", async () => {
            vi.mocked(getCurrentAccount).mockResolvedValueOnce(null).mockResolvedValueOnce(member);
            expect((await updateOwnAccount(form(data))).success).toBe(false);
            vi.mocked(models.updateProfile).mockResolvedValue(member);
            expect((await updateOwnAccount(form({ ...data, role: "admin" }))).success).toBe(true);
            expect(models.updateProfile).toHaveBeenCalledWith(member.id, data);
        });

        it("restricts administrative creation and writes the role atomically", async () => {
            const input = form({ ...data, role: "bishopric" });
            vi.mocked(getCurrentAccount).mockResolvedValueOnce(bishopric).mockResolvedValueOnce(admin);
            expect((await createAdminAccount(input)).success).toBe(false);
            expect(models.createAccount).not.toHaveBeenCalled();
            vi.mocked(models.createAccount).mockResolvedValue(bishopric);
            expect((await createAdminAccount(input)).success).toBe(true);
            expect(models.createAccount).toHaveBeenCalledWith(data, "bishopric");
        });
    });

    it("lets bishopric read others but only admins update or delete them", async () => {
        const target = { ...member, id: 4 };
        vi.mocked(models.getAccountById).mockResolvedValue(target);
        vi.mocked(getCurrentAccount).mockResolvedValue(member);
        expect(
            (await getAccount(new Request("http://localhost"), context)).status
        ).toBe(403);
        vi.mocked(getCurrentAccount).mockResolvedValue(bishopric);
        expect(
            (await getAccount(new Request("http://localhost"), context)).status
        ).toBe(200);
        expect(
            (
                await updateAccount(
                    request("PUT", { ...data, role: "admin" }),
                    context
                )
            ).status
        ).toBe(403);
        expect(
            (
                await deleteAccount(
                    new Request("http://localhost", { method: "DELETE" }),
                    context
                )
            ).status
        ).toBe(403);
        vi.mocked(getCurrentAccount).mockResolvedValue(admin);
        vi.mocked(models.updateAccount).mockResolvedValue({
            ...target,
            role: "admin",
        });
        vi.mocked(models.deleteAccount).mockResolvedValue(true);
        expect(
            (
                await updateAccount(
                    request("PUT", { ...data, role: "admin" }),
                    context
                )
            ).status
        ).toBe(200);
        expect(
            (
                await deleteAccount(
                    new Request("http://localhost", { method: "DELETE" }),
                    context
                )
            ).status
        ).toBe(200);
    });

    it("updates only the current profile and rejects role changes", async () => {
        vi.mocked(getCurrentAccount).mockResolvedValue(member);
        expect(
            (await updateMe(request("PUT", { ...data, role: "admin" }))).status
        ).toBe(403);
        expect(models.updateProfile).not.toHaveBeenCalled();
        vi.mocked(models.updateProfile).mockResolvedValue(member);
        const response = await updateMe(request("PUT", data));
        expect(response.status).toBe(200);
        expect(models.updateProfile).toHaveBeenCalledWith(member.id, data);
    });

    it("returns validation and missing-account errors", async () => {
        vi.mocked(getCurrentAccount).mockResolvedValue(admin);
        const invalid = { params: Promise.resolve({ id: "abc" }) };
        expect(
            (await getAccount(new Request("http://localhost"), invalid)).status
        ).toBe(400);
        vi.mocked(models.getAccountById).mockResolvedValue(null);
        expect(
            (await getAccount(new Request("http://localhost"), context)).status
        ).toBe(404);
        vi.mocked(models.updateAccount).mockResolvedValue(null);
        expect(
            (
                await updateAccount(
                    request("PUT", { ...data, role: "member" }),
                    context
                )
            ).status
        ).toBe(404);
        vi.mocked(models.deleteAccount).mockResolvedValue(false);
        expect(
            (
                await deleteAccount(
                    new Request("http://localhost", { method: "DELETE" }),
                    context
                )
            ).status
        ).toBe(404);
    });
});
