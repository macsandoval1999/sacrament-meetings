import Link from "next/link";
import AccountForm from "@/components/accounts/AccountForm";

export default function RegisterPage() {
    return (
        <section className="mx-auto max-w-md">
            <h1 className="text-3xl font-semibold">Create an account</h1>
            <p className="mb-6 mt-3 text-muted">Join as a member to manage your account.</p>
            <AccountForm mode="register" />
            <p className="mt-5 text-sm">Already have an account? <Link href="/login" className="font-semibold text-accent underline">Sign in</Link></p>
        </section>
    );
}
