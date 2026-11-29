import { createContext, useContext } from "react";

export const ToastContext = createContext({ showToast: () => {} });

// showToast("Expense added") or showToast("Expense deleted", { action: { label: "Undo", onClick } })
export const useToast = () => useContext(ToastContext);
