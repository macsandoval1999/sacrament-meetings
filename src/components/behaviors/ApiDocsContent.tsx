import { connection } from "next/server";
import { redirect } from "next/navigation";
import ApiDocsClient from "@/components/behaviors/ApiDocsClient";
import { getCurrentAccount } from "@/lib/auth/access";
import swaggerSpec from "@/lib/swagger.json";

export default async function ApiDocsContent() {
    await connection();
    const current = await getCurrentAccount();
    if (current?.role !== "admin") {
        redirect("/");
    }

    return <ApiDocsClient spec={swaggerSpec} />;
}
