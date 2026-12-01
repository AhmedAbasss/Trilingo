// Shown while data is on its way from the backend.
export default function Loading() {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <div className="size-10 animate-spin rounded-full border-4 border-muted border-t-primary" />
    </div>
  );
}
