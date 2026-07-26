import { AlertTriangle, CircleDollarSign, UserRound } from "lucide-react";
import { InventoryHeader } from "./InventoryHeader";
import { IssueStatusBadge } from "./InventoryStatusBadge";
import { issueStatusLabels } from "./labels";
import { PrintAction } from "@/components/print/PrintSystem";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { InventoryIssue, IssueStatus } from "@/types/inventory";

const sections: IssueStatus[] = ["Damaged", "Missing", "Repair", "Replacement", "WrittenOff"];

export function InventoryIssues({
  issues,
  date,
}: {
  issues: InventoryIssue[];
  date: string;
}) {
  const printDocument = {
    title: "Lista oštećenja i manjka",
    date,
    subtitle: "Evidencija oštećenog, nestalog i neupotrebljivog inventara.",
    sections: sections.map((status) => ({
      title: issueStatusLabels[status],
      items: issues.filter((issue) => issue.status === status).map((issue) => ({
        id: issue.id,
        prefix: String(issue.quantity),
        label: issue.itemName,
        detail: `${issue.eventName ?? "Bez povezanog događaja"} · ${issue.responsiblePerson ?? "Odgovorna osoba nije navedena"} · ${issue.description}`,
      })),
    })).filter((section) => section.items.length),
    notesTitle: "Napomene i odluka",
    notesLines: 6,
  };

  const action = (
    <div className="flex gap-2">
      <Button disabled title="Funkcionalnost dolazi uskoro" className="h-11 rounded-xl bg-slate-950 px-5 text-white"><AlertTriangle className="size-4" />Prijavi problem</Button>
      <PrintAction document={printDocument} label="Odštampaj" className="h-11 rounded-xl bg-white" />
    </div>
  );

  return (
    <div className="space-y-7">
      <InventoryHeader
        title="Manjak i oštećenja"
        description="Jedinstveno mesto za praćenje problema, odgovornosti, procene štete i narednih koraka."
        action={action}
      />

      {sections.map((status) => {
        const records = issues.filter((issue) => issue.status === status);
        return (
          <section key={status}>
            <div className="mb-4 flex items-center gap-3"><h2 className="text-xl font-semibold text-slate-950">{issueStatusLabels[status]}</h2><span className="rounded-full bg-white px-2.5 py-1 text-xs text-slate-500 ring-1 ring-slate-200">{records.length}</span></div>
            {records.length ? <div className="grid gap-4 xl:grid-cols-2">{records.map((issue) => <IssueCard key={issue.id} issue={issue} />)}</div> : <div className="rounded-[20px] bg-white p-8 text-sm text-slate-500 ring-1 ring-slate-200">Nema evidentiranih stavki u ovoj kategoriji.</div>}
          </section>
        );
      })}
    </div>
  );
}

function IssueCard({ issue }: { issue: InventoryIssue }) {
  return (
    <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div><p className="text-xs text-slate-400">{issue.date}</p><h3 className="mt-2 text-lg font-semibold text-slate-950">{issue.itemName}</h3><p className="mt-1 text-sm text-slate-500">{issue.quantity} kom</p></div>
          <IssueStatusBadge status={issue.status} />
        </div>
        <p className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">{issue.description}</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <Info icon={AlertTriangle} label="Događaj" value={issue.eventName ?? "Nije povezan"} />
          <Info icon={UserRound} label="Odgovorna osoba" value={issue.responsiblePerson ?? "Nije navedena"} />
          <Info icon={CircleDollarSign} label="Procenjena šteta" value={issue.estimatedDamage} />
        </div>
      </CardContent>
    </Card>
  );
}
function Info({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return <div><p className="flex items-center gap-1.5 text-xs text-slate-400"><Icon className="size-3.5" />{label}</p><p className="mt-1.5 text-sm font-medium text-slate-700">{value}</p></div>;
}
