import React, { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { getAnalyzeTags, AnalyzeTagsResponse } from "@/lib/api/analyze";

interface ReportDrawerProps {
  walletAddress: string;
  network?: string;
  amlData?: any;
  walletDetail?: any;
  onClose: () => void;
}

export function ReportDrawer({ walletAddress, onClose }: ReportDrawerProps) {
  const { token } = useAuth();
  const [tags, setTags] = useState<AnalyzeTagsResponse["data"]>([]);
  const [loading, setLoading] = useState(true);

  const [walletName, setWalletName] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    getAnalyzeTags(token)
      .then(res => {
        if (isMounted && res.data) {
          // Filter out 'None' tag if we want, or keep it. The screenshot shows from 'Blacklist Accounts', so we can keep all.
          setTags(res.data.filter(t => t.name !== "None"));
        }
      })
      .catch(console.error)
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  }, [token]);

  const handleSubmit = () => {
    if (!selectedTag) return;
    setIsSubmitting(true);
    // Simulate API call for submission
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitSuccess(true);
      setTimeout(() => {
        onClose();
      }, 2000);
    }, 1000);
  };

  return (
    <div>
      {/* Drawer */}
      <div className="absolute inset-y-0 right-0 z-40 flex w-full max-w-[420px] flex-col border-l border-slate-200 bg-white shadow-2xl transition-transform">
        {/* Header */}
        <div className="flex flex-none items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
          <div className="flex items-center gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-600"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" x2="8" y1="13" y2="13" /><line x1="16" x2="8" y1="17" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>
            <div>
              <h3 className="text-[16px] font-bold text-slate-900 leading-tight">Report Risk</h3>
              <p className="text-[12px] text-slate-500">Report known risks for this wallet</p>
            </div>
          </div>
          <button onClick={onClose} className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-white flex flex-col hide-scrollbar">
          {submitSuccess ? (
            <div className="flex flex-col items-center justify-center flex-1 p-8 text-center">
              <div className="w-16 h-16 bg-green-100 text-green-500 rounded-full flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Report Submitted</h3>
              <p className="text-slate-500 text-sm">Thank you for reporting. Our team will review this shortly.</p>
            </div>
          ) : (
            <div className="p-6 flex flex-col h-full">
              <div className="flex items-center gap-2 mb-1">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-900"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                <h2 className="text-xl font-bold text-slate-900">Report Risk</h2>
              </div>
              <p className="text-[13px] text-slate-500 mb-6">Report any risks you know about this wallet</p>

              <div className="mb-5">
                <label className="block text-[13px] font-medium text-slate-900 mb-2">Wallet Address</label>
                <input
                  type="text"
                  readOnly
                  value={walletAddress}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-[13px] text-slate-500 font-mono focus:outline-none"
                />
              </div>

              <div className="mb-6">
                <label className="block text-[13px] font-medium text-slate-900 mb-2">Wallet Name (Optional)</label>
                <input
                  type="text"
                  value={walletName}
                  onChange={(e) => setWalletName(e.target.value)}
                  placeholder="Enter wallet name"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none focus:ring-1 focus:ring-slate-300 transition-colors"
                />
              </div>

              <div className="flex-1 flex flex-col min-h-0 mb-6">
                <label className="block text-[13px] font-medium text-slate-900 mb-1">Risk Tags</label>
                <p className="text-[12px] text-slate-500 mb-3">Select risk tags associated with this wallet</p>

                <div className="flex-1 overflow-y-auto border-t border-b border-slate-100 py-2 hide-scrollbar relative">
                  {loading ? (
                    <div className="flex items-center justify-center h-32 text-sm text-slate-400">Loading tags...</div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {tags.map((tag) => (
                        <label
                          key={tag.id}
                          className={`flex items-center gap-3 rounded-lg border px-4 py-3 cursor-pointer transition-colors ${selectedTag === tag.tag
                              ? 'border-slate-900 bg-slate-50'
                              : 'border-slate-200 bg-white hover:bg-slate-50'
                            }`}
                        >
                          <input
                            type="radio"
                            name="risk_tag"
                            value={tag.tag}
                            checked={selectedTag === tag.tag}
                            onChange={() => setSelectedTag(tag.tag)}
                            className="w-4 h-4 border-slate-300 text-slate-900 focus:ring-slate-900 cursor-pointer"
                          />
                          <span className="text-[13px] font-medium text-slate-900">{tag.name}</span>
                        </label>
                      ))}
                    </div>
                  )}
                  {/* Visual scroll indicator gradient */}
                  <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-white to-transparent" />
                </div>
              </div>

              <button
                onClick={handleSubmit}
                disabled={!selectedTag || isSubmitting}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#0f172a] py-3 text-[14px] font-medium text-white hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mb-6"
              >
                {isSubmitting ? (
                  <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><line x1="4" x2="4" y1="22" y2="15" /></svg>
                    Report Risk
                  </>
                )}
              </button>

              <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 flex gap-3 items-start">
                <div className="text-blue-500 mt-0.5">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></svg>
                </div>
                <div>
                  <h4 className="text-[13px] font-bold text-blue-700 mb-1">Information</h4>
                  <p className="text-[12px] text-blue-600 leading-relaxed">
                    Your risk report will be reviewed by our team and reflected in the system within 10 days
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
