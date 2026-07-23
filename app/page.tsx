export default function Home() {
  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white shadow-xl rounded-2xl p-10 w-full max-w-2xl">
        <h1 className="text-4xl font-bold text-gray-900">
          Gatarić OS
        </h1>

        <p className="mt-3 text-gray-600">
          Sistem za upravljanje catering poslovanjem.
        </p>

        <div className="mt-8 grid grid-cols-2 gap-4">
          <div className="rounded-xl border p-6">
            <h2 className="font-semibold">📅 Događaji</h2>
            <p className="text-sm text-gray-500 mt-2">
              Upravljanje svim rezervacijama.
            </p>
          </div>

          <div className="rounded-xl border p-6">
            <h2 className="font-semibold">👨‍🍳 Meniji</h2>
            <p className="text-sm text-gray-500 mt-2">
              Organizacija svih menija.
            </p>
          </div>

          <div className="rounded-xl border p-6">
            <h2 className="font-semibold">📦 Nabavka</h2>
            <p className="text-sm text-gray-500 mt-2">
              Praćenje zaliha i nabavke.
            </p>
          </div>

          <div className="rounded-xl border p-6">
            <h2 className="font-semibold">💰 Finansije</h2>
            <p className="text-sm text-gray-500 mt-2">
              Troškovi, profit i izvještaji.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}