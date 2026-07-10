"use client";

import { useEffect, useState } from "react";
import { Provider } from "react-redux";
import { store } from "@/store/store";
import { useAppDispatch } from "@/store/hooks";
import { sessionRestored } from "@/store/authSlice";
import { readSession, clearSession } from "@/lib/authStorage";
import { decodeToken, isTokenExpired } from "@/lib/jwt";

function AuthProvider({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const token = readSession();
    const decoded = token ? decodeToken(token) : null;

    if (!token || !decoded || isTokenExpired(decoded)) {
      clearSession();
      dispatch(sessionRestored(null));
    } else {
      dispatch(sessionRestored({ token, email: decoded.email }));
    }

    setChecking(false);
  }, [dispatch]);

  if (checking) return null;

  return <>{children}</>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <AuthProvider>{children}</AuthProvider>
    </Provider>
  );
}
