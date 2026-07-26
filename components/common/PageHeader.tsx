import Link from "next/link";
import { ReactNode } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PageHeaderProps = {
  title: string;
  description?: string;
  actionLabel?: string;
  actionIcon?: ReactNode;
  actionHref?: string;
  onAction?: () => void;
};

export function PageHeader({ title, description, actionLabel, actionIcon, actionHref, onAction }: PageHeaderProps) {
  const action = actionLabel ? (
    actionHref ? (
      <Link href={actionHref} className={cn(buttonVariants(), "gap-1.5")}>{actionIcon}{actionLabel}</Link>
    ) : (
      <Button onClick={onAction}>{actionIcon}{actionLabel}</Button>
    )
  ) : null;

  return <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><h1 className="text-3xl font-bold tracking-tight">{title}</h1>{description && <p className="mt-1 text-muted-foreground">{description}</p>}</div>{action}</div>;
}
