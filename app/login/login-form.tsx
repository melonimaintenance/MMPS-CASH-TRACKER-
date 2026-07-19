"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

const initialState: LoginState = { error: null };

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <form action={formAction} className="glass p-5 rounded-2xl flex flex-col gap-3">
      <input type="hidden" name="next" value={next ?? "/dashboard"} />
      <div>
        <label className="block text-[10px] font-mono uppercase tracking-widest text-muted mb-1">
          Email
        </label>
        <input type="email" name="email" placeholder="you@example.com" required autoComplete="email" />
      </div>
      <div>
        <label className="block text-[10px] font-mono uppercase tracking-widest text-muted mb-1">
          Password
        </label>
        <input type="password" name="password" placeholder="••••••••" required autoComplete="current-password" />
      </div>
      {state.error && <div className="text-[#FF6B5B] text-xs">{state.error}</div>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl py-3 font-extrabold tracking-wide text-bg3 mt-2 disabled:opacity-60"
        style={{ background: "linear-gradient(135deg,var(--lime),var(--green))" }}
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
