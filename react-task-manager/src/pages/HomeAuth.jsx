import React, { useState } from "react";
import { Login, Signup } from "../components/AuthForm";

export default function HomeAuth() {
  const [mode, setMode] = useState("login");

  return (
    <div className="h-screen bg-gray-100 flex items-center justify-center">
      {mode === "login"
        ? <Login onSwitch={() => setMode("signup")} />
        : <Signup onSwitch={() => setMode("login")} />}
    </div>
  );
}
