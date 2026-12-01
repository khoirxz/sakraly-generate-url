import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  MessageSquareText,
  Pencil,
  Plus,
  Search,
  Send,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { useInvitationStore } from '../store/useInvitationStore';
import {
  buildGuestUrl,
  buildInvitationMessage,
  buildWhatsappShareUrl,
  Guest,
} from '../types/invitation';
import { MobileTab } from './MobileBottomNav';

type FilterTab = 'all' | 'pending' | 'shared';

interface GuestListSectionProps {
  mobileTab: MobileTab;
  onSelectMobilePreview: (guestId: string) => void;
  onCopyUrl: (url: string, guestName: string, key: string) => void;
  onCopyMessage: (message: string, guestId: string, guestName: string, key: string) => void;
  onWhatsappShare: (message: string, guestId: string, guestName: string) => void;
  onEditGuest: (guest: Guest) => void;
  onOpenBulkModal: () => void;
  onNotify: (title: string, description?: string) => void;
  copiedKey: string | null;
}

export const GuestListSection: React.FC<GuestListSectionProps> = ({
  mobileTab,
  onSelectMobilePreview,
  onCopyUrl,
  onCopyMessage,
  onWhatsappShare,
  onEditGuest,
  onOpenBulkModal,
  onNotify,
  copiedKey,
}) => {
  const baseUrl = useInvitationStore((s) => s.baseUrl);
  const messageTemplate = useInvitationStore((s) => s.messageTemplate);
  const guests = useInvitationStore((s) => s.guests);
  const selectedPreviewGuestId = useInvitationStore((s) => s.selectedPreviewGuestId);
  const addGuest = useInvitationStore((s) => s.addGuest);
  const removeGuest = useInvitationStore((s) => s.removeGuest);
  const toggleGuestStatus = useInvitationStore((s) => s.toggleGuestStatus);
  const clearAllGuests = useInvitationStore((s) => s.clearAllGuests);
  const restoreSampleGuests = useInvitationStore((s) => s.restoreSampleGuests);
  const setSelectedPreviewGuestId = useInvitationStore((s) => s.setSelectedPreviewGuestId);

  const [nameInput, setNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const counts = useMemo(() => {
    const shared = guests.filter((g) => g.status === 'shared').length;
    return {
      all: guests.length,
      pending: guests.length - shared,
      shared,
    };
  }, [guests]);

  const filteredGuests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return guests.filter((guest) => {
      if (filterTab !== 'all' && guest.status !== filterTab) return false;
      if (!q) return true;
      return (
        guest.name.toLowerCase().includes(q) ||
        (guest.category?.toLowerCase().includes(q) ?? false) ||
        (guest.phone?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [guests, filterTab, searchQuery]);

  const handleAddGuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    const created = addGuest({
      name: nameInput,
      phone: phoneInput,
      category: categoryInput,
    });
    setNameInput('');
    setPhoneInput('');
    setCategoryInput('');
    onNotify('Tamu ditambahkan', `${created.name} siap dibagikan tautannya.`);
  };

  const handleExportCsv = () => {
    if (guests.length === 0) return;
    const headers = ['Nama Tamu', 'Nomor WhatsApp', 'Kategori', 'Status', 'URL Undangan'];
    const rows = guests.map((g) => {
      const url = buildGuestUrl(baseUrl, g.name);
      const statusLabel = g.status === 'shared' ? 'Sudah Dibagikan' : 'Belum Dibagikan';
      return [g.name, g.phone ?? '', g.category ?? '', statusLabel, url]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(',');
    });
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'daftar-tamu-undangan.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify('Daftar tamu diekspor', `${guests.length} tamu berhasil diunduh sebagai CSV.`);
  };

  const liveInputPreviewUrl = nameInput.trim()
    ? buildGuestUrl(baseUrl, nameInput)
    : null;

  return (
    <section
      id="daftar-tamu"
      className={`${
        mobileTab === 'guests' ? 'block' : 'hidden md:block'
      } rounded-xl border border-zinc-200 bg-white`}
    >
      <div className="border-b border-zinc-200 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-zinc-900">
              Tambah Tamu Undangan
            </h2>
            <p className="mt-0.5 text-sm text-zinc-500">
              Tambahkan tamu satu per satu atau impor banyak sekaligus.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenBulkModal}
            className="min-h-[40px] sm:min-h-0 text-xs font-medium text-emerald-700 hover:text-emerald-800 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Impor banyak tamu sekaligus
          </button>
        </div>

        <form
          onSubmit={handleAddGuest}
          className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end"
        >
          <div className="sm:col-span-5">
            <label htmlFor="guest-name-input" className="block text-xs font-medium text-zinc-700">
              Nama Tamu
            </label>
            <input
              id="guest-name-input"
              type="text"
              required
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Contoh: Bapak Ahmad & Ibu Rina"
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-base sm:text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15 transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:col-span-5 sm:grid-cols-5">
            <div className="sm:col-span-3">
              <label htmlFor="guest-phone-input" className="block text-xs font-medium text-zinc-700">
                No. WA (Opsional)
              </label>
              <input
                id="guest-phone-input"
                type="tel"
                inputMode="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="081234567890"
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-base sm:text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15 transition-colors"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="guest-category-input" className="block text-xs font-medium text-zinc-700">
                Kategori
              </label>
              <input
                id="guest-category-input"
                type="text"
                value={categoryInput}
                onChange={(e) => setCategoryInput(e.target.value)}
                placeholder="Keluarga"
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-base sm:text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15 transition-colors"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={!nameInput.trim()}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Tambah Tamu</span>
            </button>
          </div>
        </form>

        {liveInputPreviewUrl && (
          <p className="mt-2.5 text-xs text-zinc-500 break-all">
            Tautan otomatis:{' '}
            <code className="font-mono text-emerald-800">{liveInputPreviewUrl}</code>
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 border-b border-zinc-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, kategori, nomor..."
              aria-label="Cari tamu undangan"
              className="min-h-[44px] sm:min-h-0 w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-base sm:text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/15 transition-colors"
            />
          </div>

          <div
            role="tablist"
            aria-label="Filter status undangan"
            className="grid w-full grid-cols-3 gap-1 rounded-lg bg-zinc-100 p-1 sm:inline-flex sm:w-auto sm:items-center"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filterTab === 'all'}
              onClick={() => setFilterTab('all')}
              className={`min-h-[40px] sm:min-h-0 rounded-md px-2.5 sm:px-3 py-1.5 text-xs font-medium tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filterTab === 'all'
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Semua ({counts.all})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filterTab === 'pending'}
              onClick={() => setFilterTab('pending')}
              className={`min-h-[40px] sm:min-h-0 rounded-md px-2.5 sm:px-3 py-1.5 text-xs font-medium tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filterTab === 'pending'
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Belum ({counts.pending})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filterTab === 'shared'}
              onClick={() => setFilterTab('shared')}
              className={`min-h-[40px] sm:min-h-0 rounded-md px-2.5 sm:px-3 py-1.5 text-xs font-medium tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filterTab === 'shared'
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Terkirim ({counts.shared})
            </button>
          </div>
        </div>

        {guests.length > 0 && (
          <div className="flex items-center justify-between sm:justify-end gap-3">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex min-h-[40px] sm:min-h-0 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ekspor CSV</span>
            </button>

            {confirmClearAll ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    clearAllGuests();
                    setConfirmClearAll(false);
                    onNotify('Daftar tamu dikosongkan');
                  }}
                  className="min-h-[40px] sm:min-h-0 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Yakin Hapus Semua?
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="min-h-[40px] sm:min-h-0 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Batal
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="min-h-[40px] sm:min-h-0 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-500 hover:bg-zinc-100 hover:text-red-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Kosongkan
              </button>
            )}
          </div>
        )}
      </div>

      {guests.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-zinc-100 text-zinc-500">
            <UserPlus className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-zinc-900">
            Buku tamu masih kosong
          </h3>
          <p className="mt-1 max-w-sm text-sm text-zinc-500">
            Tambahkan nama tamu undangan di formulir di atas untuk membuat tautan undangan personalisasi dan pesan WhatsApp otomatis.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onOpenBulkModal}
              className="min-h-[44px] rounded-lg bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800 transition-colors cursor-pointer"
            >
              Tambah Tamu Massal
            </button>
            <button
              type="button"
              onClick={restoreSampleGuests}
              className="min-h-[44px] rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition-colors cursor-pointer"
            >
              Muat Contoh Tamu
            </button>
          </div>
        </div>
      ) : filteredGuests.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <p className="text-sm font-medium text-zinc-900">
            Tidak ada tamu yang cocok dengan pencarian atau filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setFilterTab('all');
            }}
            className="mt-3 min-h-[44px] px-3 text-xs font-medium text-emerald-700 hover:underline cursor-pointer"
          >
            Tampilkan semua tamu
          </button>
        </div>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50/70 text-xs font-medium text-zinc-500">
                  <th className="py-3 pl-6 pr-3 w-10 tabular-nums">#</th>
                  <th className="py-3 px-3">Nama Tamu</th>
                  <th className="py-3 px-3">Tautan Undangan</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 pl-3 pr-6 text-right">Bagikan & Kelola</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-sm">
                {filteredGuests.map((guest, index) => {
                  const guestUrl = buildGuestUrl(baseUrl, guest.name);
                  const guestMessage = buildInvitationMessage(
                    messageTemplate,
                    guest.name,
                    guestUrl,
                  );
                  const waUrl = buildWhatsappShareUrl(guestMessage, guest.phone);
                  const isSelected = guest.id === selectedPreviewGuestId;
                  const urlCopied = copiedKey === `url-${guest.id}`;
                  const msgCopied = copiedKey === `msg-${guest.id}`;

                  return (
                    <tr
                      key={guest.id}
                      className={`group transition-colors ${
                        isSelected ? 'bg-emerald-50/35' : 'hover:bg-zinc-50/80'
                      }`}
                    >
                      <td className="py-3.5 pl-6 pr-3 text-xs text-zinc-400 tabular-nums align-middle">
                        {index + 1}
                      </td>

                      <td className="py-3.5 px-3 align-middle">
                        <button
                          type="button"
                          onClick={() => setSelectedPreviewGuestId(guest.id)}
                          className="text-left focus-visible:outline-none focus-visible:underline cursor-pointer"
                          title="Klik untuk melihat pratinjau pesan tamu ini"
                        >
                          <div className="font-medium text-zinc-900 group-hover:text-emerald-900">
                            {guest.name}
                          </div>
                          {(guest.category || guest.phone) && (
                            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-500 tabular-nums">
                              {guest.category && <span>{guest.category}</span>}
                              {guest.category && guest.phone && (
                                <span aria-hidden="true">·</span>
                              )}
                              {guest.phone && <span>{guest.phone}</span>}
                            </div>
                          )}
                        </button>
                      </td>

                      <td className="py-3.5 px-3 align-middle max-w-[270px]">
                        <div className="flex items-center gap-2">
                          <code className="truncate font-mono text-xs text-zinc-600">
                            {guestUrl}
                          </code>
                          <a
                            href={guestUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Buka undangan untuk ${guest.name}`}
                            className="shrink-0 rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition-colors"
                          >
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => toggleGuestStatus(guest.id)}
                          title="Klik untuk ubah status pengiriman"
                          className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            guest.status === 'shared'
                              ? 'text-emerald-700 hover:text-emerald-800'
                              : 'text-zinc-500 hover:text-zinc-800'
                          }`}
                        >
                          {guest.status === 'shared' ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>Sudah Dibagikan</span>
                            </>
                          ) : (
                            <>
                              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>Belum Dibagikan</span>
                            </>
                          )}
                        </button>
                      </td>

                      <td className="py-3.5 pl-3 pr-6 align-middle">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              onCopyUrl(guestUrl, guest.name, `url-${guest.id}`)
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {urlCopied ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                                <span className="text-emerald-700">URL Tersalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Salin URL</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              onCopyMessage(
                                guestMessage,
                                guest.id,
                                guest.name,
                                `msg-${guest.id}`,
                              )
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {msgCopied ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                                <span className="text-emerald-700">Pesan Tersalin</span>
                              </>
                            ) : (
                              <>
                                <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Salin Pesan</span>
                              </>
                            )}
                          </button>

                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() =>
                              onWhatsappShare(guestMessage, guest.id, guest.name)
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
                          >
                            <Send className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Bagikan WA</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => onEditGuest(guest)}
                            aria-label={`Ubah ${guest.name}`}
                            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition-colors cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            onClick={() => removeGuest(guest.id)}
                            aria-label={`Hapus ${guest.name}`}
                            className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-zinc-200 md:hidden">
            {filteredGuests.map((guest) => {
              const guestUrl = buildGuestUrl(baseUrl, guest.name);
              const guestMessage = buildInvitationMessage(
                messageTemplate,
                guest.name,
                guestUrl,
              );
              const waUrl = buildWhatsappShareUrl(guestMessage, guest.phone);
              const urlCopied = copiedKey === `url-${guest.id}`;
              const msgCopied = copiedKey === `msg-${guest.id}`;

              return (
                <div key={guest.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onSelectMobilePreview(guest.id)}
                        className="text-left text-base font-semibold text-zinc-900 hover:text-emerald-800 break-words"
                      >
                        {guest.name}
                      </button>

                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500">
                        {guest.category && <span>{guest.category}</span>}
                        {guest.category && guest.phone && (
                          <span aria-hidden="true">·</span>
                        )}
                        {guest.phone && <span className="tabular-nums">{guest.phone}</span>}
                      </div>

                      <div className="mt-1.5 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => toggleGuestStatus(guest.id)}
                          className={`inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium ${
                            guest.status === 'shared'
                              ? 'text-emerald-700'
                              : 'text-zinc-500'
                          }`}
                        >
                          {guest.status === 'shared' ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Sudah Dibagikan</span>
                            </>
                          ) : (
                            <>
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Belum Dibagikan</span>
                            </>
                          )}
                        </button>

                        <span aria-hidden="true" className="text-zinc-300">·</span>

                        <button
                          type="button"
                          onClick={() => onSelectMobilePreview(guest.id)}
                          className="inline-flex min-h-[36px] items-center gap-1 text-xs font-medium text-zinc-600 hover:text-emerald-700"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Pratinjau</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditGuest(guest)}
                        aria-label={`Ubah ${guest.name}`}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeGuest(guest.id)}
                        aria-label={`Hapus ${guest.name}`}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-zinc-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-lg bg-zinc-50 pl-3 pr-1 py-1">
                    <code className="truncate font-mono text-xs text-zinc-700">
                      {guestUrl}
                    </code>
                    <a
                      href={guestUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Buka undangan ${guest.name}`}
                      className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-200/60 hover:text-zinc-900"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>

                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onCopyUrl(guestUrl, guest.name, `url-${guest.id}`)
                        }
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 active:bg-zinc-50"
                      >
                        {urlCopied ? (
                          <>
                            <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                            <span className="text-emerald-700">URL Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" aria-hidden="true" />
                            <span>Salin URL</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onCopyMessage(
                            guestMessage,
                            guest.id,
                            guest.name,
                            `msg-${guest.id}`,
                          )
                        }
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 active:bg-zinc-50"
                      >
                        {msgCopied ? (
                          <>
                            <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                            <span className="text-emerald-700">Pesan Tersalin</span>
                          </>
                        ) : (
                          <>
                            <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                            <span>Salin Pesan</span>
                          </>
                        )}
                      </button>
                    </div>

                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        onWhatsappShare(guestMessage, guest.id, guest.name)
                      }
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white active:bg-emerald-800"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>Bagikan ke WhatsApp</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
};
