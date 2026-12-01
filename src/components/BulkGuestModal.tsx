import React, { useEffect, useState } from 'react';
import { Users, X } from 'lucide-react';
import { Guest } from '../types/invitation';

interface BulkGuestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddBulk: (items: { name: string; phone?: string; category?: string }[]) => void;
}

export const BulkGuestModal: React.FC<BulkGuestModalProps> = ({
  isOpen,
  onClose,
  onAddBulk,
}) => {
  const [rawText, setRawText] = useState('');
  const [defaultCategory, setDefaultCategory] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const parseLines = () => {
    return rawText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const parts = line.split(/[|,;]/).map((p) => p.trim());
        const name = parts[0] ?? '';
        const phone = parts[1] || undefined;
        const category = parts[2] || defaultCategory.trim() || undefined;
        return { name, phone, category };
      })
      .filter((item) => item.name.length > 0);
  };

  const parsedCount = parseLines().length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const items = parseLines();
    if (items.length === 0) return;
    onAddBulk(items);
    setRawText('');
    setDefaultCategory('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/40 p-0 backdrop-blur-[1px] sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="bulk-modal-title"
    >
      <div
        className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-2xl sm:rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 shadow-xl pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-zinc-300 sm:hidden" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="bulk-modal-title" className="text-lg font-semibold text-zinc-900">
              Tambah Tamu Sekaligus
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Tempel daftar nama tamu (satu tamu per baris). Anda juga dapat memisahkan nama dan nomor WhatsApp dengan koma.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="bulk-guests-textarea" className="block text-xs font-medium text-zinc-700">
              Daftar Tamu
            </label>
            <textarea
              id="bulk-guests-textarea"
              rows={6}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder={`Andi Pratama, 08123456789\nDewi Lestari, 085799887766\nKeluarga Bapak Gunawan`}
              className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-base sm:text-sm leading-relaxed text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15"
              autoFocus
            />
            <p className="mt-1.5 text-xs text-zinc-500">
              Format opsional: <span className="font-mono">Nama Tamu, Nomor WhatsApp, Kategori</span>
            </p>
          </div>

          <div>
            <label htmlFor="bulk-default-category" className="block text-xs font-medium text-zinc-700">
              Kategori Default (Opsional)
            </label>
            <input
              id="bulk-default-category"
              type="text"
              value={defaultCategory}
              onChange={(e) => setDefaultCategory(e.target.value)}
              placeholder="Contoh: Teman Kuliah, Rekan Kantor, Keluarga"
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-base sm:text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15"
            />
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-zinc-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-center sm:text-left text-xs text-zinc-600 tabular-nums">
              {parsedCount} tamu siap ditambahkan
            </span>
            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={parsedCount === 0}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Users className="h-4 w-4" aria-hidden="true" />
                <span>Tambah ({parsedCount})</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

interface EditGuestModalProps {
  guest: Guest | null;
  onClose: () => void;
  onSave: (id: string, updates: { name: string; phone?: string; category?: string }) => void;
}

export const EditGuestModal: React.FC<EditGuestModalProps> = ({
  guest,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    if (guest) {
      setName(guest.name);
      setPhone(guest.phone ?? '');
      setCategory(guest.category ?? '');
    }
  }, [guest]);

  useEffect(() => {
    if (!guest) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [guest, onClose]);

  if (!guest) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(guest.id, {
      name: name.trim(),
      phone: phone.trim() || undefined,
      category: category.trim() || undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/40 p-0 backdrop-blur-[1px] sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-guest-title"
    >
      <div
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-t-2xl sm:rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 shadow-xl pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-zinc-300 sm:hidden" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4">
          <h2 id="edit-guest-title" className="text-lg font-semibold text-zinc-900">
            Ubah Data Tamu
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="edit-guest-name" className="block text-xs font-medium text-zinc-700">
              Nama Tamu
            </label>
            <input
              id="edit-guest-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-base sm:text-sm text-zinc-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15"
              autoFocus
            />
          </div>

          <div>
            <label htmlFor="edit-guest-phone" className="block text-xs font-medium text-zinc-700">
              Nomor WhatsApp (Opsional)
            </label>
            <input
              id="edit-guest-phone"
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="081234567890"
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-base sm:text-sm text-zinc-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15"
            />
          </div>

          <div>
            <label htmlFor="edit-guest-category" className="block text-xs font-medium text-zinc-700">
              Kategori / Grup (Opsional)
            </label>
            <input
              id="edit-guest-category"
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Keluarga, Sahabat, Rekan Kerja"
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-base sm:text-sm text-zinc-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 border-t border-zinc-100 pt-4 sm:flex sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="min-h-[44px] rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-50 transition-colors cursor-pointer"
            >
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
