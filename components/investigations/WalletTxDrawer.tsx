"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { fetchAddressTransactions, AddressTransactionsResponse } from "@/lib/api/investigations";
import { WalletNodeData } from "@/lib/investigations/types";

interface WalletTxDrawerProps {
  investigationId: number;
  nodeData: WalletNodeData | null;
  contractAddress?: string;
  network?: string;
  onClose: () => void;
}

function shorten(addr: string) {
  if (!addr) return "";
  if (addr.length <= 12) return addr;
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

function normalizeNetworkCode(net?: string): string {
  if (!net) return "all";
  if (net.toLowerCase() === "all") return "all";
  const primary = net.includes(",") ? net.split(",")[0] : net;
  const n = primary.toLowerCase().trim();
  if (n === "ethereum" || n === "eth") return "eth";
  if (n === "binance smart chain" || n === "bsc") return "bsc";
  if (n === "avalanche" || n === "avax") return "avalanche";
  if (n === "polygon" || n === "matic" || n === "pol") return "polygon";
  if (n === "bitcoin" || n === "btc") return "bitcoin";
  if (n === "tron" || n === "trx") return "trx";
  if (n === "solana" || n === "sol") return "solana";
  if (n === "ripple" || n === "xrp") return "xrp";
  if (n === "arbitrum" || n === "arb") return "arbitrum";
  if (n === "optimism" || n === "op") return "optimism";
  return n;
}

function formatDate(ts: number) {
  if (!ts) return "";
  const date = new Date(ts * 1000);
  return date.toLocaleString();
}

function formatUsd(val: number) {
  if (val == null) return "$0.00";
  return `$${val.toFixed(2)}`;
}

function isRedundantNetworkLabel(label: string, network: string): boolean {
  if (!label || !network) return false;
  const l = label.toLowerCase().trim();
  const n = network.toLowerCase().trim();
  if (l === n) return true;
  if (l === "ethereum" && n.includes("eth")) return true;
  if (l === "binance smart chain" && n.includes("bsc")) return true;
  if (l === "polygon" && (n.includes("pol") || n.includes("matic"))) return true;
  if (l === "avalanche" && n.includes("avax")) return true;
  if (l === "bitcoin" && n.includes("btc")) return true;
  if (l === "tron" && n.includes("trx")) return true;
  if (l === "solana" && n.includes("sol")) return true;
  if (l === "ripple" && n.includes("xrp")) return true;
  if (l === "arbitrum" && n.includes("arb")) return true;
  if (l === "optimism" && n.includes("op")) return true;
  return false;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="ml-1 flex h-4 w-4 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
      title="Copy Hash"
    >
      {copied ? (
        <span className="text-[10px] font-bold text-emerald-500">✓</span>
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
        </svg>
      )}
    </button>
  );
}

export function WalletTxDrawer({
  investigationId,
  nodeData,
  contractAddress = "all",
  network = "all",
  onClose,
}: WalletTxDrawerProps) {
  const { token } = useAuth();
  const [data, setData] = useState<AddressTransactionsResponse["data"] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [visibleCount, setVisibleCount] = useState(20);

  const address = nodeData?.address;
  const rawNetwork = nodeData?.network || network || "all";
  const nodeNetwork = normalizeNetworkCode(rawNetwork);

  useEffect(() => {
    if (!token || !investigationId || !address) {
      setData(null);
      return;
    }

    let isMounted = true;
    setLoading(true);
    setError(null);

    fetchAddressTransactions(token, investigationId, address, contractAddress, nodeNetwork)
      .then((res) => {
        if (isMounted) {
          setData(res.data);
          setVisibleCount(20);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || "Failed to load transactions");
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [token, investigationId, address, contractAddress, nodeNetwork]);

  if (!nodeData) return null;

  const handleCopy = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="absolute inset-y-0 right-0 z-40 flex w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl transition-transform">
      {/* Header */}
      <div className="flex flex-none items-center justify-between border-b border-slate-200 bg-slate-50/80 px-5 py-4">
        <div className="min-w-0 flex-1 pr-3">
          <div className="flex items-center gap-2">
            <span className="font-manrope text-sm font-bold text-slate-900 truncate">
              {nodeData.label}
            </span>
            {nodeData.network && !isRedundantNetworkLabel(nodeData.label, nodeData.network) && (
              <span className="rounded bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand uppercase">
                {nodeData.network}
              </span>
            )}
            <span
              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                nodeData.riskStatus === "risky"
                  ? "bg-red-50 text-red-600"
                  : nodeData.riskStatus === "safe"
                  ? "bg-blue-50 text-blue-600"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {nodeData.riskStatus}
            </span>
          </div>

          <div className="mt-1 flex items-center gap-2">
            <span className="font-mono text-xs text-slate-500">{shorten(address || "")}</span>
            <button
              type="button"
              onClick={handleCopy}
              className="text-[11px] font-medium text-brand hover:underline"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/60 hover:text-slate-700"
        >
          ✕
        </button>
      </div>

      {/* Content */}
      <div
        className="flex-1 overflow-y-auto p-5"
        onScroll={(e) => {
          const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
          // When user scrolls within 100px of bottom, load more
          if (scrollHeight - scrollTop <= clientHeight + 100) {
            if (data && visibleCount < data.txs.length) {
              setVisibleCount((prev) => Math.min(prev + 20, data.txs.length));
            }
          }
        }}
      >
        {/* Loading state */}
        {loading && (
          <div className="flex h-64 flex-col items-center justify-center gap-3">
            <div className="h-7 w-7 animate-spin rounded-full border-[3px] border-brand border-t-transparent" />
            <p className="text-xs text-slate-500">Loading wallet transactions…</p>
          </div>
        )}

        {/* Error state */}
        {error && !loading && (
          <div className="rounded-xl border border-red-200 bg-red-50/50 p-4 text-center">
            <p className="text-xs font-semibold text-red-700">Failed to load transactions</p>
            <p className="mt-1 text-[11px] text-red-500">{error}</p>
          </div>
        )}

        {!loading && !error && data && (
          <div className="space-y-6">
            {/* Funded By Card if present */}
            {data.funded_by && (data.funded_by.funded_by || data.funded_by.funding_tx) && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Funded By
                </p>
                {data.funded_by.funded_by && (
                  <p className="mt-1 font-mono text-xs text-slate-800">
                    Funder: {shorten(data.funded_by.funded_by)}
                  </p>
                )}
                {data.funded_by.funding_tx && (
                  <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                    Tx: {shorten(data.funded_by.funding_tx)}
                  </p>
                )}
              </div>
            )}

            {/* Transactions List Header */}
            <div className="flex items-center justify-between">
              <h4 className="font-manrope text-xs font-bold uppercase tracking-wider text-slate-700">
                Transactions ({data.txs.length})
              </h4>
            </div>

            {data.txs.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                No transactions found for this wallet.
              </div>
            ) : (
              <div className="space-y-3">
                {data.txs.slice(0, visibleCount).map((tx, idx) => {
                  const isOutgoing = tx.from.toLowerCase() === address?.toLowerCase();
                  return (
                    <div
                      key={tx.hash ? `${tx.hash}-${idx}` : idx}
                      className="rounded-xl border border-slate-200/80 bg-white px-2.5 py-2 shadow-sm transition hover:border-slate-300"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            isOutgoing
                              ? "bg-amber-50 text-amber-700"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {isOutgoing ? "OUTGOING" : "INCOMING"}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {formatDate(tx.timestamp)}
                        </span>
                      </div>

                      <div className="flex items-baseline justify-between">
                        <div>
                          <span className="font-manrope text-sm font-bold text-slate-900">
                            {tx.value} {tx.symbol}
                          </span>
                          {tx.value_usd > 0 && (
                            <span className="ml-1.5 text-xs text-slate-500">
                              ({formatUsd(tx.value_usd)})
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-1 flex flex-col gap-px text-[10px] text-slate-600 font-mono">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">From:</span>
                          <span>{shorten(tx.from)}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">To:</span>
                          <span>{shorten(tx.to)}</span>
                        </div>
                        {tx.hash && (
                          <div className="flex items-center justify-between pt-0.5 border-t border-slate-100 mt-0.5">
                            <span className="text-slate-400 font-sans text-[9px]">Hash:</span>
                            <div className="flex items-center">
                              <span className="text-slate-500">{shorten(tx.hash)}</span>
                              <CopyButton text={tx.hash} />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
