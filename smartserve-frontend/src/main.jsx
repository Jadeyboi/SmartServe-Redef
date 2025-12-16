import React, { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./utils/firebase";
import App from "./App.jsx";
import { Toaster } from "sonner";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
    <Toaster
      richColors
      position="top-center"
      toastOptions={{
        classNames: {
          toast: "!rounded-xl !px-5 !py-4 !shadow-lg",
          title: "!text-base sm:!text-lg",
          description: "!text-sm sm:!text-base",
          actionButton: "!text-sm sm:!text-base",
        },
      }}
    />
  </StrictMode>
);
