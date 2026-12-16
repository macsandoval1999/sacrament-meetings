import type { Metadata } from "next";
import { Suspense } from "react";
import AdminOverview from "@/components/admin/AdminOverview";
import SectionLoading from "@/components/behaviors/SectionLoading";

export const metadata: Metadata = {
    title: "Admin Dashboard",
    description: "Manage users, meetings, and hymns.",
};

export default function AdminDashboardPage() {
    return (
        <Suspense fallback={<SectionLoading label="Loading admin overview..." variant="admin-overview" />}>
            <AdminOverview />
        </Suspense>
    );
}
