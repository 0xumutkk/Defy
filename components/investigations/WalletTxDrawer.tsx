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

function formatDate(ts: number) {
  if (!ts) return "";
  const date = new Date(ts * 1000);
  return date.toLocaleString();
}

function formatUsd(val: number) {
  if (val == null) return "$0.00";
  return `$${val.toFixed(2)}`;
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

  const address = nodeData?.address;
  const nodeNetwork = nodeData?.network || network || "all";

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
            {nodeData.network && (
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
      <div className="flex-1 overflow-y-auto p-5">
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
                {data.txs.map((tx, idx) => {
                  const isOutgoing = tx.from.toLowerCase() === address?.toLowerCase();
                  return (
                    <div
                      key={tx.hash ? `${tx.hash}-${idx}` : idx}
                      className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-sm transition hover:border-slate-300"
                    >
                      <div className="flex items-center justify-between mb-1.5">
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

                      <div className="mt-2 flex flex-col gap-0.5 text-[11px] text-slate-600 font-mono">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">From:</span>
                          <span>{shorten(tx.from)}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">To:</span>
                          <span>{shorten(tx.to)}</span>
                        </div>
                        {tx.hash && (
                          <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                            <span className="text-slate-400 font-sans text-[10px]">Hash:</span>
                            <span className="text-slate-500">{shorten(tx.hash)}</span>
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
