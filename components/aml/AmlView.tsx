"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { getLiveAmlList, AmlListItem, searchLiveAml, deleteLiveAmlWallet } from "@/lib/api/liveaml";
import { AmlDetailView } from "./AmlDetailView";

function AmlViewContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const selectedWallet = searchParams.get("wallet");
  
  const { token } = useAuth();
  const [wallets, setWallets] = useState<AmlListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [activeWallets, setActiveWallets] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null);
  const [openDropdownAddress, setOpenDropdownAddress] = useState<string | null>(null);
  const limit = 5;

  const toggleWalletStatus = (address: string) => {
    setActiveWallets(prev => {
      const next = new Set(prev);
      if (next.has(address)) {
        next.delete(address);
      } else {
        next.add(address);
      }
      return next;
    });
  };

  const handleDelete = async (address: string) => {
    if (!token) return;
    try {
      const res = await deleteLiveAmlWallet(token, address);
      if (res.code === 0) {
        setWallets(wallets.filter(w => w.address !== address));
        setOpenDropdownAddress(null);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (!token) return;
    setLoading(true);

    if (debouncedQuery) {
      searchLiveAml(token, debouncedQuery)
        .then((res) => {
          if (res.code === 0) {
            setWallets(res.data || []);
            setPageCount(1); // Search results usually don't have pagination or it's just 1 page
          }
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    } else {
      getLiveAmlList(token, page, limit)
        .then((res) => {
          if (res.code === 0) {
            setWallets(res.data || []);
            setPageCount(res.page_count || 1);
          }
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [token, page, limit, debouncedQuery]);

  if (selectedWallet) {
    return (
      <AmlDetailView
        walletAddress={selectedWallet}
        onBack={() => {
          router.back();
        }}
      />
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-white p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-manrope text-[28px] font-bold tracking-tight text-slate-800">
            AML / CFT, FRAUD
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor wallet addresses for AML / CFT, FRAUD compliance
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-slate-500"
          >
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
          <span className="text-xs font-semibold text-slate-700">
            {activeWallets.size} Active {activeWallets.size === 1 ? 'Wallet' : 'Wallets'}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-6 overflow-y-auto pb-8">
        {/* Wallet Management Section */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4">
            <h2 className="flex items-center gap-2 font-manrope text-lg font-bold text-slate-900">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-slate-700"
              >
                <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2Z" />
                <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
              </svg>
              Wallet Management
            </h2>
            <p className="mt-1 text-[13px] text-slate-500">
              Search existing wallets or add new ones for monitoring
            </p>
          </div>

          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search wallet addresses..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-brand focus:ring-1 focus:ring-brand"
            />
          </div>
        </div>

        {/* Monitored Wallets Section */}
        <div className="flex-1 rounded-xl border border-slate-200 bg-white shadow-sm flex flex-col">
          <div className="p-6 border-b border-slate-100">
            <h2 className="font-manrope text-lg font-bold text-slate-900">
              Monitored Wallets
            </h2>
            <p className="mt-1 text-[13px] text-slate-500">
              List of wallet addresses being monitored for AML compliance
            </p>
          </div>

          <div className="flex-1 overflow-x-auto w-full">
            <table className="w-full text-left text-sm min-w-[800px] whitespace-nowrap">
              <thead className="bg-white">
                <tr>
                  <th className="px-6 py-4 font-medium text-slate-500 w-1/2">
                    Wallet Address
                  </th>
                  <th className="px-6 py-4 font-medium text-slate-500">
                    Webhook URL
                  </th>
                  <th className="px-6 py-4 font-medium text-slate-500">
                    Status
                  </th>
                  <th className="px-6 py-4 font-medium text-slate-500 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-sm text-slate-500">
                      Loading...
                    </td>
                  </tr>
                ) : wallets.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-sm text-slate-500">
                      No wallets found.
                    </td>
                  </tr>
                ) : (
                  wallets.map((wallet, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-slate-100 text-slate-500">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="18"
                              height="18"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2Z" />
                              <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
                            </svg>
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-slate-800 font-mono text-[13px]">
                                {wallet.address.slice(0, 8)}...{wallet.address.slice(-8)}
                              </span>
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigator.clipboard.writeText(wallet.address);
                                  setCopiedAddress(wallet.address);
                                  setTimeout(() => setCopiedAddress(null), 2000);
                                }}
                                className="text-slate-400 hover:text-slate-600 transition-colors"
                              >
                                {copiedAddress === wallet.address ? (
                                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500"><polyline points="20 6 9 17 4 12"/></svg>
                                ) : (
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                                    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                                  </svg>
                                )}
                              </button>
                            </div>
                            <button
                              onClick={() => {
                                const params = new URLSearchParams(searchParams.toString());
                                params.set("wallet", wallet.address);
                                router.push(`${pathname}?${params.toString()}`);
                              }}
                              className="text-[12px] text-slate-400 hover:text-slate-600 mt-0.5 block text-left"
                            >
                              Click to view details
                            </button>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 align-middle">
                        {wallet.has_stream ? (
                          activeWallets.has(wallet.address) ? (
                            <button 
                              onClick={() => {
                                setActiveWallets(prev => {
                                  const next = new Set(prev);
                                  next.delete(wallet.address);
                                  return next;
                                });
                              }}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-[13px] font-medium text-red-600 shadow-sm hover:bg-red-50 transition-colors"
                            >
                              <span className="text-lg leading-none">-</span> Disable Live AML
                            </button>
                          ) : (
                            <button 
                              onClick={() => {
                                setActiveWallets(prev => {
                                  const next = new Set(prev);
                                  next.add(wallet.address);
                                  return next;
                                });
                              }}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[13px] font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition-colors"
                            >
                              <span className="text-lg leading-none">+</span> Enable Live AML
                            </button>
                          )
                        ) : (
                          <span className="text-[13px] text-slate-400 font-medium">
                            Not configured
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 align-middle">
                        {activeWallets.has(wallet.address) ? (
                          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[12px] font-semibold text-emerald-600">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                              <polyline points="22 4 12 14.01 9 11.01"/>
                            </svg>
                            Active
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[12px] font-semibold text-slate-600">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <circle cx="12" cy="12" r="10" />
                              <path d="m15 9-6 6" />
                              <path d="m9 9 6 6" />
                            </svg>
                            Inactive
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 align-middle text-right relative">
                        <button 
                          onClick={() => setOpenDropdownAddress(openDropdownAddress === wallet.address ? null : wallet.address)}
                          className="p-2 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <circle cx="12" cy="12" r="1" />
                            <circle cx="19" cy="12" r="1" />
                            <circle cx="5" cy="12" r="1" />
                          </svg>
                        </button>

                        {openDropdownAddress === wallet.address && (
                          <>
                            <div 
                              className="fixed inset-0 z-10" 
                              onClick={() => setOpenDropdownAddress(null)} 
                            />
                            <div className="absolute right-6 top-10 z-20 w-40 rounded-lg bg-white shadow-xl border border-slate-100 py-1 text-left">
                              <button
                                onClick={() => {
                                  setOpenDropdownAddress(null);
                                  const params = new URLSearchParams(searchParams.toString());
                                  params.set("wallet", wallet.address);
                                  router.push(`${pathname}?${params.toString()}`);
                                }}
                                className="w-full px-4 py-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                              >
                                View Details
                              </button>
                              <button
                                onClick={() => handleDelete(wallet.address)}
                                className="w-full px-4 py-2.5 text-[13px] font-medium text-red-600 hover:bg-red-50 flex items-center gap-2"
                              >
                                Delete Wallet
                              </button>
                            </div>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-auto border-t border-slate-100 p-4">
            <div className="flex items-center justify-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-[13px] font-medium text-slate-500 hover:bg-slate-100 transition-colors disabled:opacity-50"
              >
                <span>&lt;</span> Previous
              </button>
              {Array.from({ length: Math.min(5, pageCount) }).map((_, i) => {
                const p = i + 1;
                return (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg text-[13px] font-medium transition-colors ${
                      page === p
                        ? "bg-slate-900 text-white"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
              <button
                onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                disabled={page >= pageCount}
                className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-[13px] font-medium text-slate-700 hover:bg-slate-100 transition-colors disabled:opacity-50"
              >
                Next <span>&gt;</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AmlView() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading...</div>}>
      <AmlViewContent />
    </Suspense>
  );
}
