"use client";

import dynamic from "next/dynamic";
import "swagger-ui-react/swagger-ui.css";
import swaggerSpec from "../../../public/swagger.json";
import SectionLoading from "@/components/behaviors/SectionLoading";

const SwaggerUI = dynamic(() => import("swagger-ui-react"), {
    ssr: false,
    loading: () => (
        <SectionLoading
            label="Loading API documentation..."
            variant="api-docs"
        />
    ),
});

export default function ApiDocsClient() {
    return (
        <div className="rounded-xl bg-white p-4 text-slate-900 [color-scheme:light] sm:p-6">
            <SwaggerUI spec={swaggerSpec} />
        </div>
    );
}
