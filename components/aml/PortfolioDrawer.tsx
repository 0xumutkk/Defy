import React, { useEffect, useState } from "react";
import { getAnalyzeTokenList, AnalyzeTokenListResponse } from "@/lib/api/analyze";
import { useAuth } from "@/hooks/useAuth";

interface PortfolioDrawerProps {
  walletAddress: string;
  network: string;
  explorerUrl?: string;
  onClose: () => void;
}

export function PortfolioDrawer({ walletAddress, network, explorerUrl, onClose }: PortfolioDrawerProps) {
  const { token } = useAuth();
  const [data, setData] = useState<AnalyzeTokenListResponse["data"]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    getAnalyzeTokenList(token, walletAddress, network)
      .then((res) => {
        if (isMounted) {
          setData(res.data || []);
        }
      })
      .catch((err) => {
        if (isMounted) setError(err.message);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [token, walletAddress, network]);

  const shorten = (addr: string) => {
    if (!addr) return "";
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(walletAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const totalValue = data.reduce((acc, token) => acc + (token.amount_usd || 0), 0);
  const totalTokens = data.length;

  return (
    <div>
      {/* Drawer */}
      <div className="absolute inset-y-0 right-0 z-40 flex w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl transition-transform">
        {/* Header */}
        <div className="flex flex-none items-center justify-between border-b border-slate-200 bg-white px-5 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-500">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" /><path d="M3 5v14a2 2 0 0 0 2 2h16v-5" /><path d="M18 12a2 2 0 0 0 0 4h4v-4Z" /></svg>
            </div>
            <div className="w-full h-full">
              <h3 className="font-manrope text-[14px] font-bold text-slate-900">Portfolio Overview</h3>
              <p className="text-[11px] text-slate-500">Wallet holdings and balances</p>
            </div>
          </div>
          <button onClick={onClose} className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>
        </div>

        <div className="flex-1 overflow-hidden flex flex-col bg-[#fafafa]">
          {loading ? (
            <div className="flex flex-1 items-center justify-center text-[13px] text-slate-500">
              <div className="flex flex-col items-center gap-2">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent"></div>
                <span>Loading portfolio...</span>
              </div>
            </div>
          ) : error ? (
            <div className="flex flex-1 items-center justify-center text-[13px] text-red-500 p-6 text-center">
              {error}
            </div>
          ) : (
            <div className="flex flex-col h-full p-4 gap-4">
              {/* Compact Top Summary (Combining Wallet Info and Summary) */}
              <div className="grid grid-cols-2 gap-3 flex-none">
                <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm flex flex-col justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 mb-1">Wallet Address</span>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[12px] font-bold text-slate-700">{shorten(walletAddress)}</span>
                    <button onClick={handleCopy} className="text-slate-400 hover:text-slate-600">
                      {copied ? (
                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500"><polyline points="20 6 9 17 4 12" /></svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
                      )}
                    </button>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm flex flex-col justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 mb-1">Network & Tokens</span>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-600">{network}</span>
                    <span className="text-[12px] font-bold text-indigo-600">{totalTokens} Assets</span>
                  </div>
                </div>
              </div>

              {/* Token List - takes remaining space and scrolls internally */}
              <div className="flex-1 rounded-xl border border-slate-200 bg-white shadow-sm flex flex-col min-h-0">
                <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between flex-none bg-slate-50/50 rounded-t-xl">
                  <h4 className="text-[12px] font-bold text-slate-700 flex items-center gap-1.5">
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><circle cx="12" cy="12" r="8" /><line x1="3" x2="6" y1="12" y2="12" /><line x1="18" x2="21" y1="12" y2="12" /><line x1="12" x2="12" y1="3" y2="6" /><line x1="12" x2="12" y1="18" y2="21" /></svg>
                    Token Holdings
                  </h4>
                  {totalValue > 0 && (
                    <span className="text-[11px] font-bold text-slate-500">
                      Est. ${(totalValue).toFixed(2)}
                    </span>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto p-2 hide-scrollbar">
                  {data.length === 0 ? (
                    <div className="py-8 text-center text-[12px] text-slate-400">No tokens found.</div>
                  ) : (
                    <div className="grid grid-cols-1 gap-1.5">
                      {data.map((tokenItem, idx) => {
                        const initials = tokenItem.symbol.substring(0, 2).toUpperCase();

                        let valueFormatted = "";
                        const numVal = Number(tokenItem.value);
                        if (numVal < 0.0001 && numVal > 0) {
                          valueFormatted = numVal.toExponential(2);
                        } else if (numVal >= 1000000) {
                          valueFormatted = new Intl.NumberFormat('en-US', { notation: "compact", maximumFractionDigits: 2 }).format(numVal);
                        } else {
                          valueFormatted = numVal.toLocaleString(undefined, { maximumFractionDigits: 4 });
                        }

                        return (
                          <div key={`${tokenItem.contract_address}-${idx}`} className="flex items-center justify-between rounded-lg border border-slate-100 bg-white p-2.5 hover:border-indigo-100 hover:bg-indigo-50/30 transition-colors gap-2">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-indigo-500 text-[10px] font-bold text-white shadow-sm">
                                {initials}
                              </div>
                              <div className="flex flex-col min-w-0">
                                <span className="text-[13px] font-bold text-slate-900 leading-none mb-1 truncate">{tokenItem.symbol}</span>
                                <span className="text-[10px] text-slate-500 leading-none truncate max-w-[100px]">{tokenItem.name}</span>
                              </div>
                            </div>

                            <div className="flex flex-col items-end min-w-0 flex-none max-w-[50%]">
                              <span className="text-[13px] font-bold text-slate-900 leading-none mb-1 truncate w-full text-right" title={numVal.toLocaleString(undefined, { maximumFractionDigits: 4 })}>
                                {valueFormatted}
                              </span>
                              {tokenItem.amount_usd > 0 && (
                                <span className="text-[10px] text-slate-500 leading-none truncate w-full text-right">
                                  ${Number(tokenItem.amount_usd) >= 1000000 ? new Intl.NumberFormat('en-US', { notation: "compact", maximumFractionDigits: 2 }).format(Number(tokenItem.amount_usd)) : Number(tokenItem.amount_usd).toFixed(4)}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="flex gap-3 flex-none pt-2">
                {explorerUrl && (
                  <a
                    href={`${explorerUrl}/address/${walletAddress}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white py-2 text-[12px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-sm"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" x2="21" y1="14" y2="3" /></svg>
                    Explorer
                  </a>
                )}
                <button onClick={handleCopy} className={`flex flex-1 items-center justify-center gap-2 rounded-lg border py-2 text-[12px] font-semibold transition-colors shadow-sm ${copied ? 'border-green-200 bg-green-50 text-green-600' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}>
                  {copied ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
                  )}
                  {copied ? "Copied!" : "Copy Address"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
