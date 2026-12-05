import type { ExistingAccount } from "@/lib/interfaces/accounts";
import { connection } from "next/server";
import { getAccounts } from "@/lib/db/models/accounts-models";
import AdminDataSearchFilter from "../AdminDataSearchFilter";
import AdminDataPagination from "../AdminDataPagination";
import AdminDataTable from "../AdminDataTable";
import UserRow from "./UserRow";
import UserCard from "./UserCard";

const ITEMS_PER_PAGE = 10;

export default async function UserList({
    searchParams,
}: {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
    await connection();
    const params = await searchParams;
    const query =
        typeof params.query === "string"
            ? params.query.trim().toLowerCase()
            : "";
    const filter = typeof params.filter === "string" ? params.filter : "";
    const sort =
        typeof params.sort === "string" ? params.sort : "displayName-asc";
    const pageParam = typeof params.page === "string" ? Number(params.page) : 1;
    const page =
        Number.isSafeInteger(pageParam) && pageParam > 0 ? pageParam : 1;
    const accounts = await getAccounts();

    let filtered = accounts.filter((account) => {
        if (filter && account.role !== filter) return false;
        if (!query) return true;
        return `${account.displayName} ${account.username} ${account.email} ${account.role}`
            .toLowerCase()
            .includes(query);
    });

    const [field, order] = sort.split("-");
    filtered = [...filtered].sort((left, right) => {
        let comparison = 0;
        if (field === "id") comparison = left.id - right.id;
        if (field === "displayName") {
            comparison = left.displayName.localeCompare(right.displayName);
        }
        if (field === "username") {
            comparison = left.username.localeCompare(right.username);
        }
        if (field === "email") {
            comparison = left.email.localeCompare(right.email);
        }
        if (field === "role") {
            comparison = left.role.localeCompare(right.role);
        }
        if (order === "desc") return comparison * -1;
        return comparison;
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    const rows = filtered.slice(start, start + ITEMS_PER_PAGE);
    const startItem = rows.length > 0 ? start + 1 : 0;
    const endItem = rows.length > 0 ? startItem + rows.length - 1 : 0;

    return (
        <div>
            <AdminDataSearchFilter
                searchLabel="Search users"
                searchPlaceholder="Search name, username, email, or role"
                filterLabel="Filter by role"
                filterOptions={[
                    { value: "member", label: "Member" },
                    { value: "bishopric", label: "Bishopric" },
                    { value: "admin", label: "Admin" },
                ]}
                sortOptions={[
                    { value: "displayName-asc", label: "Name: A to Z" },
                    { value: "displayName-desc", label: "Name: Z to A" },
                    { value: "username-asc", label: "Username: A to Z" },
                    { value: "email-asc", label: "Email: A to Z" },
                    { value: "role-asc", label: "Role: A to Z" },
                    { value: "id-desc", label: "Newest ID" },
                ]}
            />
            <AdminDataTable
                columns={["Name", "Username", "Email", "Role", "Actions"]}
                empty={rows.length === 0}
                emptyText="No users found."
                startItem={startItem}
                endItem={endItem}
                totalItems={filtered.length}
                itemLabel="users"
                mobileChildren={rows.map((account: ExistingAccount) => (
                    <UserCard
                        key={account.id}
                        account={account}
                        canEdit={true}
                    />
                ))}
            >
                {rows.map((account: ExistingAccount) => (
                    <UserRow
                        key={account.id}
                        account={account}
                        canEdit={true}
                    />
                ))}
            </AdminDataTable>
            <AdminDataPagination page={safePage} totalPages={totalPages} />
        </div>
    );
}
