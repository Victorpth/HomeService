import Link from "next/link";

import { surfaceClassName } from "@/components/styles";

export function KpiCard({
  label,
  value,
  hint,
  featured = false,
  href,
}: {
  label: string;
  value: string;
  hint?: string;
  featured?: boolean;
  href?: string;
}) {
  const className = `${
    featured ? "bg-navy text-paper" : surfaceClassName
  } group flex min-h-32 flex-col justify-between gap-3 rounded-2xl p-5 transition duration-200 motion-safe:hover:-translate-y-1 hover:shadow-[0_24px_44px_-24px_rgba(30,42,58,0.55)]`;

  const body = (
    <>
      <p className={`text-sm ${featured ? "text-paper/70" : "text-muted"}`}>{label}</p>
      <p className={`text-3xl font-semibold tracking-tight ${featured ? "text-paper" : "text-navy"}`}>{value}</p>
      {hint ? (
        <p className={`text-sm ${featured ? "text-copper" : "text-copper"}`}>{hint}</p>
      ) : (
        <span className="h-5" />
      )}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={className}>
        {body}
      </Link>
    );
  }

  return <div className={className}>{body}</div>;
}
