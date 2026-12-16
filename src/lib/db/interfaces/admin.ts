import type { ReactNode } from "react";
import type { MutationResult } from "@/lib/db/types/mutation-types";

export interface AdminFilterOption {
    value: string;
    label: string;
}

export interface AdminSortOption {
    value: string;
    label: string;
}

export interface AdminDataSearchFilterProps {
    searchLabel: string;
    searchPlaceholder: string;
    filterLabel?: string;
    filterOptions?: AdminFilterOption[];
    sortOptions: AdminSortOption[];
}

export interface AdminDataPaginationProps {
    page: number;
    totalPages: number;
}

export interface AdminDataTableProps {
    columns: string[];
    children: ReactNode;
    mobileChildren?: ReactNode;
    empty: boolean;
    emptyText?: string;
    startItem?: number;
    endItem?: number;
    totalItems?: number;
    itemLabel?: string;
}

export interface AdminDeleteDialogProps {
    title: string;
    description: string;
    action: (id: string) => Promise<MutationResult>;
    itemId: string;
    confirmLabel: string;
}

export interface AdminListPageProps {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}
