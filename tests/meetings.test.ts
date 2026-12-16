import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ExistingAccount } from "@/lib/db/interfaces/accounts";
import type { NewSacramentMeeting } from "@/lib/db/interfaces/meetings";
import type { Session } from "next-auth";
import { jsonRequest } from "./test-utils";

const authMock = vi.hoisted(() => vi.fn<() => Promise<Session | null>>());
vi.mock("@/lib/auth/auth", () => ({ auth: authMock }));
vi.mock("@/lib/db/models/accounts-models", () => ({
    getAccountById: vi.fn(),
}));
vi.mock("@/lib/db/models/meetings-models", () => ({
    createMeeting: vi.fn(),
    deleteMeeting: vi.fn(),
    getMeetingByDate: vi.fn(),
    getMeetingById: vi.fn(),
    getMeetingsCount: vi.fn(),
    getPaginatedMeetings: vi.fn(),
    updateMeeting: vi.fn(),
    ITEMS_PER_PAGE: 6,
}));
vi.mock("@/lib/db/utils/meetings-validation", async (importOriginal) => {
    const actual =
        await importOriginal<
            typeof import("@/lib/db/utils/meetings-validation")
        >();
    return { ...actual, validateMeetingHymns: vi.fn().mockResolvedValue({}) };
});

import { getAccountById } from "@/lib/db/models/accounts-models";
import * as models from "@/lib/db/models/meetings-models";
import { GET as GET_LIST, POST } from "@/app/api/meetings/route";
import { GET, PUT, DELETE } from "@/app/api/meetings/[id]/route";
import {
    createMeeting,
    updateMeeting,
    deleteMeeting,
} from "@/lib/actions/meetings-actions";

const member: ExistingAccount = {
    id: 1,
    displayName: "Member",
    username: "member",
    email: "member@example.test",
    role: "member",
};
const meeting = {
    date: "2030-01-06",
    meeting_type: "regular",
    presiding: "Leader",
    conducting: "Leader",
    announcements: [],
    opening_hymn_id: 1,
    opening_prayer: "Member",
    ward_business: [],
    stake_business: false,
    sacrament_hymn_id: 2,
    speakers: [],
    closing_hymn_id: 3,
    closing_prayer: "Member",
};
const saved: NewSacramentMeeting = {
    id: 1,
    date: meeting.date,
    meeting_type: "regular",
    presiding: meeting.presiding,
    conducting: meeting.conducting,
    announcements: [],
    opening_hymn: { id: 1, title: "Opening" },
    opening_prayer: meeting.opening_prayer,
    ward_business: [],
    stake_business: false,
    sacrament_hymn: { id: 2, title: "Sacrament" },
    speakers: [],
    closing_hymn: { id: 3, title: "Closing" },
    closing_prayer: meeting.closing_prayer,
};
const context = { params: Promise.resolve({ id: "1" }) };

function request(method: string) {
    return jsonRequest("/api/meetings/1", method, meeting);
}

function setActor(account: ExistingAccount | null) {
    if (account) {
        authMock.mockResolvedValue({
            user: {
                id: String(account.id),
                username: account.username,
                role: account.role,
            },
            expires: "2100-01-01",
        });
    } else {
        authMock.mockResolvedValue(null);
    }
    vi.mocked(getAccountById).mockResolvedValue(account);
}

beforeEach(() => {
    vi.clearAllMocks();
    setActor(null);
});

describe("Meeting mutation authorization", () => {
    it("keeps meeting reads public", async () => {
        vi.mocked(models.getPaginatedMeetings).mockResolvedValue([saved]);
        vi.mocked(models.getMeetingsCount).mockResolvedValue(1);
        vi.mocked(models.getMeetingById).mockResolvedValue(saved);
        expect(
            (await GET_LIST(new Request("http://localhost/api/meetings")))
                .status
        ).toBe(200);
        expect(
            (await GET(new Request("http://localhost/api/meetings/1"), context))
                .status
        ).toBe(200);
        expect(authMock).not.toHaveBeenCalled();
    });

    it("rejects unauthenticated and member requests before database access", async () => {
        for (const actor of [null, member]) {
            setActor(actor);
            let status = 401;
            if (actor) status = 403;
            expect((await POST(request("POST"))).status).toBe(status);
            expect((await PUT(request("PUT"), context)).status).toBe(status);
            expect(
                (
                    await DELETE(
                        new Request("http://localhost", { method: "DELETE" }),
                        context
                    )
                ).status
            ).toBe(status);
        }
        expect(models.createMeeting).not.toHaveBeenCalled();
        expect(models.updateMeeting).not.toHaveBeenCalled();
        expect(models.deleteMeeting).not.toHaveBeenCalled();
    });

    it("allows bishopric and admin requests to reach validation", async () => {
        for (const role of ["bishopric", "admin"] as const) {
            setActor({ ...member, role });
            expect(
                (
                    await POST(
                        new Request("http://localhost", {
                            method: "POST",
                            headers: { "content-type": "application/json" },
                            body: "{}",
                        })
                    )
                ).status
            ).toBe(400);
            const invalid = { params: Promise.resolve({ id: "bad" }) };
            expect((await PUT(request("PUT"), invalid)).status).toBe(400);
            expect(
                (
                    await DELETE(
                        new Request("http://localhost", { method: "DELETE" }),
                        invalid
                    )
                ).status
            ).toBe(400);
        }
    });

    it("allows bishopric and admins to create, update and delete meetings", async () => {
        vi.mocked(models.getMeetingByDate).mockResolvedValue(null);
        vi.mocked(models.createMeeting).mockResolvedValue(saved);
        vi.mocked(models.updateMeeting).mockResolvedValue(saved);
        vi.mocked(models.deleteMeeting).mockResolvedValue(saved);
        for (const role of ["bishopric", "admin"] as const) {
            setActor({ ...member, role });
            expect((await POST(request("POST"))).status).toBe(201);
            expect((await PUT(request("PUT"), context)).status).toBe(200);
            expect(
                (
                    await DELETE(
                        new Request("http://localhost", { method: "DELETE" }),
                        context
                    )
                ).status
            ).toBe(200);
        }
    });

    it("blocks direct server action calls when access is denied", async () => {
        setActor(member);
        const state = { message: "", errors: {} };
        await expect(createMeeting(state, new FormData())).rejects.toThrow(
            "Bishopric or admin"
        );
        await expect(updateMeeting("1", state, new FormData())).rejects.toThrow(
            "Bishopric or admin"
        );
        await expect(deleteMeeting("1")).rejects.toThrow("Bishopric or admin");
        expect(models.createMeeting).not.toHaveBeenCalled();
        expect(models.updateMeeting).not.toHaveBeenCalled();
        expect(models.deleteMeeting).not.toHaveBeenCalled();
    });
});
