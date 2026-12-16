"use client";

import { useActionState, useRef, useState, type ReactEventHandler } from "react";
import type { MutationResult } from "@/lib/db/types/mutation-types";

export function useMutationForm(
    action: (formData: FormData) => Promise<MutationResult>,
    onSuccess: (result: MutationResult) => void
) {
    const allowReset = useRef(false);
    const [cleared, setCleared] = useState(false);
    const [state, formAction, pending] = useActionState(
        async (_previous: string, formData: FormData) => {
            setCleared(false);
            allowReset.current = false;
            const result = await action(formData);
            allowReset.current = result.success;
            if (result.success) onSuccess(result);
            return result.message;
        },
        ""
    );

    const onReset: ReactEventHandler<HTMLFormElement> = (event) => {
        if (!allowReset.current) event.preventDefault();
    };

    function clearMessage() {
        setCleared(true);
    }

    let message = state;
    if (cleared) message = "";
    return { formAction, pending, message, onReset, clearMessage };
}
