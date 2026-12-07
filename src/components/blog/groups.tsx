"use client";

import { useRef, type ReactNode } from "react";

export function BlogGroups({ children, expand, collapse }: { children: ReactNode; expand: string; collapse: string }) {
  const groups = useRef<HTMLDivElement>(null);
  return (
    <>
      <div className="mb-4 flex flex-wrap justify-end gap-2">
        {[true, false].map((open) => (
          <button key={String(open)} type="button" className="min-h-11 rounded-full border border-line bg-white px-4 font-semibold"
            onClick={() => groups.current?.querySelectorAll("details").forEach((group) => { group.open = open; })}>
            {open ? expand : collapse}
          </button>
        ))}
      </div>
      <div ref={groups} className="grid gap-3">{children}</div>
    </>
  );
}
