import { connection } from "next/server";
import { requireMeetingManagerPage } from "@/lib/auth/access";
import type { ManagerPageAccessProps } from "@/lib/db/interfaces/layout";

export default async function ManagerPageAccess({
    children,
}: ManagerPageAccessProps) {
    await connection();
    await requireMeetingManagerPage();
    return children;
}
