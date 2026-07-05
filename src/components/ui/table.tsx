import { cn } from "@/lib/utils";

export function Table(props: React.ComponentProps<"table">) {
  return <table {...props} className={cn("w-full text-left text-sm text-zinc-800", props.className)} />;
}

export function TableHead(props: React.ComponentProps<"thead">) {
  return <thead {...props} className={cn("bg-zinc-50 text-zinc-500", props.className)} />;
}

export function TableBody(props: React.ComponentProps<"tbody">) {
  return <tbody {...props} className={cn("divide-y divide-zinc-100", props.className)} />;
}

export function TableRow(props: React.ComponentProps<"tr">) {
  return <tr {...props} className={cn("transition hover:bg-zinc-50", props.className)} />;
}

export function TableHeader(props: React.ComponentProps<"th">) {
  return <th {...props} className={cn("px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em]", props.className)} />;
}

export function TableCell(props: React.ComponentProps<"td">) {
  return <td {...props} className={cn("px-4 py-3 align-top", props.className)} />;
}
