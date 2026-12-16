import type { Metadata } from "next";
import { Suspense } from "react";
import ApiDocsContent from "@/components/behaviors/ApiDocsContent";
import SectionLoading from "@/components/behaviors/SectionLoading";

export const metadata: Metadata = {
    title: "API Documentation",
    description:
        "Swagger API documentation for Adobe Villa Ward sacrament meeting services.",
};

export default function ApiDocsPage() {
    return (
        <Suspense fallback={<SectionLoading label="Loading API documentation..." variant="api-docs" />}>
            <ApiDocsContent />
        </Suspense>
    );
}
