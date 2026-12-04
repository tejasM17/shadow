import React from "react";
import ReactDOM from "react-dom/client";
import App from "./app/App";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/inter-tight/400.css";
import "@fontsource/jetbrains-mono/400.css";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
