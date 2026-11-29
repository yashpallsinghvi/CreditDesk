import type { ReactNode } from "react";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="container-page py-10 sm:py-14">
      <article className="card mx-auto max-w-3xl p-6 sm:p-10">
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
          <strong>Placeholder text.</strong> Replace this page with wording approved by your lawyer or CA before
          going live.
        </p>
        <div className="prose-legal mt-6">{children}</div>
      </article>
    </div>
  );
}
