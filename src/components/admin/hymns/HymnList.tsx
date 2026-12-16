import type { ExistingHymn } from "@/lib/db/interfaces/hymns";
import type { AdminListPageProps } from "@/lib/db/interfaces/admin";
import { connection } from "next/server";
import { getAllHymns } from "@/lib/db/models/hymns-models";
import { requireMeetingManagerPage } from "@/lib/auth/access";
import AdminToolbar from "../AdminDataSearchFilter";
import AdminPagination from "../AdminDataPagination";
import AdminTable from "../AdminDataTable";
import HymnRow from "./HymnRow";
import HymnCard from "./HymnCard";
import CreateHymnButton from "./CreateHymnButton";

const ITEMS_PER_PAGE = 10;

export default async function HymnList({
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
    let sort = "id-asc";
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
        createButton = <CreateHymnButton />;
    }

    return (
        <div>
            <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
                <div className="min-w-72 flex-1">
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
                </div>
                {createButton}
            </div>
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
