import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
  status: "checking" | "authenticated" | "unauthenticated";
  email: string | null;
}

const initialState: AuthState = {
  status: "checking",
  email: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginSuccess(state, action: PayloadAction<{ email: string }>) {
      state.status = "authenticated";
      state.email = action.payload.email;
    },
    logout(state) {
      state.status = "unauthenticated";
      state.email = null;
    },
    sessionRestored(state, action: PayloadAction<{ email: string } | null>) {
      if (action.payload) {
        state.status = "authenticated";
        state.email = action.payload.email;
      } else {
        state.status = "unauthenticated";
        state.email = null;
      }
    },
  },
});

export const { loginSuccess, logout, sessionRestored } = authSlice.actions;
export default authSlice.reducer;
