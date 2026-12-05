import type { ExistingHymn } from "@/lib/interfaces/hymns";
import HymnAdminControls from "./HymnAdminControls";

export default function HymnCard({
    hymn,
    canEdit,
}: {
    hymn: ExistingHymn;
    canEdit: boolean;
}) {
    return (
        <article className="rounded-xl border border-border bg-surface p-5 shadow-sm">
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <p className="text-sm text-muted">Hymn</p>
                    <h3 className="mt-1 font-semibold">{hymn.title}</h3>
                </div>
                <span className="shrink-0 rounded-full border border-border px-3 py-1 text-xs font-semibold">
                    #{hymn.id}
                </span>
            </div>
            <div className="mt-5 border-t border-border pt-4">
                <HymnAdminControls hymn={hymn} canEdit={canEdit} />
            </div>
        </article>
    );
}
