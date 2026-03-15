import React from "react";
import ReactDOM from "react-dom/client";
import { GoogleOAuthProvider } from '@react-oauth/google';
import { App } from "./App.jsx";
import "./index.css";

// Falls back to a placeholder so GoogleOAuthProvider doesn't crash when
// VITE_GOOGLE_CLIENT_ID is not set. Google login simply won't work until
// a real client ID is added to frontend/.env
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "not-configured";

ReactDOM.createRoot(document.getElementById("root")).render(
  <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
    <App />
  </GoogleOAuthProvider>
);

