"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";

/** Only allow same-site relative redirects to avoid open-redirects. */
function safeRedirect(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/account";
}

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeRedirect(params.get("next"));
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password"));

    let error: { message?: string } | null;
    if (mode === "sign-in") {
      // One field accepts either an email or a username
      const login = String(form.get("login")).trim();
      ({ error } = login.includes("@")
        ? await authClient.signIn.email({ email: login, password })
        : await authClient.signIn.username({ username: login, password }));
    } else {
      const username = String(form.get("username") ?? "").trim();
      ({ error } = await authClient.signUp.email({
        email: String(form.get("email")),
        password,
        name: String(form.get("name")),
        ...(username ? { username } : {}),
      }));
    }

    setPending(false);
    if (error) {
      setError(error.message ?? "Something went wrong. Please try again.");
      return;
    }
    router.push(next);
    router.refresh();
  }

  const isSignIn = mode === "sign-in";
  const otherHref = `${isSignIn ? "/sign-up" : "/sign-in"}${next !== "/account" ? `?next=${encodeURIComponent(next)}` : ""}`;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading text-2xl font-black">{isSignIn ? "Welcome back" : "Create your account"}</CardTitle>
        <CardDescription>
          {isSignIn ? "Sign in to see your saved cars and bookings." : "Save cars you like and track your test drives."}
        </CardDescription>
      </CardHeader>
      <form onSubmit={onSubmit}>
        <CardContent>
          <FieldGroup className="gap-4">
          {!isSignIn && (
            <Field>
              <FieldLabel htmlFor="name">Full name</FieldLabel>
              <Input id="name" name="name" autoComplete="name" required minLength={2} className="h-10" placeholder="e.g. Somchai Phommavong" />
            </Field>
          )}
          {isSignIn ? (
            <Field>
              <FieldLabel htmlFor="login">Email or username</FieldLabel>
              <Input id="login" name="login" autoComplete="username" required className="h-10" placeholder="you@example.com or username" />
            </Field>
          ) : (
            <>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input id="email" name="email" type="email" autoComplete="email" required className="h-10" placeholder="you@example.com" />
              </Field>
              <Field>
                <FieldLabel htmlFor="username">Username</FieldLabel>
                <Input
                  id="username"
                  name="username"
                  autoComplete="username"
                  minLength={3}
                  maxLength={30}
                  pattern="[A-Za-z0-9_.]+"
                  title="Letters, numbers, underscore and dot"
                  className="h-10"
                  placeholder="e.g. somchai"
                />
                <FieldDescription>Optional. Lets you sign in without your email.</FieldDescription>
              </Field>
            </>
          )}
          <Field>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete={isSignIn ? "current-password" : "new-password"}
              required
              minLength={8}
              className="h-10"
              placeholder={isSignIn ? "Your password" : "At least 8 characters"}
            />
          </Field>
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          </FieldGroup>
        </CardContent>
        <CardFooter className="mt-6 flex flex-col gap-3">
          <Button type="submit" size="lg" className="h-10 w-full" disabled={pending}>
            {pending && <Loader2Icon className="animate-spin" />}
            {isSignIn ? "Sign in" : "Create account"}
          </Button>
          <p className="text-sm text-muted-foreground">
            {isSignIn ? "New to SaleCar?" : "Already have an account?"}{" "}
            <Link href={otherHref} className="font-medium text-primary hover:underline">
              {isSignIn ? "Create an account" : "Sign in"}
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
