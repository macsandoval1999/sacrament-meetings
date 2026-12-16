import type { Metadata } from "next";
import { Suspense } from "react";
import AdminOverview from "@/components/admin/AdminOverview";

export const metadata: Metadata = {
    title: "Admin Dashboard",
    description: "Manage users, meetings, and hymns.",
};

export default function AdminDashboardPage() {
    return (
        <Suspense fallback={<div role="status" aria-label="Loading admin overview" className="mt-8 h-48 motion-safe:animate-pulse rounded-2xl border border-border bg-surface" />}>
            <AdminOverview />
        </Suspense>
    );
}
