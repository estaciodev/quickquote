import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto px-4 py-16 text-center">
      <p className="font-mono text-xs font-bold uppercase tracking-widest text-brand mb-2">Error 404</p>
      <h1 className="text-2xl font-extrabold text-slate-900">Página no encontrada</h1>
      <p className="text-sm text-slate-600 mt-2">
        El enlace que buscas no existe o fue movido. Vuelve al cotizador para solicitar tu cotización.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center justify-center rounded-xl bg-brand hover:bg-brand-dark text-white font-semibold text-sm px-5 py-3 transition"
      >
        Ir al cotizador
      </Link>
    </div>
  );
}
