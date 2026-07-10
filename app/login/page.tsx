"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppDispatch } from "@/store/hooks";
import { loginSuccess } from "@/store/authSlice";
import { saveSession } from "@/lib/authStorage";
import { loginRequest } from "@/lib/api/auth";
import { decodeToken } from "@/lib/jwt";

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const token = await loginRequest(email, password);
      const decoded = decodeToken(token);
      dispatch(loginSuccess({ token, email: decoded?.email ?? email }));
      saveSession(token);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      setSubmitting(false);
    }
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      {/* Brand panel */}
      <div className="relative hidden w-[380px] flex-none flex-col justify-between overflow-hidden bg-brand p-10 md:flex">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 80% 20%, rgba(255,255,255,0.28) 0%, transparent 55%), radial-gradient(circle at 10% 90%, rgba(0,0,0,0.25) 0%, transparent 50%)",
          }}
        />
        <div className="relative flex items-center justify-center gap-0">
          <Image
            src="/logo.png"
            alt="Defy"
            width={150}
            height={14}
            className="rounded-[9px]"
          />
        </div>
        <div className="relative">
          <p className="mb-2.5 font-manrope text-[26px] font-semibold leading-tight tracking-tight text-white">
            Aml&Analytics
          </p>
          <p className="text-sm leading-relaxed text-white/85">
            Screen transactions, meet Travel Rule obligations, and stay
            audit-ready across every jurisdiction you operate in.
          </p>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex flex-1 items-center justify-center p-12">
        <form onSubmit={handleSubmit} className="w-full max-w-[320px]">
          <p className="mb-1.5 font-manrope text-2xl font-bold tracking-tight text-slate-900">
            Sign in
          </p>
          <p className="mb-7 text-sm text-slate-500">
            New here?{" "}
            <a href="#" className="font-semibold text-brand hover:text-brand-600">
              Create an account
            </a>
          </p>

          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="you@company.com"
            className="mb-4"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <div className="mb-1.5 flex items-baseline justify-between">
            <Label htmlFor="password" className="mb-0">
              Password
            </Label>
            <a href="/forgot-password" className="text-xs text-brand hover:text-brand-600">
              Forgot?
            </a>
          </div>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            className="mb-5"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && (
            <p className="mb-3.5 text-sm text-red-600" role="alert">
              {error}
            </p>
          )}

          <Button type="submit" className="mb-3.5" disabled={submitting}>
            {submitting ? "Signing in…" : "Sign in"}
          </Button>

          <div className="my-3.5 flex items-center gap-2.5">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs text-slate-400">or</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <Button type="button" variant="outline">
            Email me a magic link
          </Button>
        </form>
      </div>
    </div>
  );
}
