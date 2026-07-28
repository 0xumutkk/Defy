import React, { useState } from "react";

interface AmlDetailViewProps {
  walletAddress: string;
  onBack: () => void;
}

export function AmlDetailView({ walletAddress, onBack }: AmlDetailViewProps) {
  const [activeTab, setActiveTab] = useState("Indicators");

  const tabs = [
    { id: "Indicators", label: "Indicators", count: 12 },
    { id: "Overview", label: "Overview" },
    { id: "Impact Analysis", label: "Impact Analysis" },
    { id: "Graph", label: "Graph" },
    { id: "AML History", label: "AML History" },
  ];

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-white">
      {/* Top Header */}
      <div className="flex h-[60px] flex-none items-center gap-4 border-b border-slate-200 px-6">
        <h1 className="font-manrope text-xl font-bold text-slate-900">
          Lazarus Group
        </h1>
        <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-2 py-1 text-[13px] font-mono text-slate-500 border border-slate-100">
          {walletAddress || "0x51e9d833ecae4e8d9d8be17300aee6d3398c135d"}
          <button className="text-slate-400 hover:text-slate-600 ml-1">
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
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <div className="w-[280px] flex-none border-r border-slate-200 bg-white flex flex-col overflow-y-auto">
          <div className="p-4 border-b border-slate-100">
            <button
              onClick={onBack}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
            >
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
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
          </div>

          <div className="flex flex-col items-center p-6 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-700 mb-4">Risk Score</h2>
            {/* Mock Gauge */}
            <div className="relative w-32 h-16 mb-2 flex justify-center">
              <svg viewBox="0 0 100 50" className="w-full h-full">
                <path
                  d="M 10 50 A 40 40 0 0 1 90 50"
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <path
                  d="M 10 50 A 40 40 0 0 1 90 50"
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute bottom-0 text-center">
                <span className="text-3xl font-bold text-red-500">100</span>
                <span className="text-sm text-slate-400 font-semibold">/100</span>
              </div>
            </div>
            <p className="text-center text-[11px] text-slate-500 mt-4 leading-relaxed">
              To view previous scans and track score changes, click the <span className="font-semibold text-slate-600 bg-slate-100 px-1 rounded">AML History</span> tab.
            </p>
          </div>

          <div className="p-6 border-b border-slate-100">
            <div className="grid grid-cols-2 gap-3 mb-3">
              <button className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 py-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2Z"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>
                Portfolio
              </button>
              <button className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 py-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/></svg>
                Report
              </button>
              <button className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 py-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6"/><path d="m21 3-9 9"/><path d="M15 3h6v6"/></svg>
                Explorer
              </button>
              <button className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 py-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>
                Share
              </button>
            </div>
            <button className="w-full flex items-center justify-center gap-2 rounded-lg border border-slate-200 py-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
              Export PDF
            </button>
          </div>

          <div className="p-6">
            <div className="relative">
              <select className="w-full appearance-none rounded-lg border border-blue-200 bg-blue-50/50 py-2.5 pl-4 pr-10 text-[13px] font-medium text-blue-600 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400">
                <option>Ethereum</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-blue-500">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
              </div>
            </div>
          </div>
        </div>

        {/* Right Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-slate-200 px-6 pt-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 px-4 py-3 text-[13px] font-medium transition-colors ${
                  activeTab === tab.id
                    ? "text-slate-900"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {tab.id === "Indicators" && (
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                )}
                {tab.id === "Overview" && (
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>
                )}
                {tab.id === "Impact Analysis" && (
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
                )}
                {tab.id === "Graph" && (
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22V2"/><path d="M7 22V2"/><path d="M7 12h10"/></svg>
                )}
                {tab.id === "AML History" && (
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>
                )}
                {tab.label}
                {tab.count !== undefined && (
                  <span className="flex h-5 items-center justify-center rounded-full bg-slate-100 px-2 text-[11px] font-bold text-slate-600">
                    {tab.count}
                  </span>
                )}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-slate-900" />
                )}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto p-6 bg-[#fafafa]">
            {activeTab === "Indicators" && (
              <div className="max-w-4xl">
                <p className="mb-6 text-[13px] text-slate-500">
                  To see detailed fund flows, click the <span className="font-semibold text-slate-600 bg-blue-100/50 px-1.5 py-0.5 rounded text-blue-700">Graph</span> tab.
                </p>

                {/* Risk Indicators */}
                <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-6 flex items-start gap-3">
                    <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-red-50 text-red-500">
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
                    </div>
                    <div>
                      <h2 className="flex items-center gap-2 font-manrope text-base font-bold text-slate-900">
                        Risk Indicators
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[11px] font-bold text-white">
                          6
                        </span>
                      </h2>
                      <p className="mt-0.5 text-[13px] text-slate-500">
                        Detected risk factors and suspicious activities
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[
                      { label: "Direct Financial Crime", count: 1 },
                      { label: "Direct Stealing Attack", count: 3 },
                      { label: "Indirect Sanctioned Transactions", count: 1 },
                      { label: "Indirect Financial Crime", count: 1 },
                      { label: "Indirect Stealing Attack", count: 1 },
                      { label: "Indirect Gambling Accounts", count: 1 },
                    ].map((item, idx) => (
                      <button key={idx} className="flex items-center justify-between rounded-lg border border-slate-200 p-4 hover:border-slate-300 transition-colors bg-white">
                        <span className="text-[13px] font-medium text-slate-700">{item.label}</span>
                        <div className="flex items-center gap-2 text-slate-400">
                          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-slate-100 px-1 text-[11px] font-bold text-slate-600">
                            {item.count}
                          </span>
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Non-Risk Indicators */}
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-6 flex items-start gap-3">
                    <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-green-50 text-green-500">
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg>
                    </div>
                    <div>
                      <h2 className="flex items-center gap-2 font-manrope text-base font-bold text-slate-900">
                        Non-Risk Indicators
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-600">
                          6
                        </span>
                      </h2>
                      <p className="mt-0.5 text-[13px] text-slate-500">
                        Safe wallet types and verified activities
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[
                      { label: "Direct DeFi", count: 1 },
                      { label: "Direct Airdrop", count: 1 },
                      { label: "Direct Fund", count: 1 },
                      { label: "Indirect DeFi", count: 1 },
                      { label: "Indirect Airdrop", count: 1 },
                      { label: "Indirect Fund", count: 1 },
                    ].map((item, idx) => (
                      <button key={idx} className="flex items-center justify-between rounded-lg border border-slate-200 p-4 hover:border-slate-300 transition-colors bg-white">
                        <span className="text-[13px] font-medium text-slate-700">{item.label}</span>
                        <div className="flex items-center gap-2 text-slate-400">
                          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-slate-100 px-1 text-[11px] font-bold text-slate-600">
                            {item.count}
                          </span>
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            )}
            {activeTab !== "Indicators" && (
              <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white">
                <p className="text-slate-500 text-sm">Content for {activeTab} is not implemented yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
