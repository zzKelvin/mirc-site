"use client";

import { useEffect, useState } from "react";
import { X, MessageCircle, ExternalLink } from "lucide-react";
import { applyMessageTemplate, formatWhatsAppLink } from "@/lib/whatsapp";

interface Template {
  id: string;
  name: string;
  category: string;
  message: string;
}

interface WhatsAppModalProps {
  open: boolean;
  onClose: () => void;
  memberName: string;
  phone: string;
  defaultCategory?: string;
}

export function WhatsAppModal({
  open,
  onClose,
  memberName,
  phone,
  defaultCategory,
}: WhatsAppModalProps) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [messageText, setMessageText] = useState("");

  useEffect(() => {
    if (!open) return;
    async function load() {
      const res = await fetch("/api/templates");
      if (res.ok) {
        const data = await res.json();
        const list: Template[] = data.templates || [];
        setTemplates(list);
        const preferred =
          list.find((t) => t.category === defaultCategory) || list[0];
        if (preferred) {
          setSelectedId(preferred.id);
          setMessageText(applyMessageTemplate(preferred.message, memberName));
        } else {
          setMessageText(`Olá, ${memberName}! A paz do Senhor!`);
        }
      }
    }
    load();
  }, [open, memberName, defaultCategory]);

  if (!open) return null;

  function handleSelectTemplate(id: string) {
    setSelectedId(id);
    const tpl = templates.find((t) => t.id === id);
    if (tpl) {
      setMessageText(applyMessageTemplate(tpl.message, memberName));
    }
  }

  const waUrl = formatWhatsAppLink(phone, messageText);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-[#1F8A4C]">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Enviar mensagem pelo WhatsApp
              </h3>
              <p className="text-xs text-slate-500">
                Para: <strong>{memberName}</strong> ({phone})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Modelo de mensagem
            </label>
            <select
              value={selectedId}
              onChange={(e) => handleSelectTemplate(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1F8A4C] focus:outline-none"
            >
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Texto da mensagem (editável)
            </label>
            <textarea
              rows={6}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm leading-relaxed focus:border-[#1F8A4C] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancelar
          </button>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1F8A4C] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#186e3c]"
          >
            <ExternalLink className="h-4 w-4" />
            Abrir WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
