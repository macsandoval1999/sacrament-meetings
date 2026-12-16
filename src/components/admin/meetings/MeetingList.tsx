import type { NewSacramentMeeting } from "@/lib/db/interfaces/meetings";
import type { AdminListPageProps } from "@/lib/db/interfaces/admin";
import Link from "next/link";
import { connection } from "next/server";
import { getPaginatedMeetings } from "@/lib/db/models/meetings-models";
import { getAllHymns } from "@/lib/db/models/hymns-models";
import { requireMeetingManagerPage } from "@/lib/auth/access";
import AdminDataSearchFilter from "../AdminDataSearchFilter";
import AdminDataPagination from "../AdminDataPagination";
import AdminDataTable from "../AdminDataTable";
import MeetingRow from "./MeetingRow";
import MeetingCard from "./MeetingCard";

const ITEMS_PER_PAGE = 10;

export default async function MeetingList({
    searchParams,
}: AdminListPageProps) {
    await connection();
    const params = await searchParams;
    let query = "";
    if (typeof params.query === "string") {
        query = params.query.trim();
    }
    let filter = "";
    if (typeof params.filter === "string") {
        filter = params.filter;
    }
    let sort = "date-desc";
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
    const hymns = await getAllHymns();
    let meetings = await getPaginatedMeetings(query, 1, 1000);

    if (filter) {
        meetings = meetings.filter(
            (meeting) => meeting.meeting_type === filter
        );
    }

    const [field, order] = sort.split("-");
    meetings = [...meetings].sort((left, right) => {
        let comparison = left.date.localeCompare(right.date);
        if (field === "presiding") {
            comparison = left.presiding.localeCompare(right.presiding);
        }
        if (field === "conducting") {
            comparison = left.conducting.localeCompare(right.conducting);
        }
        if (field === "type") {
            comparison = left.meeting_type.localeCompare(right.meeting_type);
        }
        if (order === "desc") return comparison * -1;
        return comparison;
    });

    const totalPages = Math.max(1, Math.ceil(meetings.length / ITEMS_PER_PAGE));
    const safePage = Math.min(page, totalPages);
    const rows = meetings.slice(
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
    if (current?.role === "bishopric" || current?.role === "admin") {
        createButton = (
            <Link
                href="/meetings/new"
                className="min-h-11 rounded-lg bg-action px-4 py-3 font-semibold hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
                Create meeting
            </Link>
        );
    }

    return (
        <div>
            <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
                <div className="min-w-72 flex-1">
                    <AdminDataSearchFilter
                        searchLabel="Search meetings"
                        searchPlaceholder="Search date, type, leader, or agenda"
                        filterLabel="Filter by type"
                        filterOptions={[
                            { value: "regular", label: "Regular" },
                            { value: "testimony", label: "Testimony" },
                            { value: "stake", label: "Stake" },
                            { value: "general", label: "General" },
                        ]}
                        sortOptions={[
                            { value: "date-desc", label: "Date: newest first" },
                            { value: "date-asc", label: "Date: oldest first" },
                            {
                                value: "presiding-asc",
                                label: "Presiding: A to Z",
                            },
                            {
                                value: "conducting-asc",
                                label: "Conducting: A to Z",
                            },
                            { value: "type-asc", label: "Type: A to Z" },
                        ]}
                    />
                </div>
                {createButton}
            </div>
            <AdminDataTable
                columns={["Date", "Type", "Presiding", "Conducting", "Actions"]}
                empty={rows.length === 0}
                emptyText="No meetings found."
                startItem={startItem}
                endItem={endItem}
                totalItems={meetings.length}
                itemLabel="meetings"
                mobileChildren={rows.map((meeting: NewSacramentMeeting) => (
                    <MeetingCard
                        key={meeting.id}
                        meeting={meeting}
                        hymns={hymns}
                        canEdit={
                            current?.role === "bishopric" ||
                            current?.role === "admin"
                        }
                    />
                ))}
            >
                {rows.map((meeting: NewSacramentMeeting) => (
                    <MeetingRow
                        key={meeting.id}
                        meeting={meeting}
                        hymns={hymns}
                        canEdit={
                            current?.role === "bishopric" ||
                            current?.role === "admin"
                        }
                    />
                ))}
            </AdminDataTable>
            <AdminDataPagination page={safePage} totalPages={totalPages} />
        </div>
    );
}
