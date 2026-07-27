"use client";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectToken } from "@/store/investigationSlice";
import { useAuth } from "@/hooks/useAuth";
import { useState, useRef, useEffect, useMemo } from "react";

// Backend'de contract_address="all" olan token özel bir aggregate token'dır:
// tüm transferleri gösterir, belirli bir token'a filter uygulamaz.
const IS_ALL = (addr: string) => !addr || addr.toLowerCase() === "all";

function shortAddr(addr: string) {
  if (IS_ALL(addr)) return null;
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

function formatUsd(value: number): string {
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  return `$${value.toFixed(2)}`;
}

export function TokenPicker() {
  const dispatch = useAppDispatch();
  const { token } = useAuth();
  const { tokenList, selectedToken, selectedId, detailLoading } = useAppSelector(
    (s) => s.investigation
  );

  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  if (!selectedId || tokenList.length === 0) return null;

  function handleSelectToken(symbol: string, contractAddress: string, network: string) {
    if (!token || !selectedId || detailLoading) return;
    const tokenItem = tokenList.find(
      (t) => t.symbol === symbol && t.contract_address === contractAddress && t.network === network
    );
    if (!tokenItem) return;
    dispatch(selectToken({ token, id: selectedId, contractAddress, network, tokenItem }));
    setOpen(false);
  }

  // Trigger button label
  const isAllSelected = !selectedToken || IS_ALL(selectedToken.contract_address);
  const triggerLabel = isAllSelected
    ? "All Tokens"
    : selectedToken?.symbol
      ? `${selectedToken.symbol} (${selectedToken.network})`
      : "Select token";

  // Split into "all" group and specific tokens
  const allTokens = tokenList.filter((t) => IS_ALL(t.contract_address));
  const specificTokens = tokenList.filter((t) => !IS_ALL(t.contract_address));

  const hasMultipleNetworks = useMemo(() => {
    const nets = new Set(specificTokens.map((t) => t.network).filter(Boolean));
    return nets.size > 1;
  }, [specificTokens]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        disabled={detailLoading}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12px] font-medium text-slate-700 shadow-sm transition hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className="h-2 w-2 rounded-full bg-brand" />
        <span className="max-w-[200px] truncate">{triggerLabel}</span>
        <span className="text-slate-400">{open ? "▴" : "▾"}</span>
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+6px)] z-50 max-h-80 min-w-[240px] overflow-y-auto rounded-xl border border-slate-200 bg-white py-1.5 shadow-xl">

          {/* Aggregate / "All" tokens */}
          {allTokens.length > 0 && (
            <>
              <p className="px-3.5 pb-1 pt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                View
              </p>
              {allTokens.map((t, i) => {
                const isActive = isAllSelected;
                return (
                  <button
                    key={`${t.symbol}-${t.contract_address}-${t.network}-${i}`}
                    type="button"
                    onClick={() => handleSelectToken(t.symbol, t.contract_address, t.network)}
                    className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-left transition-colors ${
                      isActive ? "bg-brand-50 text-brand" : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div
                      className={`flex h-6 w-6 flex-none items-center justify-center rounded-full text-[10px] font-bold ${
                        isActive ? "bg-brand text-white" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      ✦
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-medium">All Tokens</p>
                      <p className="text-[10px] text-slate-400">
                        {t.value_usd > 0 ? `Total: ${formatUsd(t.value_usd)}` : "Show all transfers"}
                      </p>
                    </div>
                    {isActive && <span className="h-1.5 w-1.5 flex-none rounded-full bg-brand" />}
                  </button>
                );
              })}
            </>
          )}

          {/* Specific token list */}
          {specificTokens.length > 0 && (
            <>
              <p className="px-3.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Tokens
              </p>
              {specificTokens.map((t, i) => {
                const isActive =
                  selectedToken?.symbol === t.symbol &&
                  selectedToken?.contract_address === t.contract_address &&
                  selectedToken?.network === t.network;
                const short = shortAddr(t.contract_address);
                return (
                  <button
                    key={`${t.symbol}-${t.contract_address}-${t.network}-${i}`}
                    type="button"
                    onClick={() => handleSelectToken(t.symbol, t.contract_address, t.network)}
                    className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-left transition-colors ${
                      isActive ? "bg-brand-50 text-brand" : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div
                      className={`flex h-6 w-6 flex-none items-center justify-center rounded-full text-[10px] font-bold ${
                        isActive ? "bg-brand text-white" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {(t.symbol?.[0] ?? "?").toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-[12px] font-medium">{t.symbol || "Unknown"}</p>
                        {hasMultipleNetworks && t.network && t.network !== "all" && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-slate-500">
                            {t.network}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400">
                        {t.value_usd > 0 ? formatUsd(t.value_usd) : short ?? "—"}
                      </p>
                    </div>
                    {isActive && <span className="h-1.5 w-1.5 flex-none rounded-full bg-brand" />}
                  </button>
                );
              })}
            </>
          )}
        </div>
      )}
    </div>
  );
}
