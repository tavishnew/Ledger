import { toast as sonnerToast, type Toast } from "sonner";

interface ToastOptions {
  title?: string;
  description?: string;
  variant?: "default" | "destructive";
}

function useToast() {
  const toast = ({ title, description, variant = "default" }: ToastOptions) => {
    if (variant === "destructive") {
      return sonnerToast.error(title, { description });
    }
    return sonnerToast.success(title, { description });
  };

  return { toast };
}

export { useToast };