import { afterEach, describe, expect, it, vi } from "vitest";

const { neonMock, sqlMock } = vi.hoisted(() => {
    const sqlMock = vi.fn();
    return { neonMock: vi.fn(() => sqlMock), sqlMock };
});

vi.mock("@neondatabase/serverless", () => ({ neon: neonMock }));

import { getAccounts } from "@/lib/db/models/accounts-models";
import { getAllHymns } from "@/lib/db/models/hymns-models";
import { getMeetingsCount } from "@/lib/db/models/meetings-models";

afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetAllMocks();
});

describe("model database client", () => {
    it("uses POSTGRES_URL for each model when DATABASE_URL is absent", async () => {
        vi.stubEnv("DATABASE_URL", undefined);
        vi.stubEnv("POSTGRES_URL", "postgresql://localhost/fallback");
        neonMock.mockReturnValue(sqlMock);
        sqlMock
            .mockResolvedValueOnce([])
            .mockResolvedValueOnce([])
            .mockResolvedValueOnce([{ count: "0" }]);

        await expect(getAccounts()).resolves.toEqual([]);
        await expect(getAllHymns()).resolves.toEqual([]);
        await expect(getMeetingsCount()).resolves.toBe(0);
        expect(neonMock).toHaveBeenCalledTimes(3);
        expect(neonMock).toHaveBeenCalledWith("postgresql://localhost/fallback");
    });

    it("prefers DATABASE_URL when both URLs are configured", async () => {
        vi.stubEnv("DATABASE_URL", "postgresql://localhost/primary");
        vi.stubEnv("POSTGRES_URL", "postgresql://localhost/fallback");
        neonMock.mockReturnValue(sqlMock);
        sqlMock
            .mockResolvedValueOnce([])
            .mockResolvedValueOnce([])
            .mockResolvedValueOnce([{ count: "0" }]);

        await getAccounts();
        await getAllHymns();
        await getMeetingsCount();
        expect(neonMock).toHaveBeenCalledTimes(3);
        expect(neonMock).toHaveBeenCalledWith("postgresql://localhost/primary");
    });

    it("reports missing configuration from each model", async () => {
        vi.stubEnv("DATABASE_URL", undefined);
        vi.stubEnv("POSTGRES_URL", undefined);

        const message = "DATABASE_URL or POSTGRES_URL is not configured.";
        await expect(getAccounts()).rejects.toThrow(message);
        await expect(getAllHymns()).rejects.toThrow(message);
        await expect(getMeetingsCount()).rejects.toThrow(message);
        expect(neonMock).not.toHaveBeenCalled();
    });
});
