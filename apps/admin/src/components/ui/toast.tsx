"use client";

// Small notifications in the corner ("Saving product…" → "Product saved"), built on Base UI's Toast.
// <Toaster /> is mounted once in the root layout. Show toasts from anywhere with `toast` or `withToast`;
// they stay on screen when the page changes, e.g. after a save goes back to the list.

import { Toast } from "@base-ui/react/toast";
import { CheckCircleIcon, OctagonAlertIcon, XIcon } from "@/icons";
import { cn } from "@/utils";
import { Spinner } from "./spinner";

export const toastManager = Toast.createToastManager();

type ToastType = "loading" | "success" | "error";

export const toast = {
  success: (title: string, description?: string) => toastManager.add({ type: "success", title, description }),
  error: (title: string, description?: string) =>
    toastManager.add({ type: "error", title, description, priority: "high", timeout: 8000 }),
};

// A server action's reply: { error: "…" } when it failed
type ActionReply = { error?: string } | object;

class ActionError extends Error {}

// Shows `loading` while the action runs, then `success`, or the action's error message.
// Returns the action's reply unchanged, so the caller can still read the id or the error.
export function withToast<R extends ActionReply>(
  task: Promise<R>,
  messages: { loading: string; success: string; error: string },
): Promise<R> {
  const checked = task.then((reply) => {
    if ("error" in reply && reply.error) throw new ActionError(reply.error);
    return reply;
  });
  toastManager
    .promise(checked, {
      loading: { title: messages.loading, type: "loading" },
      success: { title: messages.success, type: "success" },
      error: (err: unknown) => ({
        title: messages.error,
        description: err instanceof ActionError ? err.message : "Can't reach the server. Please try again.",
        type: "error",
        priority: "high",
        timeout: 8000,
      }),
    })
    .catch(() => {}); // the error is shown in the toast; the caller handles it from `task`
  return task;
}

const ICONS: Record<ToastType, React.ReactNode> = {
  loading: <Spinner className="size-5 text-brand-500" />,
  success: <CheckCircleIcon className="size-5 text-green-500" />,
  error: <OctagonAlertIcon className="size-5 text-red-500" />,
};

export function Toaster() {
  return (
    <Toast.Provider toastManager={toastManager} limit={3}>
      <Toast.Portal>
        <Toast.Viewport className="fixed inset-x-4 bottom-4 z-999999 flex flex-col gap-3 outline-none sm:start-auto sm:end-6 sm:bottom-6 sm:w-sm">
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}

function ToastList() {
  const { toasts } = Toast.useToastManager();
  return toasts.map((t) => (
    <Toast.Root
      key={t.id}
      toast={t}
      swipeDirection={["down", "right"]}
      className={cn(
        "flex translate-x-(--toast-swipe-movement-x) translate-y-(--toast-swipe-movement-y) items-start gap-3 rounded-xl border bg-white p-4 shadow-theme-lg transition-[opacity,scale,translate] duration-200 select-none dark:bg-gray-900",
        "data-ending-style:scale-95 data-ending-style:opacity-0 data-limited:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0",
        t.type === "error"
          ? "border-red-200 dark:border-red-500/30"
          : t.type === "success"
            ? "border-green-200 dark:border-green-500/30"
            : "border-gray-200 dark:border-gray-800",
      )}
    >
      {t.type && <span className="mt-0.5 shrink-0">{ICONS[t.type as ToastType]}</span>}
      <Toast.Content className="min-w-0 flex-1">
        <Toast.Title className="text-sm font-medium text-gray-800 dark:text-white/90" />
        <Toast.Description className="mt-0.5 text-sm text-gray-500 dark:text-gray-400" />
      </Toast.Content>
      {t.type !== "loading" && (
        <Toast.Close
          aria-label="Close"
          className="-me-1 -mt-1 shrink-0 rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-white/5 dark:hover:text-gray-300"
        >
          <XIcon className="size-4" />
        </Toast.Close>
      )}
    </Toast.Root>
  ));
}
