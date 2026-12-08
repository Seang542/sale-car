import { listUsers, USER_SORTS } from "@/db/admin-queries";
import { requireAdmin } from "@/lib/auth";
import { parseListParams } from "@/lib/list-params";
import { UsersTable } from "./users-table";

export default async function AdminUsersPage({ searchParams }: PageProps<"/admin/users">) {
  const session = await requireAdmin();
  const raw = await searchParams;
  const params = parseListParams(raw, USER_SORTS, { sort: "createdAt", dir: "desc" });
  const role = raw.role === "admin" || raw.role === "user" ? raw.role : undefined;
  const { data, meta } = await listUsers(params, role);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <h1 className="text-3xl font-black">Users</h1>
      <UsersTable data={data} meta={meta} sort={params.sort} dir={params.dir} currentUserId={session.user.id} />
    </div>
  );
}
