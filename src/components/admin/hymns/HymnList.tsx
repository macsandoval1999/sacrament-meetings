import type { ExistingHymn } from "@/lib/interfaces/hymns";
import { connection } from "next/server";
import { getAllHymns } from "@/lib/db/models/hymns-models";
import { getCurrentAccount } from "@/lib/auth/access";
import AdminToolbar from "../AdminDataSearchFilter";
import AdminPagination from "../AdminDataPagination";
import AdminTable from "../AdminDataTable";
import HymnRow from "./HymnRow";
import HymnCard from "./HymnCard";

const ITEMS_PER_PAGE = 10;

export default async function HymnList({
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
    const sort = typeof params.sort === "string" ? params.sort : "id-asc";
    const pageParam = typeof params.page === "string" ? Number(params.page) : 1;
    const page =
        Number.isSafeInteger(pageParam) && pageParam > 0 ? pageParam : 1;
    const current = await getCurrentAccount();
    let hymns = await getAllHymns();

    hymns = hymns.filter((hymn) => {
        if (!query) return true;
        if (filter === "id") return String(hymn.id).includes(query);
        if (filter === "title") {
            return hymn.title.toLowerCase().includes(query);
        }
        return (
            String(hymn.id).includes(query) ||
            hymn.title.toLowerCase().includes(query)
        );
    });

    const [field, order] = sort.split("-");
    hymns = [...hymns].sort((left, right) => {
        let comparison = left.id - right.id;
        if (field === "title") {
            comparison = left.title.localeCompare(right.title);
        }
        if (order === "desc") return comparison * -1;
        return comparison;
    });

    const totalPages = Math.max(1, Math.ceil(hymns.length / ITEMS_PER_PAGE));
    const safePage = Math.min(page, totalPages);
    const rows = hymns.slice(
        (safePage - 1) * ITEMS_PER_PAGE,
        safePage * ITEMS_PER_PAGE
    );
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    const startItem = rows.length > 0 ? start + 1 : 0;
    const endItem = rows.length > 0 ? startItem + rows.length - 1 : 0;

    return (
        <div>
            <AdminToolbar
                searchLabel="Search hymns"
                searchPlaceholder="Search number or title"
                filterLabel="Search field"
                filterOptions={[
                    { value: "id", label: "Hymn number" },
                    { value: "title", label: "Title" },
                ]}
                sortOptions={[
                    { value: "id-asc", label: "Number: low to high" },
                    { value: "id-desc", label: "Number: high to low" },
                    { value: "title-asc", label: "Title: A to Z" },
                    { value: "title-desc", label: "Title: Z to A" },
                ]}
            />
            <AdminTable
                columns={["Number", "Title", "Actions"]}
                empty={rows.length === 0}
                emptyText="No hymns found."
                startItem={startItem}
                endItem={endItem}
                totalItems={hymns.length}
                itemLabel="hymns"
                mobileChildren={rows.map((hymn: ExistingHymn) => (
                    <HymnCard
                        key={hymn.id}
                        hymn={hymn}
                        canEdit={
                            current?.role === "bishopric" ||
                            current?.role === "admin"
                        }
                    />
                ))}
            >
                {rows.map((hymn: ExistingHymn) => (
                    <HymnRow
                        key={hymn.id}
                        hymn={hymn}
                        canEdit={
                            current?.role === "bishopric" ||
                            current?.role === "admin"
                        }
                    />
                ))}
            </AdminTable>
            <AdminPagination page={safePage} totalPages={totalPages} />
        </div>
    );
}
