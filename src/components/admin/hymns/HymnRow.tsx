import type { HymnAdminItemProps } from "@/lib/db/interfaces/hymns";
import HymnAdminControls from "./HymnAdminControls";

export default function HymnRow({
    hymn,
    canEdit,
}: HymnAdminItemProps) {
    return (
        <tr className="border-t border-border bg-surface transition-colors hover:bg-background">
            <td className="px-4 py-4 font-semibold">{hymn.id}</td>
            <td className="px-4 py-4">{hymn.title}</td>
            <td className="px-4 py-4">
                <HymnAdminControls hymn={hymn} canEdit={canEdit} />
            </td>
        </tr>
    );
}
