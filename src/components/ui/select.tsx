import { cn } from "@/lib/utils";

export function Select(props: React.ComponentProps<"select">) {
  const { className, ...rest } = props;

  return (
    <select
      className={cn(
        "flex h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-emerald-500",
        className,
      )}
      {...rest}
    />
  );
}
