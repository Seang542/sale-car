import { desc } from "drizzle-orm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { db, user } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { setUserRole } from "../actions";

export default async function AdminUsersPage() {
  const session = await requireAdmin();
  const users = await db.select().from(user).orderBy(desc(user.createdAt)).limit(500);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-black">Users</h1>
      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead className="hidden md:table-cell">Joined</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => {
              const isAdmin = u.role === "admin";
              const isSelf = u.id === session.user.id;
              return (
                <TableRow key={u.id}>
                  <TableCell>
                    <p className="font-medium">{u.name}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </TableCell>
                  <TableCell className="hidden font-mono text-xs md:table-cell">
                    {u.createdAt.toLocaleDateString("en-GB", { dateStyle: "medium" })}
                  </TableCell>
                  <TableCell>
                    <Badge variant={isAdmin ? "default" : "outline"}>{u.role ?? "user"}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {isSelf ? (
                      <span className="text-xs text-muted-foreground">You</span>
                    ) : (
                      <form action={setUserRole}>
                        <input type="hidden" name="userId" value={u.id} />
                        <input type="hidden" name="role" value={isAdmin ? "user" : "admin"} />
                        <Button type="submit" size="sm" variant="outline">
                          {isAdmin ? "Remove admin" : "Make admin"}
                        </Button>
                      </form>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
