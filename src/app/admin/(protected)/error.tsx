"use client";

import { useEffect } from "react";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Admin section failed to load:", error);
  }, [error]);

  return (
    <main className="mx-auto max-w-3xl p-8">
      <div className="rounded-sm border border-red-200 bg-white p-6">
        <h1 className="font-[family-name:var(--font-display)] text-3xl">
          Could not load this admin page
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#101722]/65">
          {error.message || "An unexpected error occurred."}
        </p>
        <button
          onClick={reset}
          className="mt-5 rounded-sm bg-[#101722] px-4 py-2 text-sm font-bold text-white"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
