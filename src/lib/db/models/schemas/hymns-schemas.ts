import { z } from "zod";
import { normalizeHymnTitle } from "@/lib/db/utils/hymns-validation";
import type { NewHymn } from "@/lib/db/interfaces/hymns";

export const HymnSchema = z
    .object({
        id: z.number().int().positive().max(2147483647),
        title: z.string().trim().min(1).max(255).transform(normalizeHymnTitle),
    })
    .transform(
        (value): NewHymn => ({
            id: value.id,
            title: value.title,
        })
    );
