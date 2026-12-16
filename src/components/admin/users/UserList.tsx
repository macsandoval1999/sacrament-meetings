import type { ExistingAccount } from "@/lib/db/interfaces/accounts";
import type { AdminListPageProps } from "@/lib/db/interfaces/admin";
import { connection } from "next/server";
import { getAccounts } from "@/lib/db/models/accounts-models";
import { requireMeetingManagerPage } from "@/lib/auth/access";
import AdminDataSearchFilter from "../AdminDataSearchFilter";
import AdminDataPagination from "../AdminDataPagination";
import AdminDataTable from "../AdminDataTable";
import UserRow from "./UserRow";
import UserCard from "./UserCard";
import CreateAccountButton from "./CreateAccountButton";

const ITEMS_PER_PAGE = 10;

export default async function UserList({
    searchParams,
}: AdminListPageProps) {
    await connection();
    const params = await searchParams;
    let query = "";
    if (typeof params.query === "string") {
        query = params.query.trim().toLowerCase();
    }
    let filter = "";
    if (typeof params.filter === "string") {
        filter = params.filter;
    }
    let sort = "displayName-asc";
    if (typeof params.sort === "string") {
        sort = params.sort;
    }
    let pageParam = 1;
    if (typeof params.page === "string") {
        pageParam = Number(params.page);
    }
    let page = 1;
    if (Number.isSafeInteger(pageParam) && pageParam > 0) {
        page = pageParam;
    }
    const current = await requireMeetingManagerPage();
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
    let startItem = 0;
    if (rows.length > 0) {
        startItem = start + 1;
    }
    let endItem = 0;
    if (rows.length > 0) {
        endItem = startItem + rows.length - 1;
    }
    let createButton = null;
    if (current?.role === "admin") {
        createButton = <CreateAccountButton />;
    }

    return (
        <div>
            <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
                <div className="min-w-72 flex-1">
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
                </div>
                {createButton}
            </div>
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
