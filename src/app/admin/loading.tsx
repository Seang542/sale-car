// Shown instantly while an admin page checks the session and loads its data.
export default function AdminLoading() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="h-9 w-48 animate-pulse rounded-lg bg-muted" />
      <div className="min-h-96 flex-1 animate-pulse rounded-xl bg-muted" />
    </div>
  );
}
