"use client";

import type { SiteConfig } from "@/config/site.config";
import { buildWhatsAppMessage, type QuoteData } from "@/lib/quote";
import { WhatsAppIcon } from "@/components/Icons";

function renderFormattedLine(line: string, index: number) {
  if (line === "") return <div key={index} className="h-2" />;
  const parts = line.split(/(\*[^*]+\*)/g);
  return (
    <p key={index} className="leading-[1.45] whitespace-pre-wrap break-words">
      {parts.map((part, i) =>
        part.startsWith("*") && part.endsWith("*") ? (
          <strong key={i} className="font-semibold text-slate-900">
            {part.slice(1, -1)}
          </strong>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </p>
  );
}

export default function WhatsAppPreview({
  quote,
  config,
  compact = false,
}: {
  quote: QuoteData;
  config: SiteConfig;
  compact?: boolean;
}) {
  const message = buildWhatsAppMessage(quote, config);
  const lines = message.split("\n");

  return (
    <div className="rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm bg-white">
      <div className="bg-[#075E54] text-white px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="h-8 w-8 rounded-full bg-white/15 grid place-items-center shrink-0">
            <WhatsAppIcon className="h-4 w-4 text-emerald-200" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold truncate leading-tight">{config.businessName}</p>
            <p className="text-[11px] text-emerald-200/90 leading-tight">Vista previa del mensaje</p>
          </div>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider bg-white/15 px-2 py-0.5 rounded-full shrink-0">
          En vivo
        </span>
      </div>

      <div className={`whatsapp-chat-bg ${compact ? "p-3" : "p-3.5"}`}>
        <div className="ml-auto max-w-[96%] rounded-xl rounded-tr-sm bg-[#DCF8C6] border border-emerald-900/10 px-3 py-2.5 text-[12.5px] text-slate-800 shadow-[0_1px_1px_rgba(0,0,0,0.06)]">
          {lines.map((line, i) => renderFormattedLine(line, i))}
          <div className="mt-1.5 flex items-center justify-end gap-1 text-[10px] text-slate-500 font-mono">
            <span>ahora</span>
            <span className="text-sky-600 font-bold" aria-hidden="true">✓✓</span>
          </div>
        </div>
      </div>
    </div>
  );
}

