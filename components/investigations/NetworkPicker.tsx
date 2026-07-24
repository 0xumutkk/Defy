"use client";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectNetworkFilter } from "@/store/investigationSlice";
import { useAuth } from "@/hooks/useAuth";
import { useState, useRef, useEffect, useMemo } from "react";

// Canonical network display metadata.
const NETWORK_META: Record<string, { label: string; color: string }> = {
  eth:       { label: "ETH",  color: "#627eea" },
  bsc:       { label: "BSC",  color: "#f3ba2f" },
  polygon:   { label: "POL",  color: "#8247e5" },
  avalanche: { label: "AVAX", color: "#e84142" },
  bitcoin:   { label: "BTC",  color: "#f7931a" },
  trx:       { label: "TRX",  color: "#ef0027" },
  solana:    { label: "SOL",  color: "#9945ff" },
  xrp:       { label: "XRP",  color: "#346aa9" },
  arbitrum:  { label: "ARB",  color: "#28a0f0" },
  optimism:  { label: "OP",   color: "#ff0420" },
};

function formatUsd(value: number): string {
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000)     return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000)         return `$${(value / 1_000).toFixed(1)}K`;
  return `$${value.toFixed(2)}`;
}

export function NetworkPicker() {
  const dispatch = useAppDispatch();
  const { token } = useAuth();
  const { tokenList, selectedToken, selectedNetwork, selectedId, detailLoading } =
    useAppSelector((s) => s.investigation);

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

  // Derive distinct networks from tokenList (exclude the synthetic "all" entries).
  const networks = useMemo(() => {
    const seen = new Set<string>();
    const result: { code: string; totalUsd: number }[] = [];
    for (const t of tokenList) {
      if (!t.network || t.network === "all") continue;
      if (seen.has(t.network)) {
        // Accumulate USD for the same network
        const existing = result.find((r) => r.code === t.network);
        if (existing) existing.totalUsd += t.value_usd;
      } else {
        seen.add(t.network);
        result.push({ code: t.network, totalUsd: t.value_usd });
      }
    }
    return result;
  }, [tokenList]);

  // Don't render if there's nothing to filter (no networks or only one network).
  if (!selectedId || networks.length === 0) return null;

  function handleSelect(network: string) {
    if (!token || !selectedId || detailLoading) return;
    dispatch(selectNetworkFilter({ token, id: selectedId, network }));
    setOpen(false);
  }

  // Active network: when a specific token is selected, that token's network is active.
  // When no token is selected, the selectedNetwork state drives the active state.
  const activeNetwork = selectedToken ? selectedToken.network : selectedNetwork;
  const isAllNetworks = !activeNetwork || activeNetwork === "all";

  const activeMeta = !isAllNetworks ? NETWORK_META[activeNetwork] : null;
  const triggerLabel = isAllNetworks
    ? "All Networks"
    : activeMeta?.label ?? activeNetwork.toUpperCase();
  const triggerColor = activeMeta?.color ?? "#94a3b8";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        disabled={detailLoading}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12px] font-medium text-slate-700 shadow-sm transition hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-50"
      >
        {/* Color dot — network color or neutral */}
        <span
          className="h-2 w-2 flex-none rounded-full"
          style={{ backgroundColor: isAllNetworks ? "#94a3b8" : triggerColor }}
        />
        <span className="max-w-[120px] truncate">{triggerLabel}</span>
        <span className="text-slate-400">{open ? "▴" : "▾"}</span>
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+6px)] z-50 min-w-[200px] overflow-hidden rounded-xl border border-slate-200 bg-white py-1.5 shadow-xl">
          <p className="px-3.5 pb-1 pt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Network
          </p>

          {/* All Networks option */}
          <button
            type="button"
            onClick={() => handleSelect("all")}
            className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-left transition-colors ${
              isAllNetworks ? "bg-brand-50 text-brand" : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            <div
              className={`flex h-6 w-6 flex-none items-center justify-center rounded-full text-[10px] font-bold ${
                isAllNetworks ? "bg-brand text-white" : "bg-slate-100 text-slate-500"
              }`}
            >
              ✦
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-medium">All Networks</p>
              <p className="text-[10px] text-slate-400">Show all chains</p>
            </div>
            {isAllNetworks && <span className="h-1.5 w-1.5 flex-none rounded-full bg-brand" />}
          </button>

          {/* Per-network options */}
          {networks.map(({ code, totalUsd }) => {
            const meta = NETWORK_META[code];
            const isActive = activeNetwork === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => handleSelect(code)}
                className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-left transition-colors ${
                  isActive ? "bg-brand-50 text-brand" : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <div
                  className="flex h-6 w-6 flex-none items-center justify-center rounded-full text-[9px] font-bold text-white"
                  style={{ backgroundColor: meta?.color ?? "#94a3b8" }}
                >
                  {(meta?.label ?? code.slice(0, 3)).toUpperCase().slice(0, 3)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-medium">
                    {meta?.label ?? code.toUpperCase()}
                  </p>
                  {totalUsd > 0 && (
                    <p className="text-[10px] text-slate-400">{formatUsd(totalUsd)}</p>
                  )}
                </div>
                {isActive && <span className="h-1.5 w-1.5 flex-none rounded-full bg-brand" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
