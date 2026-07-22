import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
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
    // API returns a flat array in data, not a paginated object
    return res.data;
  }
);

export const loadInvestigationDetail = createAsyncThunk(
  "investigation/loadDetail",
  async ({ token, id }: { token: string; id: string }) => {
    const numericId = parseInt(id, 10);

    // Step 1: fetch token list (stored in state for the token picker)
    const tokenRes = await fetchTokenList(token, numericId);
    const tokens = tokenRes.data ?? [];

    // Step 2: default — send contract_address=all&symbol=USD (mentordön öğrenilen curl formatı)
    const detailRes = await fetchInvestigationDetail(token, numericId, "all", "USD");
    return {
      payload: detailRes.data as InvestigationPayload,
      // Mark no specific token selected in default "all" view
      selectedToken: null as typeof tokens[0] | null,
      tokenList: tokens,
    };
  }
);

// Thunk: token picker'dan token seçildiğinde sadece /get çağrılır
export const selectToken = createAsyncThunk(
  "investigation/selectToken",
  async ({ token, id, contractAddress, tokenItem }: {
    token: string;
    id: string;
    contractAddress: string;
    tokenItem: TokenListItem;
  }) => {
    const numericId = parseInt(id, 10);
    // symbol=USD her zaman sabit — denomination (gösterim birimi), filtre değil.
    // Filtreleme sadece contract_address ile yapılıyor.
    const detailRes = await fetchInvestigationDetail(token, numericId, contractAddress, "USD");
    return {
      payload: detailRes.data as InvestigationPayload,
      selectedToken: tokenItem,
    };
  }
);

// ─── State ──────────────────────────────────────────────────────────────────

interface InvestigationState {
  list: InvestigationListItem[];
  tokenList: TokenListItem[];
  selectedId: string | null;
  selectedToken: TokenListItem | null;
  graphPayload: InvestigationPayload | null;
  listLoading: boolean;
  tokenListLoading: boolean;
  detailLoading: boolean;
  listError: string | null;
  detailError: string | null;
}

const initialState: InvestigationState = {
  list: [],
  tokenList: [],
  selectedId: null,
  selectedToken: null,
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
        // action.payload is the flat array directly
        state.list = action.payload;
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
      })
      .addCase(loadInvestigationDetail.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.tokenListLoading = false;
        state.graphPayload = action.payload.payload;
        state.selectedToken = action.payload.selectedToken;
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
      })
      .addCase(selectToken.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.graphPayload = action.payload.payload;
        state.selectedToken = action.payload.selectedToken;
      })
      .addCase(selectToken.rejected, (state, action) => {
        state.detailLoading = false;
        state.detailError = action.error.message ?? "Unknown error";
      });
  },
});

export const { clearDetail } = investigationSlice.actions;
export default investigationSlice.reducer;
export type { InvestigationState };
