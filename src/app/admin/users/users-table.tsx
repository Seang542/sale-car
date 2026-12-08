"use client";

import { useMemo, useState, useTransition } from "react";
import { ShieldCheckIcon, ShieldOffIcon, UserPlusIcon } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FormDialog } from "@/components/widgets/form-dialog";
import { ConfirmDialog } from "@/components/widgets/confirm-dialog";
import { DataTable, MobileListCard, UrlSelectFilter, type Column } from "@/components/widgets/data-table";
import { IconAction } from "@/components/widgets/icon-action";
import type { PageMeta } from "@/lib/pagination";
import type { SortDirection } from "@/lib/list-params";
import { createUserAction, setUserRole, type NewUserState } from "../actions";

type UserRow = {
  id: string;
  name: string;
  email: string;
  username: string | null;
  displayUsername: string | null;
  role: string | null;
  createdAt: Date;
};

const shownEmail = (email: string) => (email.endsWith("@salecar.local") ? null : email);
const initials = (name: string) =>
  name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

function RoleAction({ user, currentUserId }: { user: UserRow; currentUserId: string }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  if (user.id === currentUserId) return <span className="px-2 text-muted-foreground">You</span>;
  const isAdmin = user.role === "admin";

  return (
    <>
      <IconAction label={isAdmin ? "Remove admin" : "Make admin"} destructive={isAdmin} onClick={() => setOpen(true)}>
        {isAdmin ? <ShieldOffIcon className="size-4" /> : <ShieldCheckIcon className="size-4" />}
      </IconAction>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        variant={isAdmin ? "destructive" : "default"}
        title={isAdmin ? `Remove admin from ${user.name}?` : `Make ${user.name} an admin?`}
        description={
          isAdmin
            ? "They will lose access to the admin dashboard."
            : "Admins can add, edit and delete cars, and see every customer inquiry."
        }
        confirmLabel={isAdmin ? "Remove admin" : "Make admin"}
        loading={pending}
        onConfirm={() =>
          new Promise<void>((resolve) =>
            startTransition(async () => {
              const fd = new FormData();
              fd.set("userId", user.id);
              fd.set("role", isAdmin ? "user" : "admin");
              await setUserRole(fd);
              toast.success("Role updated");
              resolve();
            }),
          )
        }
      />
    </>
  );
}

const ROLE_ITEMS = [
  { value: "user", label: "User (customer)" },
  { value: "admin", label: "Admin (staff)" },
];

/** "Add user" FormDialog (ported widget from stmtl-web). */
function NewUserDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [errors, setErrors] = useState<NewUserState["errors"]>({});
  const err = (k: keyof NonNullable<NewUserState["errors"]>) => errors?.[k]?.map((message) => ({ message }));

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Add user"
      description="Create a staff or customer account. They can sign in with the username or the email."
      submitLabel="Create user"
      submitIcon={<UserPlusIcon className="size-3" />}
      onSubmit={async (e) => {
        const res = await createUserAction({ ok: false }, new FormData(e.currentTarget));
        setErrors(res.errors ?? {});
        if (res.ok) {
          toast.success(res.message ?? "User created");
          onOpenChange(false);
        } else if (res.message) {
          toast.error(res.message);
        }
      }}
    >
      <FieldGroup className="gap-4">
        <Field data-invalid={!!errors?.name}>
          <FieldLabel htmlFor="nu-name">Full name</FieldLabel>
          <Input id="nu-name" name="name" required minLength={2} className="h-10" placeholder="e.g. Somchai Phommavong" />
          <FieldError errors={err("name")} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={!!errors?.username}>
            <FieldLabel htmlFor="nu-username">Username</FieldLabel>
            <Input id="nu-username" name="username" className="h-10" placeholder="e.g. somchai" autoComplete="off" />
            <FieldError errors={err("username")} />
          </Field>
          <Field data-invalid={!!errors?.email}>
            <FieldLabel htmlFor="nu-email">Email</FieldLabel>
            <Input id="nu-email" name="email" type="email" className="h-10" placeholder="you@example.com" autoComplete="off" />
            <FieldError errors={err("email")} />
          </Field>
        </div>
        <FieldDescription className="-mt-2">Give a username, an email, or both.</FieldDescription>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={!!errors?.password}>
            <FieldLabel htmlFor="nu-password">Password</FieldLabel>
            <Input id="nu-password" name="password" type="password" required minLength={8} className="h-10" placeholder="At least 8 characters" autoComplete="new-password" />
            <FieldError errors={err("password")} />
          </Field>
          <Field data-invalid={!!errors?.role}>
            <FieldLabel htmlFor="nu-role">Role</FieldLabel>
            <Select name="role" items={ROLE_ITEMS} defaultValue="user">
              <SelectTrigger id="nu-role" className="w-full data-[size=default]:h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLE_ITEMS.map((r) => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError errors={err("role")} />
          </Field>
        </div>
      </FieldGroup>
    </FormDialog>
  );
}

export function UsersTable({
  data,
  meta,
  sort,
  dir,
  currentUserId,
}: {
  data: UserRow[];
  meta: PageMeta;
  sort: string;
  dir: SortDirection;
  currentUserId: string;
}) {
  const [adding, setAdding] = useState(false);
  const columns = useMemo<Column<UserRow>[]>(
    () => [
      {
        key: "name",
        header: "Name",
        sortable: true,
        render: (u) => (
          <div className="flex items-center gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">
              {initials(u.name)}
            </span>
            <div className="flex flex-col">
              <span className="font-medium text-foreground">{u.name}</span>
              {u.username && <span className="font-mono text-muted-foreground">@{u.displayUsername ?? u.username}</span>}
            </div>
          </div>
        ),
      },
      {
        key: "email",
        header: "Email",
        sortable: true,
        render: (u) => shownEmail(u.email) ?? <span className="text-muted-foreground">—</span>,
      },
      {
        key: "role",
        header: "Role",
        sortable: true,
        className: "w-24",
        render: (u) => <Badge variant={u.role === "admin" ? "default" : "outline"}>{u.role ?? "user"}</Badge>,
      },
      {
        key: "createdAt",
        header: "Joined",
        sortable: true,
        className: "w-28",
        hideOnMobile: true,
        render: (u) => <span className="text-muted-foreground">{format(u.createdAt, "dd/MM/yyyy")}</span>,
      },
      { key: "actions", header: "", className: "w-16 text-right", render: (u) => <RoleAction user={u} currentUserId={currentUserId} /> },
    ],
    [currentUserId],
  );

  return (
    <>
    <DataTable
      data={data}
      columns={columns}
      meta={meta}
      sort={sort}
      dir={dir}
      getRowKey={(u) => u.id}
      searchPlaceholder="Search name, email or username…"
      emptyText="No users"
      filters={
        <>
          <UrlSelectFilter
            param="role"
            label="Roles"
            options={[
              { value: "admin", label: "Admin" },
              { value: "user", label: "User" },
            ]}
          />
          <Button className="h-9" onClick={() => setAdding(true)}>
            <UserPlusIcon data-icon="inline-start" /> Add user
          </Button>
        </>
      }
      renderMobileCard={(u) => (
        <MobileListCard
          leading={initials(u.name)}
          title={u.name}
          subtitle={
            <>
              {u.role ?? "user"}
              {u.username && ` · @${u.displayUsername ?? u.username}`}
              {shownEmail(u.email) && ` · ${u.email}`}
            </>
          }
          actions={<RoleAction user={u} currentUserId={currentUserId} />}
        />
      )}
    />
    {adding && <NewUserDialog open onOpenChange={setAdding} />}
    </>
  );
}
