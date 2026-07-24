import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchInvestigationList,
  fetchTokenList,
  fetchInvestigationDetail,
  InvestigationListItem,
  TokenListItem,
} from "@/lib/api/investigations";
import { InvestigationPayload } from "@/lib/investigations/types";

// ─── Thunks ────────────────────────────────────────────────────────────────

export const loadInvestigationList = createAsyncThunk(
  "investigation/loadList",
  async ({ token, page, limit }: { token: string; page?: number; limit?: number }) => {
    const res = await fetchInvestigationList(token, page, limit);
    return { items: res.data, pageCount: res.page_count ?? 1 };
  }
);

export const loadInvestigationDetail = createAsyncThunk(
  "investigation/loadDetail",
  async ({ token, id }: { token: string; id: string }) => {
    const numericId = parseInt(id, 10);

    // Step 1: fetch token list (stored in state for the token picker)
    const tokenRes = await fetchTokenList(token, numericId);
    const tokens = tokenRes.data ?? [];

    // Step 2: always default to contract_address=all & network=all ("All Tokens" view)
    const detailRes = await fetchInvestigationDetail(token, numericId, "all", "all");
    return {
      payload: detailRes.data as InvestigationPayload,
      // No specific token selected — default is "All Tokens"
      selectedToken: null as typeof tokens[0] | null,
      selectedNetwork: "all",
      tokenList: tokens,
    };
  }
);

// Thunk: token picker'dan token seçildiğinde sadece /get çağrılır
export const selectToken = createAsyncThunk(
  "investigation/selectToken",
  async ({ token, id, contractAddress, network, tokenItem }: {
    token: string;
    id: string;
    contractAddress: string;
    network: string;
    tokenItem: TokenListItem;
  }) => {
    const numericId = parseInt(id, 10);
    const detailRes = await fetchInvestigationDetail(token, numericId, contractAddress, network);
    return {
      payload: detailRes.data as InvestigationPayload,
      selectedToken: tokenItem,
      selectedNetwork: network,
    };
  }
);

// Thunk: network picker'dan ağ seçildiğinde — token filtresi sıfırlanır, tüm tokenlar gösterilir
export const selectNetworkFilter = createAsyncThunk(
  "investigation/selectNetworkFilter",
  async ({ token, id, network }: { token: string; id: string; network: string }) => {
    const numericId = parseInt(id, 10);
    const detailRes = await fetchInvestigationDetail(token, numericId, "all", network);
    return {
      payload: detailRes.data as InvestigationPayload,
      selectedNetwork: network,
    };
  }
);

// ─── State ──────────────────────────────────────────────────────────────────

interface InvestigationState {
  list: InvestigationListItem[];
  pageCount: number;
  tokenList: TokenListItem[];
  selectedId: string | null;
  selectedToken: TokenListItem | null;
  /** Active network filter sent to the backend (e.g. "eth", "all"). */
  selectedNetwork: string;
  graphPayload: InvestigationPayload | null;
  listLoading: boolean;
  tokenListLoading: boolean;
  detailLoading: boolean;
  listError: string | null;
  detailError: string | null;
}

const initialState: InvestigationState = {
  list: [],
  pageCount: 1,
  tokenList: [],
  selectedId: null,
  selectedToken: null,
  selectedNetwork: "all",
  graphPayload: null,
  listLoading: false,
  tokenListLoading: false,
  detailLoading: false,
  listError: null,
  detailError: null,
};

// ─── Slice ──────────────────────────────────────────────────────────────────

const investigationSlice = createSlice({
  name: "investigation",
  initialState,
  reducers: {
    clearDetail(state) {
      state.graphPayload = null;
      state.selectedId = null;
      state.selectedToken = null;
      state.selectedNetwork = "all";
      state.detailError = null;
    },
  },
  extraReducers: (builder) => {
    // List
    builder
      .addCase(loadInvestigationList.pending, (state) => {
        state.listLoading = true;
        state.listError = null;
      })
      .addCase(loadInvestigationList.fulfilled, (state, action) => {
        state.listLoading = false;
        state.list = action.payload.items;
        state.pageCount = action.payload.pageCount;
      })
      .addCase(loadInvestigationList.rejected, (state, action) => {
        state.listLoading = false;
        state.listError = action.error.message ?? "Unknown error";
      });

    // Detail (investigation seçildiğinde: token list + /get)
    builder
      .addCase(loadInvestigationDetail.pending, (state, action) => {
        state.detailLoading = true;
        state.tokenListLoading = true;
        state.detailError = null;
        state.selectedId = action.meta.arg.id;
        state.graphPayload = null;
        state.tokenList = [];
        state.selectedToken = null;
        state.selectedNetwork = "all";
      })
      .addCase(loadInvestigationDetail.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.tokenListLoading = false;
        state.graphPayload = action.payload.payload;
        state.selectedToken = action.payload.selectedToken;
        state.selectedNetwork = action.payload.selectedNetwork;
        state.tokenList = action.payload.tokenList;
      })
      .addCase(loadInvestigationDetail.rejected, (state, action) => {
        state.detailLoading = false;
        state.tokenListLoading = false;
        state.detailError = action.error.message ?? "Unknown error";
      });

    // Token picker'dan seçim yapıldığında: sadece /get
    builder
      .addCase(selectToken.pending, (state, action) => {
        state.detailLoading = true;
        state.detailError = null;
        // graphPayload'ı null YAPMA — eski grafik token yüklenirken görünür kalsın.
        // Bu, node pozisyonlarının korunmasını sağlar (asıl platform davranışı).
        state.selectedToken = action.meta.arg.tokenItem;
        state.selectedNetwork = action.meta.arg.network;
      })
      .addCase(selectToken.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.graphPayload = action.payload.payload;
        state.selectedToken = action.payload.selectedToken;
        state.selectedNetwork = action.payload.selectedNetwork;
      })
      .addCase(selectToken.rejected, (state, action) => {
        state.detailLoading = false;
        state.detailError = action.error.message ?? "Unknown error";
      });

    // Network picker'dan ağ seçildiğinde: token sıfırlanır, sadece ağ filtrelenir
    builder
      .addCase(selectNetworkFilter.pending, (state, action) => {
        state.detailLoading = true;
        state.detailError = null;
        state.selectedToken = null;  // token filtresini sıfırla
        state.selectedNetwork = action.meta.arg.network;
      })
      .addCase(selectNetworkFilter.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.graphPayload = action.payload.payload;
        state.selectedNetwork = action.payload.selectedNetwork;
      })
      .addCase(selectNetworkFilter.rejected, (state, action) => {
        state.detailLoading = false;
        state.detailError = action.error.message ?? "Unknown error";
      });
  },
});

export const { clearDetail } = investigationSlice.actions;
export default investigationSlice.reducer;
export type { InvestigationState };
