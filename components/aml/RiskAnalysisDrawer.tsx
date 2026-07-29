import React, { useState } from "react";

export interface RiskAnalysisDrawerProps {
  indicator: {
    key: string;
    label: string;
    type: "risk" | "non-risk";
  } | null;
  addresses: Array<{
    address: string;
    name: string;
    source: string | null;
    tag: string;
    volume: number;
  }>;
  onClose: () => void;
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
      className="ml-2 flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition border border-transparent hover:border-slate-200"
      title="Copy Hash"
    >
      {copied ? (
        <span className="text-[10px] font-bold text-emerald-500">✓</span>
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
        </svg>
      )}
    </button>
  );
}

export function RiskAnalysisDrawer({ indicator, addresses, onClose }: RiskAnalysisDrawerProps) {
  if (!indicator) return null;

  const isRisk = indicator.type === "risk";
  const formatCurrency = (val: number) => {
    if (val >= 1000000) return `$${(val / 1000000).toFixed(2)}M`;
    if (val >= 1000) return `$${(val / 1000).toFixed(2)}K`;
    return `$${val.toFixed(2)}`;
  };

  const shorten = (addr: string) => {
    if (!addr) return "";
    if (addr.length <= 12) return addr;
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <div>
      {/* Drawer */}
      <div className="absolute inset-y-0 right-0 z-40 flex w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl transition-transform">
      {/* Header */}
      <div className="flex flex-none items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </div>
          <div>
            <h3 className="font-manrope text-[15px] font-bold text-slate-900">Risk Analysis Details</h3>
            <p className="text-[12px] text-slate-500 mt-0.5">Detailed risk assessment breakdown</p>
          </div>
        </div>
        <button 
          onClick={onClose} 
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5 bg-[#fafafa]">
        {/* Summary Box */}
        <div className={`mb-5 rounded-xl border p-4 ${isRisk ? 'border-red-200 bg-red-50/50' : 'border-green-200 bg-green-50/50'}`}>
           <h4 className={`text-[13px] font-bold flex items-center gap-2 ${isRisk ? 'text-red-700' : 'text-green-700'}`}>
             {isRisk ? (
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
             ) : (
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg>
             )}
             {isRisk ? 'Risk Counterparties' : 'Safe Counterparties'}
           </h4>
           <p className={`text-[12px] mt-1 ${isRisk ? 'text-red-600' : 'text-green-600'}`}>
             {addresses.length} {addresses.length === 1 ? 'address' : 'addresses'} found
           </p>
        </div>

        {/* Address List */}
        <div className="space-y-4">
          {addresses.map((addr, idx) => (
            <div key={`${addr.address}-${idx}`} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-slate-300 transition-colors">
              <div className="flex justify-between items-start mb-2">
                 <span className="font-mono text-[13px] text-slate-600 bg-slate-50 px-2 py-0.5 rounded border border-slate-100 flex items-center">
                   {shorten(addr.address)}
                 </span>
                 <CopyButton text={addr.address} />
              </div>
              
              <p className="font-manrope font-bold text-slate-900 text-[15px] mb-3">{addr.name || "Unknown Entity"}</p>
              
              <div className="mb-4">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700 shadow-sm bg-white">
                  {indicator.label}
                </span>
              </div>

              <div className="flex justify-between items-end border-t border-slate-100 pt-3 mb-3">
                 <span className="text-[12px] font-medium text-slate-500">Volume</span>
                 <span className="font-bold text-slate-900 text-[14px]">{formatCurrency(addr.volume)}</span>
              </div>

              <p className="text-[12px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-100 leading-relaxed">
                 <span className="font-mono font-medium text-slate-600">{shorten(addr.address)}</span> has transacted with the analyzed wallet and is tagged as <strong className="text-slate-700">"{indicator.label}"</strong>
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
    </div>
  );
}
