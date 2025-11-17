import React from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import HomeAuth from "./pages/HomeAuth";
import Dashboard from "./pages/Dashboard";

function Inner() {
  const { token } = useAuth();
  return token ? <Dashboard /> : <HomeAuth />;
}

export default function App() {
  return (
    <AuthProvider>
      <Inner />
    </AuthProvider>
  );
}
