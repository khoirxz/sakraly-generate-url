import React, { useRef } from 'react';
import { Check, Copy, ExternalLink, RotateCcw, Send } from 'lucide-react';
import { DEFAULT_BASE_URL, MESSAGE_TEMPLATES } from '../data/presets';
import { useInvitationStore } from '../store/useInvitationStore';
import {
  buildGuestUrl,
  buildInvitationMessage,
  buildWhatsappShareUrl,
  isValidHttpUrl,
} from '../types/invitation';
import { MobileTab } from './MobileBottomNav';

interface UrlAndTemplateSectionProps {
  mobileTab: MobileTab;
  onCopyUrl: (url: string, guestName: string) => void;
  onCopyMessage: (message: string, guestId?: string, guestName?: string) => void;
  onWhatsappShare: (message: string, guestId?: string, guestName?: string) => void;
  copiedKey: string | null;
}

export const UrlAndTemplateSection: React.FC<UrlAndTemplateSectionProps> = ({
  mobileTab,
  onCopyUrl,
  onCopyMessage,
  onWhatsappShare,
  copiedKey,
}) => {
  const baseUrl = useInvitationStore((s) => s.baseUrl);
  const messageTemplate = useInvitationStore((s) => s.messageTemplate);
  const guests = useInvitationStore((s) => s.guests);
  const selectedPreviewGuestId = useInvitationStore((s) => s.selectedPreviewGuestId);
  const setBaseUrl = useInvitationStore((s) => s.setBaseUrl);
  const setMessageTemplate = useInvitationStore((s) => s.setMessageTemplate);
  const setSelectedPreviewGuestId = useInvitationStore((s) => s.setSelectedPreviewGuestId);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const activePreviewGuest =
    guests.find((g) => g.id === selectedPreviewGuestId) ?? guests[0] ?? null;

  const previewName = activePreviewGuest?.name ?? 'Budi Santoso';
  const previewUrl = buildGuestUrl(baseUrl, previewName);
  const previewMessage = buildInvitationMessage(messageTemplate, previewName, previewUrl);
  const previewWaUrl = buildWhatsappShareUrl(previewMessage, activePreviewGuest?.phone);

  const isUrlValid = baseUrl.trim().length === 0 || isValidHttpUrl(baseUrl);

  const insertToken = (token: '{nama}' | '{link}') => {
    const textarea = textareaRef.current;
    if (!textarea) {
      setMessageTemplate(`${messageTemplate}${messageTemplate.endsWith(' ') ? '' : ' '}${token}`);
      return;
    }

    const start = textarea.selectionStart ?? messageTemplate.length;
    const end = textarea.selectionEnd ?? messageTemplate.length;
    const updated =
      messageTemplate.slice(0, start) + token + messageTemplate.slice(end);
    setMessageTemplate(updated);

    requestAnimationFrame(() => {
      textarea.focus();
      const nextPos = start + token.length;
      textarea.setSelectionRange(nextPos, nextPos);
    });
  };

  const showSectionOnMobile = mobileTab === 'setup' || mobileTab === 'preview';

  return (
    <section
      id="url-undangan"
      className={`${
        showSectionOnMobile ? 'grid' : 'hidden md:grid'
      } grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch`}
    >
      <div
        className={`${
          mobileTab === 'setup' ? 'flex' : 'hidden md:flex'
        } rounded-xl border border-zinc-200 bg-white p-4 sm:p-6 lg:col-span-7 flex-col justify-between`}
      >
        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-zinc-900">
                Pengaturan URL & Pesan Otomatis
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Masukkan tautan dasar undangan Anda. Parameter{' '}
                <code className="font-mono text-xs text-zinc-700">?to=</code> akan
                ditambahkan otomatis untuk setiap tamu.
              </p>
            </div>
            {baseUrl !== DEFAULT_BASE_URL && (
              <button
                type="button"
                onClick={() => setBaseUrl(DEFAULT_BASE_URL)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title="Kembalikan ke URL contoh"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset URL</span>
              </button>
            )}
          </div>

          <div className="mt-4">
            <label
              htmlFor="base-url-input"
              className="block text-xs font-medium text-zinc-700"
            >
              URL Undangan Digital
            </label>
            <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
              <input
                id="base-url-input"
                type="url"
                inputMode="url"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="https://contohundangan.com/"
                className="min-h-[44px] w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 font-mono text-base sm:text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15 transition-colors"
              />
            </div>
            {!isUrlValid ? (
              <p className="mt-1.5 text-xs text-amber-700">
                Format URL terlihat belum lengkap. Pastikan menggunakan domain yang valid, misalnya{' '}
                <span className="font-mono">https://contohundangan.com/</span>.
              </p>
            ) : (
              <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-zinc-50 px-3 py-2 text-xs text-zinc-600">
                <span className="font-medium text-zinc-700 shrink-0">Hasil tautan:</span>
                <code className="font-mono text-emerald-800 break-all">{previewUrl}</code>
              </div>
            )}
          </div>

          <div id="template-pesan" className="mt-6 border-t border-zinc-100 pt-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label
                htmlFor="message-template-input"
                className="text-sm font-semibold text-zinc-900"
              >
                Template Pesan WhatsApp
              </label>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-100 p-1 sm:flex sm:flex-wrap sm:items-center">
                {MESSAGE_TEMPLATES.map((preset) => {
                  const isActive = messageTemplate.trim() === preset.content.trim();
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setMessageTemplate(preset.content)}
                      className={`min-h-[38px] sm:min-h-0 rounded-md px-2 sm:px-2.5 py-1.5 sm:py-1 text-[11px] sm:text-xs font-medium transition-colors truncate sm:whitespace-nowrap sm:shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-white text-zinc-900 shadow-sm'
                          : 'text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-zinc-500">
                Gunakan variabel dinamis untuk nama tamu & tautan otomatis:
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => insertToken('{nama}')}
                  className="min-h-[40px] sm:min-h-0 rounded-md border border-zinc-200 bg-zinc-50 px-3 sm:px-2.5 py-1.5 sm:py-1 font-mono text-xs text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  + {'{nama}'}
                </button>
                <button
                  type="button"
                  onClick={() => insertToken('{link}')}
                  className="min-h-[40px] sm:min-h-0 rounded-md border border-zinc-200 bg-zinc-50 px-3 sm:px-2.5 py-1.5 sm:py-1 font-mono text-xs text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  + {'{link}'}
                </button>
              </div>
            </div>

            <textarea
              ref={textareaRef}
              id="message-template-input"
              rows={7}
              value={messageTemplate}
              onChange={(e) => setMessageTemplate(e.target.value)}
              placeholder="Tulis pesan undangan Anda di sini. Gunakan {nama} untuk nama tamu dan {link} untuk URL undangan."
              className="mt-2.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-base sm:text-sm leading-relaxed text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15 transition-colors"
            />
          </div>
        </div>
      </div>

      <aside
        id="pratinjau-pesan"
        className={`${
          mobileTab === 'preview' ? 'flex' : 'hidden md:flex'
        } rounded-xl border border-zinc-200 bg-white p-4 sm:p-6 lg:col-span-5 flex-col justify-between`}
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-zinc-900">
                Pratinjau Pesan & URL
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                Simulasi pesan yang akan disalin & dikirim ke tamu
              </p>
            </div>
            {guests.length > 0 && (
              <select
                aria-label="Pilih tamu untuk pratinjau"
                value={activePreviewGuest?.id ?? ''}
                onChange={(e) => setSelectedPreviewGuestId(e.target.value)}
                className="min-h-[44px] sm:min-h-0 w-full sm:w-auto sm:max-w-[175px] truncate rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 sm:px-2.5 sm:py-1.5 text-base sm:text-xs font-medium text-zinc-800 focus:border-emerald-700 focus:outline-none cursor-pointer"
              >
                {guests.map((guest) => (
                  <option key={guest.id} value={guest.id}>
                    {guest.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="mt-4 border-t border-zinc-100 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
              <span>Tautan khusus untuk {previewName}</span>
              <div className="flex items-center gap-3">
                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1 text-zinc-600 hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Buka</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onCopyUrl(previewUrl, previewName)}
                  className="inline-flex min-h-[36px] items-center gap-1 font-medium text-emerald-700 hover:text-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedKey === `preview-url` ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Salin URL</span>
                    </>
                  )}
                </button>
              </div>
            </div>
            <div className="mt-1.5 rounded-lg bg-zinc-50 px-3 py-2.5 font-mono text-xs text-zinc-800 break-all">
              {previewUrl}
            </div>
          </div>

          <div className="mt-4">
            <p className="text-xs text-zinc-500">Isi pesan WhatsApp otomatis</p>
            <div className="mt-1.5 max-h-64 overflow-y-auto whitespace-pre-wrap rounded-lg bg-zinc-50 p-3.5 text-sm leading-relaxed text-zinc-800">
              {previewMessage}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5 border-t border-zinc-100 pt-4 sm:flex-row">
          <button
            type="button"
            onClick={() =>
              onCopyMessage(previewMessage, activePreviewGuest?.id, previewName)
            }
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedKey === `preview-msg` ? (
              <>
                <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>Pesan Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Salin Pesan + URL</span>
              </>
            )}
          </button>

          <a
            href={previewWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              onWhatsappShare(previewMessage, activePreviewGuest?.id, previewName)
            }
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Bagikan ke WhatsApp</span>
          </a>
        </div>
      </aside>
    </section>
  );
};
