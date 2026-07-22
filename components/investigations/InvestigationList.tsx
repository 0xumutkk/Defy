"use client";

import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  loadInvestigationList,
  loadInvestigationDetail,
} from "@/store/investigationSlice";
import { useAuth } from "@/hooks/useAuth";

export function InvestigationList() {
  const dispatch = useAppDispatch();
  const { token } = useAuth();

  const investigation = useAppSelector((s) => s.investigation);
  const list = investigation?.list ?? [];
  const selectedId = investigation?.selectedId ?? null;
  const listLoading = investigation?.listLoading ?? false;
  const listError = investigation?.listError ?? null;
  const detailLoading = investigation?.detailLoading ?? false;

  const PAGE_LIMIT = 20;

  useEffect(() => {
    if (!token) return;
    dispatch(loadInvestigationList({ token, page: 1, limit: PAGE_LIMIT }));
  }, [dispatch, token]);

  function handleSelect(id: string) {
    if (!token || detailLoading) return;
    dispatch(loadInvestigationDetail({ token, id }));
  }

  return (
    <div className="flex h-full w-[300px] flex-none flex-col border-r border-slate-200 bg-white">
      {/* Header */}
      <div className="border-b border-slate-100 px-5 py-4">
        <p className="font-manrope text-[13px] font-semibold text-slate-800">
          Investigations
        </p>
        <p className="mt-0.5 text-[11px] text-slate-400">
          {listLoading ? "Loading…" : list.length > 0 ? `${list.length} investigations` : "No results"}
        </p>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {listLoading && (
          <div className="flex flex-col gap-2 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-[56px] animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        )}

        {listError && !listLoading && (
          <div className="m-4 rounded-lg border border-red-100 bg-red-50 p-3 text-center">
            <p className="text-[12px] font-medium text-red-600">Failed to load</p>
            <p className="mt-0.5 text-[11px] text-red-400">{listError}</p>
          </div>
        )}

        {!listLoading && !listError && list.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="mb-3 text-3xl">🔎</div>
            <p className="text-[13px] font-medium text-slate-600">No investigations</p>
            <p className="mt-1 text-[11px] text-slate-400">
              Create one from the main dashboard.
            </p>
          </div>
        )}

        {!listLoading &&
          list.map((item) => {
            const isSelected = item.id === selectedId;
            const isItemLoading = detailLoading && item.id === selectedId;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                disabled={detailLoading}
                className={`group w-full border-b border-slate-50 px-4 py-3.5 text-left transition-colors ${
                  isSelected
                    ? "bg-brand-50"
                    : "hover:bg-slate-50 disabled:cursor-not-allowed"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-[13px] font-medium ${
                        isSelected ? "text-brand" : "text-slate-800"
                      }`}
                    >
                      {(item.name as string) || `Investigation #${item.id}`}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      #{item.id} · {item.network?.toLowerCase() === "matic" ? "poly" : (item.network ?? "")}
                    </p>
                  </div>

                  {isItemLoading ? (
                    <div className="h-4 w-4 flex-none animate-spin rounded-full border-2 border-brand border-t-transparent" />
                  ) : isSelected ? (
                    <div className="h-1.5 w-1.5 flex-none rounded-full bg-brand" />
                  ) : (
                    <span className="flex-none text-[11px] text-slate-300 transition-colors group-hover:text-slate-400">
                      →
                    </span>
                  )}
                </div>
              </button>
            );
          })}
      </div>
    </div>
  );
}
