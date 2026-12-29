import "./features/pwa/installPrompt.ts";
import { createRoot } from "react-dom/client";
import { AlertCircle, Check, Info } from "lucide-react";
import { Toaster } from "sonner";
import { inject } from "@vercel/analytics";
import "./index.css";
import { Provider } from "react-redux";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { store } from "./app/store.ts";
import { queryClient } from "./libs/queryClient.ts";
import AppRoutes from "./app/routes/AppRoutes.tsx";
import InstallPrompt from "./features/pwa/InstallPrompt.tsx";

inject();

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <Provider store={store}>
      <AppRoutes />
      <InstallPrompt />
      <Toaster
      theme="light"
      position="bottom-right"
      offset={{ bottom: 24, right: 24 }}
      mobileOffset={{
        bottom: "calc(env(safe-area-inset-bottom) + 5rem)",
        left: 16,
        right: 16,
      }}
      icons={{
        success: <Check size={15} strokeWidth={2.2} aria-hidden="true" />,
        error: <AlertCircle size={15} strokeWidth={2.2} aria-hidden="true" />,
        info: <Info size={15} strokeWidth={2} aria-hidden="true" />,
      }}
      toastOptions={{
        duration: 3200,
        style: {
          background: "var(--color-background)",
          color: "var(--color-foreground)",
          border: "1px solid var(--color-foreground)",
          borderRadius: "var(--radius-control)",
          fontFamily: "var(--font-body)",
          fontSize: "13px",
          fontWeight: 500,
          boxShadow: "0 10px 28px rgba(10, 10, 10, 0.08)",
        },
      }}
    />
    </Provider>
    {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
  </QueryClientProvider>,
);
