"use client";

import Link from "next/link";
import { useActionState } from "react";
import { authenticate } from "@/lib/actions/accounts-actions";

export default function LoginPage() {
    const [error, action, pending] = useActionState(authenticate, undefined);
    const inputClass =
        "mt-1 min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2";
    return (
        <section className="mx-auto max-w-md">
            <h1 className="text-3xl font-semibold">Sign in</h1>
            <form
                action={action}
                className="mt-6 space-y-4 rounded-xl border border-border bg-surface p-6 shadow-sm"
            >
                <div>
                    <label
                        htmlFor="identifier"
                        className="text-sm font-semibold"
                    >
                        Email or username
                    </label>
                    <input
                        id="identifier"
                        name="identifier"
                        autoComplete="username"
                        required
                        className={inputClass}
                    />
                </div>
                <div>
                    <label htmlFor="password" className="text-sm font-semibold">
                        Password
                    </label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        required
                        className={inputClass}
                    />
                </div>
                {error && (
                    <p role="alert" className="text-sm text-red-700">
                        {error}
                    </p>
                )}
                <button
                    type="submit"
                    disabled={pending}
                    className="min-h-11 rounded-lg bg-action px-4 py-2 font-semibold text-foreground"
                >
                    Sign in
                </button>
            </form>
            <p className="mt-5 text-sm">
                New here?{" "}
                <Link
                    href="/register"
                    className="font-semibold text-accent underline"
                >
                    Create an account
                </Link>
            </p>
        </section>
    );
}
