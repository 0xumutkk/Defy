"use client";

import { useState } from "react";
import { searchAddress, NetworkInfo } from "@/lib/api/investigations";
import { useAppDispatch } from "@/store/hooks";
import { addWalletToGraph } from "@/store/investigationSlice";
import { useAuth } from "@/hooks/useAuth";

interface WalletSearchProps {
  investigationId: string;
}

export function WalletSearch({ investigationId }: WalletSearchProps) {
  const { token } = useAuth();
  const dispatch = useAppDispatch();

  const [isExpanded, setIsExpanded] = useState(false);
  const [address, setAddress] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [networks, setNetworks] = useState<NetworkInfo[] | null>(null);
  const [selectedNetworkCode, setSelectedNetworkCode] = useState<string>("");
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!address.trim() || !token) return;

    setIsSearching(true);
    setError(null);
    setNetworks(null);
    setSelectedNetworkCode("");

    try {
      const res = await searchAddress(token, address.trim());
      const discovered = res.data.networks;
      setNetworks(discovered);
      if (discovered.length === 1) {
        setSelectedNetworkCode(discovered[0].code);
      }
    } catch (err: any) {
      setError(err.message || "Failed to search address.");
    } finally {
      setIsSearching(false);
    }
  }

  async function handleAddWallet() {
    if (!token || !investigationId || !address || !selectedNetworkCode) return;

    setIsAdding(true);
    setError(null);

    try {
      await dispatch(
        addWalletToGraph({
          token,
          id: investigationId,
          address: address.trim(),
          network: selectedNetworkCode,
        })
      ).unwrap();
      // Reset form on success
      setAddress("");
      setNetworks(null);
      setSelectedNetworkCode("");
    } catch (err: any) {
      setError(err.message || "Failed to add wallet.");
    } finally {
      setIsAdding(false);
    }
  }

  function handleClose() {
    setIsExpanded(false);
    setAddress("");
    setNetworks(null);
    setSelectedNetworkCode("");
    setError(null);
  }

  if (!isExpanded) {
    return (
      <button
        type="button"
        onClick={() => setIsExpanded(true)}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-lg text-slate-600 shadow-sm transition hover:border-brand hover:text-brand"
        title="Add Wallet"
      >
        +
      </button>
    );
  }

  return (
    <div className="flex w-72 flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm relative">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-800">Add Wallet</h3>
        <button
          type="button"
          onClick={handleClose}
          className="text-slate-400 hover:text-slate-600 transition"
          title="Close"
        >
          ✕
        </button>
      </div>
      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          type="text"
          placeholder="Enter wallet address..."
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none transition focus:border-brand focus:ring-1 focus:ring-brand"
        />
        <button
          type="submit"
          disabled={!address.trim() || isSearching}
          className="rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 disabled:opacity-50"
        >
          {isSearching ? "Searching..." : "Search"}
        </button>
      </form>

      {error && <p className="text-xs text-red-500">{error}</p>}

      {networks && networks.length > 0 && (
        <div className="flex flex-col gap-3 rounded-lg bg-slate-50 p-3">
          <p className="text-xs font-medium text-slate-600">
            Select a network to add this wallet:
          </p>
          <div className="flex flex-wrap gap-2">
            {networks.map((net) => (
              <button
                key={net.code}
                type="button"
                onClick={() => setSelectedNetworkCode(net.code)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  selectedNetworkCode === net.code
                    ? "border-brand bg-brand text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-brand hover:text-brand"
                }`}
              >
                {net.name}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleAddWallet}
            disabled={!selectedNetworkCode || isAdding}
            className="mt-1 w-full rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-600 disabled:opacity-50"
          >
            {isAdding ? "Adding..." : "Add to Investigation"}
          </button>
        </div>
      )}

      {networks && networks.length === 0 && (
        <p className="text-xs text-slate-500">No networks found for this address.</p>
      )}
    </div>
  );
}
