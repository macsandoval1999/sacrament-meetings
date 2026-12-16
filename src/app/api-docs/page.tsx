import type { Metadata } from "next";
import { getCurrentAccount } from "@/lib/auth/access";
import { redirect } from "next/navigation";
import ApiDocsClient from "@/components/behaviors/ApiDocsClient";
import swaggerSpec from "@/lib/swagger.json";

export const metadata: Metadata = {
    title: "API Documentation",
    description:
        "Swagger API documentation for Adobe Villa Ward sacrament meeting services.",
};

export default async function ApiDocsPage() {
    const current = await getCurrentAccount();
    if (current?.role !== "admin") {
        redirect("/");
    }

    return <ApiDocsClient spec={swaggerSpec} />;
}
