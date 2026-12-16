import { Suspense } from "react";
import SectionLoading from "@/components/behaviors/SectionLoading";
import UserList from "@/components/admin/users/UserList";
import type { Metadata } from "next";
import type { AdminListPageProps } from "@/lib/db/interfaces/admin";

export const metadata: Metadata = {
    title: "Admin - Users",
    description: "Search, filter, view, edit, and delete ward user accounts.",
};

export default function UsersPage({ searchParams }: AdminListPageProps) {
    return (
        <section>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-accent">Accounts</p>
            <h2 className="mt-3 text-2xl font-semibold">Users</h2>
            <Suspense fallback={<SectionLoading label="Loading users..." variant="admin-table" />}>
                <UserList searchParams={searchParams} />
            </Suspense>
        </section>
    );
}
