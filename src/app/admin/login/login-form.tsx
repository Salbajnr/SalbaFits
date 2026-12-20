"use client";

import { useActionState } from "react";
import { signInAdmin, type AdminLoginState } from "./actions";

const initialState: AdminLoginState = { error: null };

export function AdminLoginForm() {
  const [state, action, pending] = useActionState(signInAdmin, initialState);

  return (
    <form action={action} className="space-y-5">
      {state.error && (
        <p role="alert" className="rounded-sm bg-red-50 p-3 text-sm text-red-800">
          {state.error}
        </p>
      )}
      <div>
        <label className="block text-sm font-bold" htmlFor="email">
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          className="mt-2 h-12 w-full rounded-sm border border-[#101722]/15 px-4 outline-none focus:border-[#a3824c]"
        />
      </div>
      <div>
        <label className="block text-sm font-bold" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="mt-2 h-12 w-full rounded-sm border border-[#101722]/15 px-4 outline-none focus:border-[#a3824c]"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="h-12 w-full rounded-sm bg-[#101722] text-sm font-bold text-white hover:bg-[#a3824c] disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
