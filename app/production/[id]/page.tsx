import { notFound } from "next/navigation";
import { ProductionTaskWorkspace } from "@/components/production/ProductionTaskWorkspace";
import { AppShell } from "@/components/layout/app-shell";
import { productionTasks } from "@/data/production";

export default async function ProductionTaskPage({
  params,
}: PageProps<"/production/[id]">) {
  const { id } = await params;
  const task = productionTasks.find((item) => item.id === id);
  if (!task) notFound();
  return <AppShell><ProductionTaskWorkspace task={task} /></AppShell>;
}
