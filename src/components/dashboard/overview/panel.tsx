import { cn } from "@/lib/utils";

export function Panel({
  title,
  extra,
  className,
  children,
}: {
  title: string;
  extra?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={cn("min-w-0 rounded-2xl bg-card p-5 shadow-sm", className)}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold">{title}</h2>
        {extra}
      </div>
      {children}
    </section>
  );
}
