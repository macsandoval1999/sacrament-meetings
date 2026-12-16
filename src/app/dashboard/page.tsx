import { Suspense } from "react";
import type { Metadata } from "next";
import DashboardContent from "@/components/accounts/DashboardContent";
import SectionLoading from "@/components/behaviors/SectionLoading";

export const metadata: Metadata = {
    title: "My Account",
    description: "View and update your Adobe Villa Ward account profile.",
};

export default function DashboardPage() {
    return (
        <Suspense
            fallback={
                <SectionLoading
                    label="Loading account..."
                    variant="meeting-details"
                />
            }
        >
            <DashboardContent />
        </Suspense>
    );
}
