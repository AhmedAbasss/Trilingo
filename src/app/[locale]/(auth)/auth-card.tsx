type Props = {
  title: string;
  subtitle: string;
  footer: React.ReactNode;
  demoNote: string;
  children: React.ReactNode;
};

export function AuthCard({
  title,
  subtitle,
  footer,
  demoNote,
  children,
}: Props) {
  return (
    <>
      <div className="rounded-2xl bg-card/90 p-8 shadow-md backdrop-blur-md">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-extrabold">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
        </div>
        {children}
        {footer && (
          <div className="mt-6 flex justify-center gap-1 text-sm">{footer}</div>
        )}
      </div>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        {demoNote}
      </p>
    </>
  );
}
