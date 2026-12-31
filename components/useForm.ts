"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import type { FormState } from "@/lib/actions";

/**
 * Submits to a server action without React's automatic form reset,
 * so people keep what they typed when there is an error to fix.
 */
export function useForm(action: (state: FormState, fd: FormData) => Promise<FormState>) {
  const [state, dispatch, pending] = useActionState(action, {} as FormState);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.errors) ref.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  const send = (fd: FormData) => startTransition(() => dispatch(fd));
  const submit = (extra?: (fd: FormData) => void) => (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    extra?.(fd);
    send(fd);
  };
  return { state, pending, ref, submit, send };
}
