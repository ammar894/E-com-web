"use client";

import { login } from "@/lib/actions";
import Field from "../Field";
import { useForm } from "../useForm";

export default function LoginForm() {
  const { state, pending, ref, submit } = useForm(login);
  return (
    <form ref={ref} onSubmit={submit()} className="stack">
      <Field label="Password" name="password" type="password" autoComplete="current-password" required autoFocus />
      {state.message && <p className="error" role="alert">{state.message}</p>}
      <button className="btn wide" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
