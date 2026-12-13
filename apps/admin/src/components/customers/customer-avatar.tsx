import { cn, getInitials } from "@/utils";

interface CustomerAvatarProps {
  name: string;
  avatarUrl?: string;
  className?: string;
}

// The customer's photo, or their initials on a tinted circle
export default function CustomerAvatar({ name, avatarUrl, className }: CustomerAvatarProps) {
  return (
    <div
      className={cn(
        "flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-50 text-sm font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400",
        className,
      )}
    >
      {avatarUrl ? (
        // Avatars can come from any host (Google, Facebook), so a plain <img>
        // eslint-disable-next-line @next/next/no-img-element
        <img src={avatarUrl} alt="" className="size-full object-cover" />
      ) : (
        getInitials(name.trim() || "?")
      )}
    </div>
  );
}
