import { connection } from "next/server";
import MeetingList from "@/components/meetings/MeetingsList";
import { canManageMeetings, getCurrentAccount } from "@/lib/auth/access";

export default async function MeetingsWithAccess() {
    await connection();
    const account = await getCurrentAccount();
    let canManage = false;
    if (account) canManage = canManageMeetings(account.role);
    return <MeetingList canManage={canManage} />;
}
