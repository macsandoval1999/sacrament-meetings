export function jsonRequest(path: string, method: string, body: unknown) {
    return new Request(`http://localhost${path}`, {
        method,
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
    });
}

export function cookieHeader(response: Response, name: string) {
    const cookie = response.headers
        .getSetCookie()
        .find((value) => value.startsWith(`${name}=`));

    if (!cookie) throw new Error(`Missing ${name} cookie in response.`);
    return cookie.split(";")[0];
}