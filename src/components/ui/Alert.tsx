import { ReactNode } from "react";

const toneClasses = {
  error:
    "border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200",
  success:
    "border-green-200 bg-green-50 text-green-800 dark:border-green-900 dark:bg-green-950 dark:text-green-200",
};

interface AlertProps {
  tone: keyof typeof toneClasses;
  className?: string;
  children: ReactNode;
}

export function Alert({ tone, className = "", children }: AlertProps) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-md border p-3 text-sm ${toneClasses[tone]} ${className}`}
    >
      {children}
    </div>
  );
}
