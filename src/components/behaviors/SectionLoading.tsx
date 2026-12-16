import type { ReactNode } from "react";
import type { SectionLoadingProps } from "@/lib/db/interfaces/section-loading";

const skeleton = "motion-safe:animate-pulse bg-border";

function SkeletonCard() {
    return (
        <article className="h-56 rounded-xl border border-border bg-surface p-6 shadow-sm">
            <div className={`h-3 w-24 ${skeleton}`} />
            <div className={`mt-6 h-6 w-3/4 ${skeleton}`} />
            <div className={`mt-6 h-4 w-1/2 ${skeleton}`} />
            <div className={`mt-8 h-4 w-28 ${skeleton}`} />
        </article>
    );
}

export default function SectionLoading({
    label,
    variant,
}: SectionLoadingProps) {
    let content: ReactNode;

    if (variant === "meetings") {
        content = (
            <div
                aria-hidden="true"
                className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3"
            >
                {Array.from({ length: 6 }, (_, index) => (
                    <SkeletonCard key={index} />
                ))}
            </div>
        );
    } else if (variant === "meeting-details") {
        content = (
            <div aria-hidden="true" className="motion-safe:animate-pulse">
                <div className={`h-4 w-28 ${skeleton}`} />
                <div className={`mt-4 h-10 w-2/3 ${skeleton}`} />
                <div className="mt-8 grid gap-6 md:grid-cols-2">
                    <div className="h-40 rounded-xl border border-border bg-surface" />
                    <div className="h-40 rounded-xl border border-border bg-surface" />
                </div>
                <div className="mt-6 h-[32rem] rounded-xl border border-border bg-surface" />
            </div>
        );
    } else if (variant === "meeting-form") {
        content = (
            <div
                aria-hidden="true"
                className="mt-6 grid max-w-3xl gap-6 rounded-xl border border-border bg-surface p-6 shadow-sm motion-safe:animate-pulse sm:grid-cols-2 sm:p-8"
            >
                <div className="sm:col-span-2">
                    <div className={`h-4 w-24 ${skeleton}`} />
                    <div className={`mt-2 h-12 rounded-lg ${skeleton}`} />
                </div>
                {Array.from({ length: 4 }, (_, index) => (
                    <div key={index}>
                        <div className={`h-4 w-28 ${skeleton}`} />
                        <div className={`mt-2 h-12 rounded-lg ${skeleton}`} />
                    </div>
                ))}
                <div className="sm:col-span-2">
                    <div className={`h-4 w-32 ${skeleton}`} />
                    <div className={`mt-2 h-28 rounded-lg ${skeleton}`} />
                </div>
                <div className="sm:col-span-2">
                    <div className={`h-4 w-36 ${skeleton}`} />
                    <div className={`mt-2 h-28 rounded-lg ${skeleton}`} />
                </div>
                <div className="h-11 w-36 rounded-lg sm:col-span-2 sm:justify-self-end">
                    <div className={`h-full rounded-lg ${skeleton}`} />
                </div>
            </div>
        );
    } else if (variant === "admin-overview") {
        content = (
            <div aria-hidden="true" className="mt-8 grid gap-4 md:grid-cols-3">
                {Array.from({ length: 3 }, (_, index) => (
                    <div key={index} className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
                        <div className={`h-4 w-20 ${skeleton}`} />
                        <div className={`mt-3 h-10 w-16 ${skeleton}`} />
                        <div className={`mt-3 h-4 w-3/4 ${skeleton}`} />
                        <div className={`mt-5 h-5 w-32 ${skeleton}`} />
                    </div>
                ))}
            </div>
        );
    } else if (variant === "admin-table") {
        content = (
            <div
                aria-hidden="true"
                className="mt-6 overflow-hidden rounded-xl border border-border"
            >
                {Array.from({ length: 6 }, (_, index) => (
                    <div
                        key={index}
                        className="grid min-h-16 grid-cols-4 gap-4 border-b border-border bg-surface px-4 py-4 last:border-b-0"
                    >
                        <div className={`rounded ${skeleton}`} />
                        <div className={`rounded ${skeleton}`} />
                        <div className={`rounded ${skeleton}`} />
                        <div className={`rounded ${skeleton}`} />
                    </div>
                ))}
            </div>
        );
    } else if (variant === "api-docs") {
        content = (
            <div
                aria-hidden="true"
                className="mt-6 rounded-xl border border-border bg-surface p-6 shadow-sm"
            >
                <div className={`h-8 w-48 rounded ${skeleton}`} />
                <div className="mt-6 grid gap-3">
                    <div className={`h-14 rounded ${skeleton}`} />
                    <div className={`h-14 rounded ${skeleton}`} />
                    <div className={`h-14 rounded ${skeleton}`} />
                </div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div className={`h-32 rounded ${skeleton}`} />
                    <div className={`h-32 rounded ${skeleton}`} />
                </div>
            </div>
        );
    } else {
        content = (
            <div
                aria-hidden="true"
                className="mt-6 max-w-xl"
            >
                <div className={`h-[4.5rem] rounded-lg border border-border bg-surface ${skeleton}`} />
            </div>
        );
    }

    return (
        <div role="status" aria-label={label} aria-live="polite">
            <span className="sr-only">{label}</span>
            {content}
        </div>
    );
}
