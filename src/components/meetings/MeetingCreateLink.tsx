import Link from "next/link";
import { connection } from "next/server";
import { canManageMeetings, getCurrentAccount } from "@/lib/auth/access";

export default async function MeetingCreateLink() {
    await connection();
    const account = await getCurrentAccount();
    if (!account || !canManageMeetings(account.role)) return null;
    return (
        <Link
            href="/meetings/new"
            className="mt-5 inline-block rounded-lg bg-action px-4 py-3 font-semibold text-foreground hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
            Create a meeting
        </Link>
    );
}
