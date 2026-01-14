import { ToastItem } from "../components/ui/ToastStack";

export type AppError = {
  message: string;
  source?: string;
};

export function mapErrorToToast(error: unknown, source?: string): ToastItem {
  const message =
    error instanceof Error ? error.message : "Unexpected error occurred.";
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    message: source ? `${source}: ${message}` : message,
    variant: "error",
  };
}

export function toAppError(error: unknown, source?: string): AppError {
  const message =
    error instanceof Error ? error.message : "Unexpected error occurred.";
  return { message, source };
}
