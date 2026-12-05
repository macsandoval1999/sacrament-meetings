import type { Metadata } from "next";
import ApiDocsClient from "@/components/behaviors/ApiDocsClient";

export const metadata: Metadata = {
    title: "API Documentation",
    description:
        "Swagger API documentation for Adobe Villa Ward sacrament meeting services.",
};

export default function ApiDocsPage() {
    return <ApiDocsClient />;
}
