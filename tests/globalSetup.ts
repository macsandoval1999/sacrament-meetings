export function setup() {
    const previousSecret = process.env.AUTH_SECRET;
    const previousUrl = process.env.AUTH_URL;

    process.env.AUTH_SECRET = "test-only-secret-that-is-never-used-in-production";
    process.env.AUTH_URL = "http://localhost:3000";

    return () => {
        if (previousSecret === undefined) delete process.env.AUTH_SECRET;
        else process.env.AUTH_SECRET = previousSecret;

        if (previousUrl === undefined) delete process.env.AUTH_URL;
        else process.env.AUTH_URL = previousUrl;
    };
}