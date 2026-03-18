import { toast } from "sonner";

/**
 * Automatically titles the toast "Success"
 */
export const toastSuccess = (message: string) => {
  return toast.success("Success", {
    description: message,
    duration: 4000,
  });
};

/**
 * Automatically titles the toast "Error"
 */
export const toastError = (message: string) => {
  return toast.error("Error", {
    description: message,
    duration: 5000,
  });
};

/**
 * For long-running processes like "Connecting to DB..."
 */
export const toastLoading = (message: string) => {
  return toast.loading("Processing", {
    description: message,
  });
};

export const toastDismiss = (id?: string | number) => {
  toast.dismiss(id);
};