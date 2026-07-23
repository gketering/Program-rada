export function AppSidebar() {
  return (
    <aside className="w-64 bg-slate-900 text-white h-screen p-6">
      <h2 className="text-2xl font-bold">Gatarić OS</h2>

      <nav className="mt-8 space-y-3">
        <a href="#" className="block rounded-lg px-3 py-2 hover:bg-slate-800">
          📊 Dashboard
        </a>

        <a href="#" className="block rounded-lg px-3 py-2 hover:bg-slate-800">
          📅 Događaji
        </a>

        <a href="#" className="block rounded-lg px-3 py-2 hover:bg-slate-800">
          👥 Klijenti
        </a>

        <a href="#" className="block rounded-lg px-3 py-2 hover:bg-slate-800">
          🍽 Meniji
        </a>

        <a href="#" className="block rounded-lg px-3 py-2 hover:bg-slate-800">
          📦 Nabavka
        </a>

        <a href="#" className="block rounded-lg px-3 py-2 hover:bg-slate-800">
          💰 Finansije
        </a>
      </nav>
    </aside>
  );
}