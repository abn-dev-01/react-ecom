import {
  HTMLAttributes,
  TableHTMLAttributes,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from "react";

// Compound component, like Card: callers compose the rows and cells they need.

function TableRoot({
  label,
  ...rest
}: TableHTMLAttributes<HTMLTableElement> & { label: string }) {
  return (
    // Focusable, so keyboard users can scroll a table wider than the screen.
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="overflow-x-auto rounded-lg border border-border bg-surface"
    >
      <table className="w-full text-left text-sm" {...rest} />
    </div>
  );
}

function TableRow({ className = "", ...rest }: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={`border-b border-border last:border-0 hover:bg-surface-muted ${className}`}
      {...rest}
    />
  );
}

function TableHeader({
  className = "",
  ...rest
}: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      scope="col"
      className={`whitespace-nowrap px-4 py-3 font-medium text-muted ${className}`}
      {...rest}
    />
  );
}

function TableCell({ className = "", ...rest }: TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={`px-4 py-3 ${className}`} {...rest} />;
}

export const Table = Object.assign(TableRoot, {
  Row: TableRow,
  Header: TableHeader,
  Cell: TableCell,
});
