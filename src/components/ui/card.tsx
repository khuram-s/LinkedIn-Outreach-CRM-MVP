import { cn } from "@/lib/utils";

export function Card(props: React.ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cn("rounded-2xl border border-zinc-200 bg-white shadow-sm", props.className)}
    />
  );
}

export function CardHeader(props: React.ComponentProps<"div">) {
  return <div {...props} className={cn("flex flex-col gap-1 p-6", props.className)} />;
}

export function CardTitle(props: React.ComponentProps<"h3">) {
  return <h3 {...props} className={cn("text-lg font-semibold text-zinc-950", props.className)} />;
}

export function CardDescription(props: React.ComponentProps<"p">) {
  return <p {...props} className={cn("text-sm text-zinc-500", props.className)} />;
}

export function CardContent(props: React.ComponentProps<"div">) {
  return <div {...props} className={cn("p-6 pt-0", props.className)} />;
}
