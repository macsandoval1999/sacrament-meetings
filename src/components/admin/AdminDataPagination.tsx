"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { AdminDataPaginationProps } from "@/lib/db/interfaces/admin";

export default function AdminDataPagination({
    page,
    totalPages,
}: AdminDataPaginationProps) {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    if (totalPages <= 1) return null;

    function pageUrl(nextPage: number) {
        const params = new URLSearchParams(searchParams.toString());
        params.set("page", String(nextPage));
        return `${pathname}?${params}`;
    }

    return (
        <nav aria-label="Admin pagination" className="mt-6 flex items-center justify-between border-t border-border pt-5">
            {page > 1 ? (
                <Link href={pageUrl(page - 1)} className="rounded-md px-3 py-2 font-semibold hover:bg-surface">
                    &larr; Previous
                </Link>
            ) : (
                <span className="px-3 py-2 text-muted opacity-60">&larr; Previous</span>
            )}
            <p aria-live="polite" className="text-sm text-muted">
                Page {page} of {totalPages}
            </p>
            {page < totalPages ? (
                <Link href={pageUrl(page + 1)} className="rounded-md px-3 py-2 font-semibold hover:bg-surface">
                    Next &rarr;
                </Link>
            ) : (
                <span className="px-3 py-2 text-muted opacity-60">Next &rarr;</span>
            )}
        </nav>
    );
}
