"use client";

import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  loadInvestigationList,
  loadInvestigationDetail,
} from "@/store/investigationSlice";
import { useAuth } from "@/hooks/useAuth";



export function InvestigationList() {
  const dispatch = useAppDispatch();
  const { token } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const investigation = useAppSelector((s) => s.investigation);
  const list = investigation?.list ?? [];
  const selectedId = investigation?.selectedId ?? null;
  const listLoading = investigation?.listLoading ?? false;
  const listError = investigation?.listError ?? null;
  const detailLoading = investigation?.detailLoading ?? false;
  const pageCount = investigation?.pageCount ?? 1;

  const PAGE_LIMIT = 20;

  useEffect(() => {
    if (!token) return;
    dispatch(loadInvestigationList({ token, page, limit: PAGE_LIMIT }));
  }, [dispatch, token, page]);

  function handleSelect(id: string) {
    if (!token || detailLoading) return;
    dispatch(loadInvestigationDetail({ token, id }));
  }

  const filteredList = list.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    const nameMatch = (item.name as string)?.toLowerCase().includes(q);
    const idMatch = String(item.id).includes(q);
    return nameMatch || idMatch;
  });

  const hasNextPage = page < pageCount;

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-[#f7f9fb] p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-manrope text-2xl font-bold tracking-tight text-slate-900">
            Investigations
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Explore blockchain investigation records and visualize token flow graphs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Search bar */}
          <div className="relative w-64 sm:w-72">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
              ⌕
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name or ID…"
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 shadow-sm outline-none transition focus:border-brand focus:ring-1 focus:ring-brand"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            )}
          </div>

          {/* Refresh button */}
          <button
            type="button"
            disabled={listLoading}
            onClick={() => token && dispatch(loadInvestigationList({ token, page, limit: PAGE_LIMIT }))}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <span className={listLoading ? "animate-spin" : ""}>↻</span>
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Loading state */}
        {listLoading && (
          <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="flex h-40 animate-pulse flex-col justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-5"
              >
                <div className="h-5 w-2/3 rounded bg-slate-200" />
                <div className="h-4 w-1/3 rounded bg-slate-200" />
                <div className="h-9 w-full rounded bg-slate-200" />
              </div>
            ))}
          </div>
        )}

        {/* Error state */}
        {listError && !listLoading && (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <div className="mb-3 text-4xl">⚠️</div>
            <p className="font-manrope text-base font-semibold text-slate-800">
              Failed to load investigations
            </p>
            <p className="mt-1 max-w-sm text-xs text-slate-500">{listError}</p>
            <button
              type="button"
              onClick={() => token && dispatch(loadInvestigationList({ token, page, limit: PAGE_LIMIT }))}
              className="mt-4 rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white shadow hover:bg-brand-600"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty search or list */}
        {!listLoading && !listError && filteredList.length === 0 && (
          <div className="flex flex-1 flex-col items-center justify-center p-12 text-center">
            <div className="mb-3 text-4xl">🔎</div>
            <p className="font-manrope text-base font-semibold text-slate-800">
              {searchQuery ? "No matching investigations" : "No investigations found"}
            </p>
            <p className="mt-1 max-w-xs text-xs text-slate-500">
              {searchQuery
                ? `No results match "${searchQuery}". Try a different keyword.`
                : "Create your first investigation from the dashboard to start analyzing."}
            </p>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-4 text-xs font-semibold text-brand hover:underline"
              >
                Clear Search
              </button>
            )}
          </div>
        )}

        {/* List items grid */}
        {!listLoading && !listError && filteredList.length > 0 && (
          <div className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredList.map((item) => {
                  const isSelected = item.id === selectedId;
                  const isItemLoading = detailLoading && item.id === selectedId;

                  return (
                    <div
                      key={item.id}
                      className={`group relative flex flex-col justify-between rounded-xl border p-5 transition-all duration-200 ${
                        isSelected
                          ? "border-brand bg-brand-50/30 shadow-md ring-1 ring-brand"
                          : "border-slate-200/80 bg-white shadow-sm hover:border-slate-300 hover:shadow-md"
                      }`}
                    >
                      <div>
                        {/* Top Row: ID badge */}
                        <div className="mb-3 flex items-center justify-between">
                          <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                            Analysis
                          </span>
                          <span className="text-[11px] font-medium text-slate-400">
                            #{item.id}
                          </span>
                        </div>

                        {/* Title */}
                        <h3 className="font-manrope text-base font-bold text-slate-900 group-hover:text-brand transition-colors">
                          {(item.name as string) || `Investigation #${item.id}`}
                        </h3>

                        {/* Info / Subtitle */}
                        <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                          Wallet transfer analysis
                        </p>
                      </div>

                      {/* Action Button */}
                      <div className="mt-6 border-t border-slate-100 pt-3.5">
                        <button
                          type="button"
                          onClick={() => handleSelect(item.id)}
                          disabled={detailLoading}
                          className={`flex w-full items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-all ${
                            isSelected
                              ? "bg-brand text-white shadow"
                              : "bg-slate-50 text-slate-700 group-hover:bg-brand group-hover:text-white"
                          } disabled:opacity-50`}
                        >
                          {isItemLoading ? (
                            <>
                              <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                              <span>Loading Graph…</span>
                            </>
                          ) : (
                            <>
                              <span>Visualize Graph</span>
                              <span className="text-sm font-normal">↗</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pagination Controls Footer */}
            <div className="flex flex-none items-center justify-between border-t border-slate-100 bg-slate-50/50 px-6 py-3">
              <span className="text-xs font-medium text-slate-500">
                Page <span className="font-semibold text-slate-800">{page}</span>
                {pageCount > 1 && (
                  <span className="text-slate-400"> / {pageCount}</span>
                )}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1 || listLoading}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>←</span>
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  disabled={!hasNextPage || listLoading}
                  onClick={() => setPage((p) => p + 1)}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>Next</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
