export default function InvitationLoadError({ tenant, error, code }: { tenant: string | null; error: string; code: string | null }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-5 py-10 text-slate-100">
      <section className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 text-center sm:p-10">
        <p className="text-xs uppercase tracking-widest text-amber-300">Undangan pernikahan</p>
        <h1 className="mt-3 text-2xl font-semibold">{code === "tenant-not-found" || code === "tenant-missing" ? "Undangan belum ditemukan" : "Undangan belum dapat dimuat"}</h1>
        {tenant && <p className="mt-3 break-all text-sm text-amber-200">Nama undangan yang dicari: <strong>{tenant}</strong></p>}
        <p className="mt-4 text-sm leading-relaxed text-slate-300">{error}</p>
        <a href="/" className="mt-6 inline-block rounded-lg bg-amber-200 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-amber-100">Coba lagi</a>
      </section>
    </main>
  );
}
