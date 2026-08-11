"use client";

import { Suspense, useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { Lock } from "lucide-react";
import { loginAction, type LoginState } from "./actions";

const initialState: LoginState = {};

function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/";

  return (
    <form
      action={formAction}
      className="w-full max-w-sm border border-line bg-bg-raised p-6 flex flex-col gap-5"
    >
      <input type="hidden" name="next" value={next} />

      <div className="flex items-center gap-2">
        <Lock className="size-4 text-accent" strokeWidth={2} />
        <span className="font-sans font-bold tracking-[0.22em] text-sm">PROGRAM</span>
      </div>

      <div className="scanline" />

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="email"
          className="text-[10px] font-semibold tracking-[0.14em] text-ink-dim uppercase"
        >
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="username"
          className="bg-bg-inset border border-line px-3 py-2 text-sm font-mono text-ink outline-none focus:border-accent"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="password"
          className="text-[10px] font-semibold tracking-[0.14em] text-ink-dim uppercase"
        >
          Parolă
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="bg-bg-inset border border-line px-3 py-2 text-sm font-mono text-ink outline-none focus:border-accent"
        />
      </div>

      {state.error && (
        <p className="text-[12px] text-danger border border-danger/40 bg-danger/10 px-3 py-2">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="bg-accent text-accent-ink font-semibold text-sm tracking-[0.08em] uppercase py-2.5 hover:brightness-110 disabled:opacity-50 transition-all"
      >
        {pending ? "Se conectează…" : "Intră"}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-dvh grid-backplate flex items-center justify-center px-4">
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
