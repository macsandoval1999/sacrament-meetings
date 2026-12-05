import type { ExistingAccount } from "@/lib/interfaces/accounts";
import AdminAccountOptions from "../AdminAccountOptions";

export default function UserCard({
    account,
    canEdit,
}: {
    account: ExistingAccount;
    canEdit: boolean;
}) {
    return (
        <article className="rounded-xl border border-border bg-surface p-5 shadow-sm">
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <p className="text-sm text-muted">Name</p>
                    <h3 className="mt-1 font-semibold">{account.displayName}</h3>
                </div>
                <span className="shrink-0 rounded-full border border-border px-3 py-1 text-xs font-semibold">
                    {account.role}
                </span>
            </div>
            <dl className="mt-4 grid gap-3">
                <div>
                    <dt className="text-xs text-muted">Username</dt>
                    <dd className="mt-1 break-words">{account.username}</dd>
                </div>
                <div>
                    <dt className="text-xs text-muted">Email</dt>
                    <dd className="mt-1 break-words">{account.email}</dd>
                </div>
            </dl>
            <div className="mt-5 border-t border-border pt-4">
                <AdminAccountOptions account={account} canEdit={canEdit} />
            </div>
        </article>
    );
}
