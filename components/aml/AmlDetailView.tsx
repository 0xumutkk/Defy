import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import { getAnalyzeAml, AnalyzeAmlResponse, getAnalyzeNetworks, AnalyzeNetworksResponse, getAnalyzeWalletDetail, AnalyzeWalletDetailResponse } from "@/lib/api/analyze";
import { TransactionSankey } from "./TransactionSankey";
import { RiskAnalysisDrawer } from "./RiskAnalysisDrawer";
import { PortfolioDrawer } from "./PortfolioDrawer";
import { ReportDrawer } from "./ReportDrawer";

interface AmlDetailViewProps {
  walletAddress: string;
  onBack: () => void;
}

export function AmlDetailView({ walletAddress, onBack }: AmlDetailViewProps) {
  const [activeTab, setActiveTab] = useState("Indicators");
  const { token, email } = useAuth();
  const [amlData, setAmlData] = useState<AnalyzeAmlResponse["data"] | null>(null);
  const [walletDetail, setWalletDetail] = useState<AnalyzeWalletDetailResponse["data"] | null>(null);
  const [networks, setNetworks] = useState<AnalyzeNetworksResponse["data"]>([]);
  const [selectedNetwork, setSelectedNetwork] = useState("eth");
  const [loading, setLoading] = useState(false);
  const [overviewLoading, setOverviewLoading] = useState(false);
  const [isPortfolioOpen, setIsPortfolioOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [addressCopied, setAddressCopied] = useState(false);

  const [selectedIndicator, setSelectedIndicator] = useState<{
    key: string;
    label: string;
    type: 'risk' | 'non-risk';
  } | null>(null);

  const selectedAddresses = useMemo(() => {
    if (!selectedIndicator || !amlData) return [];
    const sourceList = selectedIndicator.type === 'risk' ? amlData.risky_addresses : amlData.nonrisky_addresses;
    return sourceList?.filter(addr => addr.tag === selectedIndicator.key) || [];
  }, [selectedIndicator, amlData]);

  useEffect(() => {
    getAnalyzeNetworks(token, walletAddress)
      .then((res) => {
        if (res?.data) {
          setNetworks(res.data);
        }
      })
      .catch(console.error);
  }, [token, walletAddress]);

  useEffect(() => {
    setLoading(true);
    getAnalyzeAml(token, walletAddress, selectedNetwork)
      .then((res) => {
        if (res?.data) {
          setAmlData(res.data);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));

    setOverviewLoading(true);
    getAnalyzeWalletDetail(token, walletAddress, selectedNetwork)
      .then((res) => {
        if (res?.data) {
          setWalletDetail(res.data);
        }
      })
      .catch(console.error)
      .finally(() => setOverviewLoading(false));
  }, [token, walletAddress, selectedNetwork]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2000);
  };

  const handleAddressCopy = () => {
    navigator.clipboard.writeText(walletAddress);
    setAddressCopied(true);
    setTimeout(() => setAddressCopied(false), 2000);
  };

  const formatCurrency = (valStr?: string) => {
    if (!valStr) return "-";
    const num = parseFloat(valStr.replace(/[^\d.-]/g, ''));
    const sign = valStr.startsWith('+') ? '+' : valStr.startsWith('-') ? '-' : '';
    if (isNaN(num)) return `$ ${valStr}`;
    
    let formattedNum = num.toString();
    if (Math.abs(num) >= 1000000) {
      formattedNum = (Math.abs(num) / 1000000).toFixed(2) + 'M';
    } else if (Math.abs(num) >= 1000) {
      formattedNum = (Math.abs(num) / 1000).toFixed(2) + 'K';
    } else {
      formattedNum = Math.abs(num).toFixed(2);
    }
    return `$ ${sign}${formattedNum}`;
  };

  const formatDate = (ts?: number) => {
    if (!ts) return "-";
    const d = new Date(ts * 1000);
    const formatter = new Intl.DateTimeFormat('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
      hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC'
    });
    return formatter.format(d);
  };

  const formatLabel = (key: string) => {
    return key.split("_").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  };

  let riskIndicators: Array<{rawKey: string, label: string, count: number}> = [];
  let nonRiskIndicators: Array<{rawKey: string, label: string, count: number}> = [];

  if (amlData) {
    const counts: Record<string, number> = {};
    [...(amlData.risky_addresses || []), ...(amlData.nonrisky_addresses || [])].forEach(addr => {
      counts[addr.tag] = (counts[addr.tag] || 0) + 1;
    });

    riskIndicators = Object.entries(amlData.risky_tags || {})
      .filter(([_, value]) => value === true)
      .map(([key, _]) => ({
        rawKey: key,
        label: formatLabel(key),
        count: counts[key] || 1,
      }));

    nonRiskIndicators = Object.entries(amlData.nonrisky_tags || {})
      .filter(([_, value]) => value === true)
      .map(([key, _]) => ({
        rawKey: key,
        label: formatLabel(key),
        count: counts[key] || 1,
      }));
  }

  const score = amlData?.score || 0;
  const needleAngle = (score / 100) * 180 - 90;

  const tabs = [
    { id: "Indicators", label: "Indicators", count: (riskIndicators.length + nonRiskIndicators.length) || undefined },
    { id: "Overview", label: "Overview" },
    { id: "Impact Analysis", label: "Impact Analysis" },
    { id: "Graph", label: "Graph" },
    { id: "AML History", label: "AML History" },
  ];

  return (
    <>
      {/* Screen View */}
      <div className="flex flex-1 flex-col overflow-hidden bg-white relative print:hidden">
      {/* Top Header */}
      <div className="flex h-[60px] flex-none items-center gap-3 border-b border-slate-200 px-4 sm:px-6">
        <button
          onClick={onBack}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 transition-colors flex-none"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        </button>
        <h1 className="font-manrope text-lg sm:text-xl font-bold text-slate-900 truncate">
          {amlData?.address_name || "Lazarus Group"}
        </h1>
        <div className="flex items-center gap-1 sm:gap-2 rounded-lg bg-slate-50 px-2 py-1 text-[11px] sm:text-[13px] font-mono text-slate-500 border border-slate-100 truncate max-w-[150px] sm:max-w-none">
          <span className="truncate">{walletAddress || "0x51e9d833ecae4e8d9d8be17300aee6d3398c135d"}</span>
          <button onClick={handleAddressCopy} className="text-slate-400 hover:text-slate-600 ml-1 flex-none transition-colors">
            {addressCopied ? (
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
      </div>

      {/* Main Layout */}
      <div className="flex flex-1 flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
        {/* Left Sidebar */}
        <div className="w-full lg:w-[280px] flex-none border-b lg:border-b-0 lg:border-r border-slate-200 bg-white flex flex-col lg:overflow-y-auto">
          <div className="flex flex-col items-center p-5 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-700 mb-2">Risk Score</h2>
            {/* Mock Gauge */}
            <div className="relative w-36 h-20 mb-2 flex justify-center">
              <svg width="128" height="57.599999999999994" className="overflow-visible">
                <g transform="translate(17.91875000000001, 2.8796875)">
                  <g className="doughnut" transform="translate(46.08124999999998, 46.08124999999998)">
                    <g className="arc">
                      <path
                        d="M-41.146,-0.59A4.608,4.608,0,0,1,-45.718,-5.776A46.081,46.081,0,0,1,-31.545,-33.592A4.608,4.608,0,0,1,-24.662,-32.941L-24.662,-32.941A4.608,4.608,0,0,1,-25.236,-26.873A36.865,36.865,0,0,0,-36.574,-4.621A4.608,4.608,0,0,1,-41.146,-0.59Z"
                        style={{ fill: "rgb(34, 197, 94)" }}
                      ></path>
                    </g>
                    <g className="arc">
                      <path
                        d="M-23.708,-33.635A4.608,4.608,0,0,1,-22.2,-40.381A46.081,46.081,0,0,1,22.2,-40.381A4.608,4.608,0,0,1,23.708,-33.635L23.708,-33.635A4.608,4.608,0,0,1,17.76,-32.305A36.865,36.865,0,0,0,-17.76,-32.305A4.608,4.608,0,0,1,-23.708,-33.635Z"
                        style={{ fill: "rgb(245, 158, 11)" }}
                      ></path>
                    </g>
                    <g className="arc">
                      <path
                        d="M24.662,-32.941A4.608,4.608,0,0,1,31.545,-33.592A46.081,46.081,0,0,1,45.718,-5.776A4.608,4.608,0,0,1,41.146,-0.59L41.146,-0.59A4.608,4.608,0,0,1,36.574,-4.621A36.865,36.865,0,0,0,25.236,-26.873A4.608,4.608,0,0,1,24.662,-32.941Z"
                        style={{ fill: "rgb(239, 68, 68)" }}
                      ></path>
                    </g>
                  </g>
                  <g className="needle" transform="translate(46.08124999999998, 46.08124999999998)">
                    <path
                      d="M -2.116189668926626e-16 -5.183999999999999 L 25.344687499999992 -1.7280000000000029 L 6.348569006779878e-16 1.7279999999999998"
                      fill="#464A4F"
                    ></path>
                    <circle cx="0" cy="-1.7279999999999998" r="3.4559999999999995" fill="#464A4F"></circle>
                  </g>
                </g>
              </svg>
              
              <div className="absolute bottom-[-10px] text-center w-full">
                <span className="text-3xl font-extrabold text-red-500 tracking-tight">{score}</span>
                <span className="text-sm text-slate-400 font-semibold ml-0.5">/100</span>
              </div>
            </div>
            <p className="text-center text-[11px] text-slate-500 mt-4 leading-relaxed">
              To view previous scans and track score changes, click the <span className="font-semibold text-slate-600 bg-slate-100 px-1 rounded">AML History</span> tab.
            </p>
          </div>

          <div className="p-6 border-b border-slate-100">
            <div className="grid grid-cols-2 gap-3 mb-3">
              <button onClick={() => { setIsPortfolioOpen(true); setIsReportOpen(false); setSelectedIndicator(null); }} className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 py-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2Z"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>
                Portfolio
              </button>
              <button onClick={() => { setIsReportOpen(true); setIsPortfolioOpen(false); setSelectedIndicator(null); }} className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 py-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/></svg>
                Report
              </button>
              <button 
                onClick={() => {
                  const url = networks.find(n => n.symbol === selectedNetwork)?.scan_site_url;
                  if (url) window.open(`${url}/address/${walletAddress}`, '_blank');
                }}
                className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 py-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6"/><path d="m21 3-9 9"/><path d="M15 3h6v6"/></svg>
                Explorer
              </button>
              <button onClick={handleShare} className={`flex items-center justify-center gap-2 rounded-lg border py-2.5 text-[13px] font-medium transition-colors ${shareCopied ? 'border-green-200 bg-green-50 text-green-600' : 'border-slate-200 text-slate-700 hover:bg-slate-50'}`}>
                {shareCopied ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>
                )}
                {shareCopied ? 'Copied' : 'Share'}
              </button>
            </div>
            <button onClick={() => window.print()} className="w-full flex items-center justify-center gap-2 rounded-lg border border-slate-200 py-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
              Export PDF
            </button>
          </div>

          <div className="p-6">
            <div className="relative">
              <select 
                value={selectedNetwork}
                onChange={(e) => setSelectedNetwork(e.target.value)}
                className="w-full appearance-none rounded-lg border border-blue-200 bg-blue-50/50 py-2.5 pl-4 pr-10 text-[13px] font-medium font-manrope text-blue-600 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
              >
                {networks.length === 0 && <option value="eth">Ethereum</option>}
                {networks.map(net => (
                  <option key={net.symbol} value={net.symbol}>{net.name}</option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-blue-500">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
              </div>
            </div>
          </div>
        </div>

        {/* Right Content */}
        <div className="flex-1 flex flex-col overflow-hidden min-h-[500px] lg:min-h-0">
          {/* Tabs */}
          <div className="flex border-b border-slate-200 px-6 pt-2 overflow-x-auto whitespace-nowrap hide-scrollbar">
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
              <div className="w-full xl:max-w-7xl">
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
                        <span className="flex h-5 items-center justify-center rounded-full bg-red-500 px-2 text-[11px] font-bold text-white">
                          {riskIndicators.length}
                        </span>
                      </h2>
                      <p className="mt-0.5 text-[13px] text-slate-500">
                        Detected risk factors and suspicious activities
                      </p>
                    </div>
                  </div>

                  {loading ? (
                    <div className="flex items-center justify-center py-8 text-sm text-slate-500">Loading indicators...</div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3 gap-4 xl:gap-6">
                      {riskIndicators.map((item, idx) => (
                        <button 
                          key={idx} 
                          onClick={() => { setSelectedIndicator({ key: item.rawKey, label: item.label, type: 'risk' }); setIsPortfolioOpen(false); setIsReportOpen(false); }}
                          className="flex items-center justify-between rounded-lg border border-slate-200 p-4 hover:border-slate-300 transition-colors bg-white text-left"
                        >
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
                  )}
                </div>

                {/* Non-Risk Indicators */}
                {nonRiskIndicators.length > 0 && (
                  <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm mt-6">
                    <div className="mb-6 flex items-start gap-3">
                      <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-green-50 text-green-500">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg>
                      </div>
                      <div>
                        <h2 className="flex items-center gap-2 font-manrope text-base font-bold text-slate-900">
                          Non-Risk Indicators
                          <span className="flex h-5 items-center justify-center rounded-full bg-slate-100 px-2 text-[11px] font-bold text-slate-600">
                            {nonRiskIndicators.length}
                          </span>
                        </h2>
                        <p className="mt-0.5 text-[13px] text-slate-500">
                          Safe wallet types and verified activities
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3 gap-4 xl:gap-6">
                      {nonRiskIndicators.map((item, idx) => (
                        <button 
                          key={idx} 
                          onClick={() => { setSelectedIndicator({ key: item.rawKey, label: item.label, type: 'non-risk' }); setIsPortfolioOpen(false); setIsReportOpen(false); }}
                          className="flex items-center justify-between rounded-lg border border-slate-200 p-4 hover:border-slate-300 transition-colors bg-white text-left"
                        >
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
                )}

              </div>
            )}
            
            {activeTab === "Overview" && (
              <div className="w-full xl:max-w-7xl">
                {overviewLoading ? (
                  <div className="flex items-center justify-center py-8 text-sm text-slate-500">Loading overview...</div>
                ) : (
                  <>
                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm mb-6">
                      <div className="mb-6 flex items-start gap-3">
                        <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
                        </div>
                        <div>
                          <h2 className="font-manrope text-lg font-bold text-slate-900">
                            Wallet Overview
                          </h2>
                          <p className="mt-0.5 text-[13px] text-slate-500">
                            Key statistics and activity metrics for this wallet address
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div className="rounded-lg border border-slate-200 p-4 bg-white">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="flex h-6 w-6 items-center justify-center rounded bg-blue-50 text-blue-500">
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
                            </div>
                          </div>
                          <p className="text-[12px] font-medium text-slate-500 mb-1">Total Transactions</p>
                          <p className="font-bold text-slate-900 text-lg">{walletDetail?.tx_count || 0}</p>
                        </div>

                        <div className="rounded-lg border border-slate-200 p-4 bg-white">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="flex h-6 w-6 items-center justify-center rounded bg-purple-50 text-purple-500">
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
                            </div>
                          </div>
                          <p className="text-[12px] font-medium text-slate-500 mb-1">First Seen (UTC)</p>
                          <p className="font-bold text-slate-900 text-base">{formatDate(walletDetail?.first_tx_date)}</p>
                        </div>

                        <div className="rounded-lg border border-slate-200 p-4 bg-white">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="flex h-6 w-6 items-center justify-center rounded bg-orange-50 text-orange-500">
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                            </div>
                          </div>
                          <p className="text-[12px] font-medium text-slate-500 mb-1">Last Seen (UTC)</p>
                          <p className="font-bold text-slate-900 text-base">{formatDate(walletDetail?.last_tx_date)}</p>
                        </div>

                        <div className="rounded-lg border border-slate-200 p-4 bg-white">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="flex h-6 w-6 items-center justify-center rounded bg-emerald-50 text-emerald-500">
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                            </div>
                          </div>
                          <p className="text-[12px] font-medium text-slate-500 mb-1">Total Volume</p>
                          <p className="font-bold text-slate-900 text-lg">{formatCurrency(walletDetail?.total_volume_usd)}</p>
                        </div>

                        <div className="rounded-lg border border-slate-200 p-4 bg-white">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="flex h-6 w-6 items-center justify-center rounded bg-green-50 text-green-500">
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                            </div>
                          </div>
                          <p className="text-[12px] font-medium text-slate-500 mb-1">Incoming Volume</p>
                          <p className="font-bold text-slate-900 text-lg">{formatCurrency(walletDetail?.incoming_volume_usd)}</p>
                        </div>

                        <div className="rounded-lg border border-slate-200 p-4 bg-white">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="flex h-6 w-6 items-center justify-center rounded bg-red-50 text-red-500">
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                            </div>
                          </div>
                          <p className="text-[12px] font-medium text-slate-500 mb-1">Outgoing Volume</p>
                          <p className="font-bold text-slate-900 text-lg">{formatCurrency(walletDetail?.outgoing_volume_usd)}</p>
                        </div>

                        <div className="rounded-lg border border-slate-200 p-4 bg-white">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="flex h-6 w-6 items-center justify-center rounded bg-blue-50 text-blue-500">
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>
                            </div>
                          </div>
                          <p className="text-[12px] font-medium text-slate-500 mb-1">Average Tx Value</p>
                          <p className="font-bold text-slate-900 text-lg">{formatCurrency(walletDetail?.avg_tx_value_usd)}</p>
                        </div>

                        <div className="rounded-lg border border-slate-200 p-4 bg-white">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="flex h-6 w-6 items-center justify-center rounded bg-green-50 text-green-500">
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>
                            </div>
                          </div>
                          <p className="text-[12px] font-medium text-slate-500 mb-1">Avg Incoming Value</p>
                          <p className="font-bold text-slate-900 text-lg">{formatCurrency(walletDetail?.avg_incoming_value_usd)}</p>
                        </div>

                        <div className="rounded-lg border border-slate-200 p-4 bg-white">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="flex h-6 w-6 items-center justify-center rounded bg-red-50 text-red-500">
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>
                            </div>
                          </div>
                          <p className="text-[12px] font-medium text-slate-500 mb-1">Avg Outgoing Value</p>
                          <p className="font-bold text-slate-900 text-lg">{formatCurrency(walletDetail?.avg_outgoing_value_usd)}</p>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                      <div className="flex items-center gap-3 mb-6">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-700"><path d="M7 16V4M7 4L3 8M7 4l4 4"/><path d="M17 8v12M17 20l-4-4M17 20l4-4"/></svg>
                        <h2 className="font-manrope text-lg font-bold text-slate-900">
                          Transaction Actions Analysis
                        </h2>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
                      </div>

                      {walletDetail ? (
                        <TransactionSankey 
                          incoming={walletDetail.incoming_analyze || []} 
                          outgoing={walletDetail.outgoing_analyze || []} 
                        />
                      ) : (
                        <div className="h-64 flex items-center justify-center text-slate-400">Loading analysis...</div>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}
            
            {activeTab !== "Indicators" && activeTab !== "Overview" && (
              <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white">
                <p className="text-slate-500 text-sm">Content for {activeTab} is not implemented yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Risk Analysis Drawer */}
      {selectedIndicator && (
        <RiskAnalysisDrawer 
          indicator={selectedIndicator} 
          addresses={selectedAddresses} 
          onClose={() => setSelectedIndicator(null)} 
        />
      )}
      
      {/* Portfolio Drawer */}
      {isPortfolioOpen && (
        <PortfolioDrawer
          walletAddress={walletAddress}
          network={selectedNetwork}
          explorerUrl={networks.find(n => n.symbol === selectedNetwork)?.scan_site_url}
          onClose={() => setIsPortfolioOpen(false)}
        />
      )}

      {/* Report Drawer */}
      {isReportOpen && (
        <ReportDrawer
          walletAddress={walletAddress}
          network={selectedNetwork}
          amlData={amlData}
          walletDetail={walletDetail}
          onClose={() => setIsReportOpen(false)}
        />
      )}
    </div>

      {/* Print View */}
      <div className="hidden print:block w-full bg-white text-black p-8 font-sans h-screen">
        {/* Header */}
        <div className="flex justify-between items-end border-b-4 border-blue-500 pb-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-black">AML Compliance Report</h1>
            <p className="text-sm text-gray-500 mt-1">Anti-Money Laundering Analysis</p>
          </div>
          <div className="text-right text-[11px] text-gray-500 leading-tight">
            {email && <p>Generated by: {email}</p>}
            <p>{new Date().toLocaleString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '')}</p>
          </div>
        </div>

        {/* Executive Summary */}
        <div className="mb-10">
          <h2 className="text-lg font-bold border-b border-gray-200 pb-2 mb-6 text-black">Executive Summary</h2>
          <div className="bg-slate-50 border-l-4 border-blue-500 p-5 rounded-r mb-6">
            <p className="text-xs text-gray-500 mb-1.5">Analyzed Address</p>
            <p className="font-bold text-sm mb-1.5 break-all text-black">{walletAddress}</p>
            <p className="text-sm text-blue-500 break-all">{walletAddress}</p>
          </div>
          
          <div className="grid grid-cols-2 gap-6">
            <div className="border border-gray-200 rounded-lg p-5">
              <p className="text-xs text-gray-500 mb-1.5">Network</p>
              <p className="font-bold text-black text-sm">{networks.find(n => n.symbol === selectedNetwork)?.name || "Multi Chain"}</p>
            </div>
            <div className="border border-gray-200 rounded-lg p-5">
              <p className="text-xs text-gray-500 mb-1.5">Risk Assessment</p>
              <p className={`font-bold text-sm ${score > 70 ? 'text-red-600' : score > 30 ? 'text-yellow-600' : 'text-green-600'}`}>
                {score > 70 ? 'High' : score > 30 ? 'Medium' : 'Low'}
              </p>
            </div>
          </div>
        </div>

        {/* Risk Score Analysis */}
        <div>
          <h2 className="text-lg font-bold border-b border-gray-200 pb-2 mb-6 text-black">AML Risk Score Analysis</h2>
          <div className="border border-gray-200 bg-slate-50 rounded-lg p-8 flex flex-col items-center justify-center min-h-[300px]">
            <p className="text-gray-400 italic mb-10 text-[13px]">Risk gauge not available</p>
            <div className={`border rounded-lg px-12 py-3 font-bold text-base ${
              score > 70 ? 'border-red-600 text-red-600 bg-red-50/50' 
              : score > 30 ? 'border-yellow-600 text-yellow-600 bg-yellow-50/50' 
              : 'border-green-600 text-green-600 bg-green-50/50'
            }`}>
              {score > 70 ? 'High' : score > 30 ? 'Medium' : 'Low'}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="fixed bottom-8 left-8 right-8 border-t border-gray-200 pt-4 flex justify-between text-[11px] text-gray-400">
          <p>Confidential - AML Compliance Report</p>
          <p>Page 1 of 1</p>
        </div>
      </div>
    </>
  );
}
