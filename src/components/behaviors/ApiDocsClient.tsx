"use client";

import dynamic from "next/dynamic";
import "swagger-ui-react/swagger-ui.css";
import SectionLoading from "@/components/behaviors/SectionLoading";
import type { ApiDocsClientProps } from "@/lib/db/interfaces/api-docs";

const SwaggerUI = dynamic(() => import("swagger-ui-react"), {
    ssr: false,
    loading: () => (
        <SectionLoading
            label="Loading API documentation..."
            variant="api-docs"
        />
    ),
});

export default function ApiDocsClient({ spec }: ApiDocsClientProps) {
    return (
        <div className="rounded-xl bg-white p-4 text-slate-900 [color-scheme:light] sm:p-6">
            <SwaggerUI spec={spec} />
        </div>
    );
}
