import { AppShell } from "@/components/layout/app-shell";

export default function Home() {
  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <h1 className="text-4xl font-bold text-slate-900">
            Dobrodošao u Gatarić OS 👋
          </h1>

          <p className="mt-2 text-slate-600">
            Profesionalni sistem za upravljanje catering poslovanjem.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl bg-white p-6 shadow">
            <p className="text-sm text-slate-500">Događaji</p>
            <h2 className="mt-2 text-3xl font-bold">12</h2>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow">
            <p className="text-sm text-slate-500">Avansi</p>
            <h2 className="mt-2 text-3xl font-bold">4</h2>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow">
            <p className="text-sm text-slate-500">Klijenti</p>
            <h2 className="mt-2 text-3xl font-bold">38</h2>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow">
            <p className="text-sm text-slate-500">Prihod</p>
            <h2 className="mt-2 text-3xl font-bold">24.500 KM</h2>
          </div>
        </div>
      </div>
    </AppShell>
  );
}