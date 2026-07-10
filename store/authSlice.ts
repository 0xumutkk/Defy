import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
  status: "checking" | "authenticated" | "unauthenticated";
  email: string | null;
  token: string | null;
}

const initialState: AuthState = {
  status: "checking",
  email: null,
  token: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginSuccess(state, action: PayloadAction<{ token: string; email: string }>) {
      state.status = "authenticated";
      state.token = action.payload.token;
      state.email = action.payload.email;
    },
    logout(state) {
      state.status = "unauthenticated";
      state.token = null;
      state.email = null;
    },
    sessionRestored(state, action: PayloadAction<{ token: string; email: string } | null>) {
      if (action.payload) {
        state.status = "authenticated";
        state.token = action.payload.token;
        state.email = action.payload.email;
      } else {
        state.status = "unauthenticated";
        state.token = null;
        state.email = null;
      }
    },
  },
});

export const { loginSuccess, logout, sessionRestored } = authSlice.actions;
export default authSlice.reducer;
