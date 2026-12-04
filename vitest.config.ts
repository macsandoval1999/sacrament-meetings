import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
    resolve: {
        alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    test: {
        clearMocks: true,
        globalSetup: ["./tests/globalSetup.ts"],
        server: { deps: { inline: ["next-auth"] } },
    },
});
