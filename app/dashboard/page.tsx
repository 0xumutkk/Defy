"use client";

import { useEffect, useState, Suspense } from "react";
import Image from "next/image";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/store/authSlice";
import { clearDetail } from "@/store/investigationSlice";
import { useAuth } from "@/hooks/useAuth";
import { clearSession } from "@/lib/authStorage";
import { Button } from "@/components/ui/button";
import { InvestigationGraph } from "@/components/investigations/InvestigationGraph";
import { InvestigationList } from "@/components/investigations/InvestigationList";
import { AmlView } from "@/components/aml/AmlView";

const NAV_ITEMS = [
  { icon: "📊", label: "Dashboard" },
  { icon: "🔎", label: "Investigations" },
  { icon: "📁", label: "AML/CFD,FRAUD" },
  { icon: "👥", label: "Team" },
];

function DashboardPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const { status, email } = useAuth();

  const activeItem = searchParams.get("tab") || "Dashboard";

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const { selectedId, list } = useAppSelector((s) => s.investigation);
  const selectedInvestigation = list.find((item) => item.id === selectedId);

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  useEffect(() => {
    if (!profileMenuOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (!(e.target as HTMLElement).closest("[data-profile-menu]")) {
        setProfileMenuOpen(false);
      }
    }
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [profileMenuOpen]);

  if (status !== "authenticated") return null;

  return (
    <div className="flex h-screen w-screen overflow-hidden print:overflow-visible print:h-auto print:bg-white bg-[#f7f9fb]">
      {/* Sidebar */}
      <div
        className={`print:hidden flex flex-none flex-col overflow-hidden border-r border-slate-200 bg-white transition-all duration-200 ${sidebarOpen ? "w-[260px]" : "w-0 border-r-0"
          }`}
      >
        <div className="flex w-[260px] items-center gap-2.5 border-b border-slate-100 px-5 py-5">
          <Image
            src="/logo.png"
            alt="Defy"
            width={34}
            height={34}
            className="flex-none rounded-[9px]"
          />
          <div className="text-[11px] text-slate-400">AML & Analytics</div>
        </div>

        <div className="w-[260px] flex-1 overflow-y-auto p-3">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                const params = new URLSearchParams(searchParams.toString());
                params.set("tab", item.label);
                router.push(`${pathname}?${params.toString()}`);

                if (item.label !== "Investigations") {
                  dispatch(clearDetail());
                }
              }}
              className={`mb-0.5 flex w-full cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-left text-[13.5px] font-medium ${activeItem === item.label
                ? "bg-brand-50 text-brand"
                : "text-slate-700 hover:bg-slate-50"
                }`}
            >
              <span className="w-[18px] flex-none text-center text-base">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <div className="flex w-[260px] items-center gap-2 border-t border-slate-100 px-5 py-3.5">
          <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
          <span className="text-xs text-slate-500">All systems normal</span>
        </div>
      </div>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col print:overflow-visible print:block">
        <div className="print:hidden relative flex h-[68px] flex-none items-center justify-between border-b border-slate-200 bg-white px-7">
          {!sidebarOpen && (
            <div className="pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2.5">
              <Image
                src="/logo.png"
                alt="Defy"
                width={42}
                height={28}
                className="flex-none rounded-[7px]"
              />
              <span className="text-[11px] text-slate-400">
                AML & Analytics
              </span>
            </div>
          )}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen((open) => !open)}
              className="flex h-9 w-9 flex-none items-center justify-center rounded-md text-slate-500 hover:bg-slate-100"
              aria-label={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
            >
              ☰
            </button>
            <div className="relative w-80">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                ⌕
              </span>
              <input
                type="text"
                placeholder="Search..."
                className="w-full rounded-md border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none"
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Button size="sm" className="w-auto">
              + New
            </Button>
            <div className="relative" data-profile-menu>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((open) => !open)}
                className="flex items-center gap-2"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand">
                  {(email ?? "A")[0].toUpperCase()}
                </div>
                <span className="text-[13px] font-medium text-slate-700">
                  {email ?? "alex@defy.io"}
                </span>
                <span className="text-[10px] text-slate-400">
                  {profileMenuOpen ? "▴" : "▾"}
                </span>
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 top-[calc(100%+8px)] w-48 rounded-md border border-slate-200 bg-white py-1.5 shadow-lg">
                  <div className="border-b border-slate-100 px-3.5 py-2">
                    <p className="truncate text-[13px] font-medium text-slate-800">
                      {email ?? "alex@defy.io"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex w-full items-center px-3.5 py-2 text-left text-[13px] text-slate-700 hover:bg-slate-50"
                  >
                    Personal
                  </button>
                  <button
                    type="button"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex w-full items-center px-3.5 py-2 text-left text-[13px] text-slate-700 hover:bg-slate-50"
                  >
                    Settings
                  </button>
                  <div className="my-1 border-t border-slate-100" />
                  <button
                    type="button"
                    onClick={() => {
                      dispatch(logout());
                      clearSession();
                    }}
                    className="flex w-full items-center px-3.5 py-2 text-left text-[13px] font-medium text-red-600 hover:bg-red-50"
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {activeItem === "Investigations" ? (
          !selectedId ? (
            <InvestigationList />
          ) : (
            <div className="flex flex-1 flex-col overflow-hidden bg-[#f7f9fb] p-6">
              {/* Back button & Graph metadata bar */}
              <div className="mb-4 flex flex-none items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => dispatch(clearDetail())}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-brand hover:text-brand"
                  >
                    <span>←</span>
                    <span>Back to Investigations List</span>
                  </button>
                  <div className="h-4 w-px bg-slate-200" />
                  <div className="flex items-center gap-2">
                    <span className="font-manrope text-base font-bold text-slate-900">
                      {selectedInvestigation?.name || `Investigation #${selectedId}`}
                    </span>
                    <span className="rounded bg-slate-200/60 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                      #{selectedId}
                    </span>

                  </div>
                </div>
              </div>

              {/* Full height graph */}
              <div className="min-h-0 flex-1">
                <InvestigationGraph />
              </div>
            </div>
          )
        ) : activeItem === "AML/CFD,FRAUD" ? (
          <AmlView />
        ) : (
          <div className="flex-1 overflow-y-auto p-9">
            <div className="mb-7">
              <p className="mb-1 font-manrope text-2xl font-bold tracking-tight text-slate-900">
                {activeItem}
              </p>
              <p className="text-sm text-slate-500">
                You&apos;re signed in — this workspace is empty for now
              </p>
            </div>

            <div className="flex h-[calc(100%-70px)] items-center justify-center rounded-2xl border-[1.5px] border-dashed border-slate-200 bg-white">
              <div className="max-w-xs text-center">
                <div className="mx-auto mb-4.5 flex h-13 w-13 items-center justify-center rounded-2xl bg-brand-50">
                  <div className="h-5 w-5 rounded-md border-2 border-dashed border-brand" />
                </div>
                <p className="mb-1.5 font-manrope text-base font-semibold text-slate-800">
                  Nothing here yet
                </p>
                <p className="mb-5 text-[13.5px] leading-relaxed text-slate-500">
                  Create your first project to start seeing activity in this space.
                </p>
                <Button className="w-auto px-5">+ Create project</Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="flex h-screen w-screen items-center justify-center">Loading...</div>}>
      <DashboardPageContent />
    </Suspense>
  );
}
