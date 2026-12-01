/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BulkGuestModal, EditGuestModal } from './components/BulkGuestModal';
import { GuestListSection } from './components/GuestListSection';
import { MobileBottomNav, MobileTab } from './components/MobileBottomNav';
import { Toast, ToastMessage } from './components/Toast';
import { TopBar } from './components/TopBar';
import { UrlAndTemplateSection } from './components/UrlAndTemplateSection';
import { useInvitationStore } from './store/useInvitationStore';
import { Guest, normalizeBaseUrl } from './types/invitation';
import { copyTextToClipboard } from './utils/clipboard';

export default function App() {
  const baseUrl = useInvitationStore((s) => s.baseUrl);
  const guests = useInvitationStore((s) => s.guests);
  const addBulkGuests = useInvitationStore((s) => s.addBulkGuests);
  const updateGuest = useInvitationStore((s) => s.updateGuest);
  const markGuestShared = useInvitationStore((s) => s.markGuestShared);
  const setSelectedPreviewGuestId = useInvitationStore((s) => s.setSelectedPreviewGuestId);

  const [mobileTab, setMobileTab] = useState<MobileTab>('guests');
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const copiedTimerRef = useRef<number | null>(null);

  const showToast = useCallback((title: string, description?: string, variant: 'success' | 'info' = 'success') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), title, description, variant });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  const markCopiedKey = useCallback((key: string) => {
    if (copiedTimerRef.current) {
      window.clearTimeout(copiedTimerRef.current);
    }
    setCopiedKey(key);
    copiedTimerRef.current = window.setTimeout(() => {
      setCopiedKey(null);
    }, 1800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current);
    };
  }, []);

  const handleChangeMobileTab = useCallback((tab: MobileTab) => {
    setMobileTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectMobilePreview = useCallback(
    (guestId: string) => {
      setSelectedPreviewGuestId(guestId);
      setMobileTab('preview');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [setSelectedPreviewGuestId],
  );

  const handleCopyUrl = useCallback(
    async (url: string, guestName: string, key = 'preview-url') => {
      const ok = await copyTextToClipboard(url);
      if (ok) {
        markCopiedKey(key);
        showToast(`URL untuk ${guestName} disalin`, url);
      } else {
        showToast('Gagal menyalin URL otomatis', 'Silakan salin tautan secara manual.', 'info');
      }
    },
    [markCopiedKey, showToast],
  );

  const handleCopyMessage = useCallback(
    async (message: string, guestId?: string, guestName?: string, key = 'preview-msg') => {
      const ok = await copyTextToClipboard(message);
      if (guestId) {
        markGuestShared(guestId);
      }
      if (ok) {
        markCopiedKey(key);
        showToast(
          `Pesan & URL ${guestName ? `untuk ${guestName} ` : ''}disalin`,
          'Siap ditempel ke WhatsApp atau aplikasi chat lainnya.',
        );
      } else {
        showToast('Gagal menyalin pesan otomatis', 'Silakan salin pesan dari kolom pratinjau.', 'info');
      }
    },
    [markCopiedKey, markGuestShared, showToast],
  );

  const handleWhatsappShare = useCallback(
    async (message: string, guestId?: string, guestName?: string) => {
      await copyTextToClipboard(message);
      if (guestId) {
        markGuestShared(guestId);
      }
      showToast(
        `Membuka WhatsApp ${guestName ? `untuk ${guestName}` : ''}`,
        'Pesan undangan dan tautan juga sudah disalin ke papan klip.',
      );
    },
    [markGuestShared, showToast],
  );

  const summary = useMemo(() => {
    const shared = guests.filter((g) => g.status === 'shared').length;
    return {
      total: guests.length,
      shared,
      pending: guests.length - shared,
    };
  }, [guests]);

  const activeUrlLabel = normalizeBaseUrl(baseUrl);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-900 flex flex-col overflow-x-hidden">
      <TopBar onOpenBulkModal={() => setIsBulkModalOpen(true)} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-24 sm:px-6 sm:py-10 space-y-6 sm:space-y-8">
        <div className="max-w-3xl">
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-zinc-900 sm:text-4xl text-balance">
            Buku Undangan Digital
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 sm:mt-2.5 sm:text-base">
            Masukkan tautan undangan Anda, kelola daftar tamu, dan bagikan pesan personalisasi berisi URL khusus langsung ke WhatsApp.
          </p>
          <div className="mt-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-500 tabular-nums">
            <span className="font-medium text-zinc-800">{summary.total} Tamu Terdaftar</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-700 font-medium">{summary.shared} Sudah Dibagikan</span>
            <span aria-hidden="true">·</span>
            <span>{summary.pending} Belum Dibagikan</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="hidden sm:inline">Tersimpan otomatis di browser</span>
          </div>

          {mobileTab === 'guests' && (
            <div className="mt-3.5 flex items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs md:hidden">
              <div className="min-w-0 truncate text-zinc-600">
                <span className="text-zinc-500">URL: </span>
                <span className="font-mono text-zinc-800">{activeUrlLabel}</span>
              </div>
              <button
                type="button"
                onClick={() => handleChangeMobileTab('setup')}
                className="shrink-0 font-medium text-emerald-700 hover:underline px-1.5 py-1"
              >
                Ubah
              </button>
            </div>
          )}
        </div>

        <UrlAndTemplateSection
          mobileTab={mobileTab}
          onCopyUrl={(url, name) => handleCopyUrl(url, name, 'preview-url')}
          onCopyMessage={(msg, id, name) => handleCopyMessage(msg, id, name, 'preview-msg')}
          onWhatsappShare={handleWhatsappShare}
          copiedKey={copiedKey}
        />

        <GuestListSection
          mobileTab={mobileTab}
          onSelectMobilePreview={handleSelectMobilePreview}
          onCopyUrl={handleCopyUrl}
          onCopyMessage={handleCopyMessage}
          onWhatsappShare={handleWhatsappShare}
          onEditGuest={(guest) => setEditingGuest(guest)}
          onOpenBulkModal={() => setIsBulkModalOpen(true)}
          onNotify={showToast}
          copiedKey={copiedKey}
        />
      </main>

      <footer className="hidden md:block border-t border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-5 text-xs text-zinc-500 sm:flex-row sm:items-center sm:px-6">
          <span>Buku Undangan Digital — Pengelola tautan tamu & distribusi WhatsApp</span>
          <span>Data tersimpan secara lokal di perangkat Anda</span>
        </div>
      </footer>

      <MobileBottomNav
        activeTab={mobileTab}
        onChangeTab={handleChangeMobileTab}
        guestCount={summary.total}
      />

      <BulkGuestModal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        onAddBulk={(items) => {
          const added = addBulkGuests(items);
          if (added > 0) {
            showToast(`${added} tamu ditambahkan`, 'Tautan undangan otomatis telah dibuat.');
            setMobileTab('guests');
          }
        }}
      />

      <EditGuestModal
        guest={editingGuest}
        onClose={() => setEditingGuest(null)}
        onSave={(id, updates) => {
          updateGuest(id, updates);
          showToast('Data tamu diperbarui', updates.name);
        }}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
