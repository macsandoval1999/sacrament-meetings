"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";

interface FilterOption {
    value: string;
    label: string;
}

interface SortOption {
    value: string;
    label: string;
}

export default function AdminDataSearchFilter({
    searchLabel,
    searchPlaceholder,
    filterLabel,
    filterOptions,
    sortOptions,
}: {
    searchLabel: string;
    searchPlaceholder: string;
    filterLabel?: string;
    filterOptions?: FilterOption[];
    sortOptions: SortOption[];
}) {
    const pathname = usePathname();
    const router = useRouter();
    const searchParams = useSearchParams();

    function replaceParam(name: string, value: string) {
        const params = new URLSearchParams(searchParams.toString());
        if (value) params.set(name, value);
        else params.delete(name);
        params.delete("page");
        router.replace(params.size > 0 ? `${pathname}?${params}` : pathname);
    }

    const handleSearch = useDebouncedCallback((value: string) => {
        replaceParam("query", value.trim());
    }, 300);

    return (
        <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div>
                <label htmlFor="admin-search" className="text-sm font-semibold">
                    {searchLabel}
                </label>
                <input
                    id="admin-search"
                    type="search"
                    placeholder={searchPlaceholder}
                    defaultValue={searchParams.get("query") ?? ""}
                    onChange={(event) => handleSearch(event.target.value)}
                    className="mt-2 min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                />
            </div>
            {filterLabel && filterOptions && (
                <div>
                    <label htmlFor="admin-filter" className="text-sm font-semibold">
                        {filterLabel}
                    </label>
                    <select
                        id="admin-filter"
                        defaultValue={searchParams.get("filter") ?? ""}
                        onChange={(event) => replaceParam("filter", event.target.value)}
                        className="mt-2 min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                        <option value="">All</option>
                        {filterOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>
            )}
            <div>
                <label htmlFor="admin-sort" className="text-sm font-semibold">
                    Sort and order
                </label>
                <select
                    id="admin-sort"
                    defaultValue={searchParams.get("sort") ?? sortOptions[0]?.value ?? ""}
                    onChange={(event) => replaceParam("sort", event.target.value)}
                    className="mt-2 min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                    {sortOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
}
