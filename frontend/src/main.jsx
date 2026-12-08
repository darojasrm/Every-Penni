import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
// Imported here, not with @import in index.css: Tailwind inlines CSS @imports,
// which breaks the font's relative ./files/*.woff2 paths. From JS, Vite
// resolves them and copies the font files into the build.
import "@fontsource-variable/inter";
import "./index.css";
import { AuthProvider } from "./context/AuthProvider.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { ToastProvider } from "./context/ToastProvider.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <ThemeProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </ThemeProvider>
    </AuthProvider>
  </React.StrictMode>,
);
