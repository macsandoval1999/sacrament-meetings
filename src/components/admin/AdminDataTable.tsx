import type { ReactNode } from "react";

export default function AdminDataTable({
    columns,
    children,
    mobileChildren,
    empty,
    emptyText = "No records found.",
    startItem = 0,
    endItem = 0,
    totalItems = 0,
    itemLabel = "records",
}: {
    columns: string[];
    children: ReactNode;
    mobileChildren?: ReactNode;
    empty: boolean;
    emptyText?: string;
    startItem?: number;
    endItem?: number;
    totalItems?: number;
    itemLabel?: string;
}) {
    return (
        <div className="mt-6">
            <p className="mb-4 text-sm text-muted" role="status">
                Showing {startItem}-{endItem} of {totalItems} {itemLabel}
            </p>
            <div className="hidden overflow-x-auto rounded-xl border border-border md:block">
                <table className="w-full border-collapse text-left">
                    <thead className="bg-border/40 text-sm">
                        <tr>
                            {columns.map((column) => (
                                <th key={column} className="px-4 py-3">
                                    {column}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>{children}</tbody>
                </table>
                {empty && (
                    <p className="px-4 py-10 text-center text-muted">
                        {emptyText}
                    </p>
                )}
            </div>
            <div className="grid gap-4 md:hidden">
                {mobileChildren}
                {empty && (
                    <p className="rounded-xl border border-border bg-surface px-4 py-10 text-center text-muted">
                        {emptyText}
                    </p>
                )}
            </div>
        </div>
    );
}
