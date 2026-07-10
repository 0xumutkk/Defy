"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { forgotPasswordRequest } from "@/lib/api/auth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await forgotPasswordRequest(email);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden">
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

      <div className="flex flex-1 items-center justify-center p-12">
        <div className="w-full max-w-[320px]">
          <p className="mb-1.5 font-manrope text-2xl font-bold tracking-tight text-slate-900">
            Reset password
          </p>
          <p className="mb-7 text-sm text-slate-500">
            Remembered it?{" "}
            <a href="/login" className="font-semibold text-brand hover:text-brand-600">
              Back to sign in
            </a>
          </p>

          {sent ? (
            <p className="text-sm text-slate-600">
              If an account exists for <strong>{email}</strong>, a reset link has been
              sent.
            </p>
          ) : (
            <form onSubmit={handleSubmit}>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@company.com"
                className="mb-4"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              {error && (
                <p className="mb-3.5 text-sm text-red-600" role="alert">
                  {error}
                </p>
              )}

              <Button type="submit" disabled={submitting}>
                {submitting ? "Sending…" : "Send reset link"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
