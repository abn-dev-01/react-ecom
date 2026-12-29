"use client";

import { usePreferences } from "@/components/providers/PreferencesProvider";

/**
 * A small client leaf, so the table and the task page stay Server Components
 * even though the "(you)" mark depends on a browser preference.
 */
export function AssigneeName({ assignee }: { assignee: string }) {
  const { name } = usePreferences().preferences;

  if (assignee === "") return <span className="text-muted">Unassigned</span>;

  const isUser = assignee.toLowerCase() === name.toLowerCase();
  return (
    <>
      {assignee}
      {isUser && <span className="font-medium text-brand-text"> (you)</span>}
    </>
  );
}
