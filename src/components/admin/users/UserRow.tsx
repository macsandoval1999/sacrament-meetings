import type { ExistingAccount } from "@/lib/interfaces/accounts";
import AdminAccountOptions from "../AdminAccountOptions";

export default function UserRow({
    account,
    canEdit,
}: {
    account: ExistingAccount;
    canEdit: boolean;
}) {
    return (
        <tr className="border-t border-border bg-surface transition-colors hover:bg-background">
            <td className="px-4 py-4 font-semibold">{account.displayName}</td>
            <td className="px-4 py-4">{account.username}</td>
            <td className="px-4 py-4">{account.email}</td>
            <td className="px-4 py-4">{account.role}</td>
            <td className="px-4 py-4">
                <AdminAccountOptions account={account} canEdit={canEdit} />
            </td>
        </tr>
    );
}
