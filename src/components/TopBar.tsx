import React from 'react';
import { Users } from 'lucide-react';

interface TopBarProps {
  onOpenBulkModal: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenBulkModal }) => {
  return (
    <header className="relative md:sticky md:top-0 z-30 border-b border-zinc-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 sm:gap-8 px-4 py-2.5 sm:px-6 sm:py-3.5">
        <a
          href="#"
          className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded-sm py-1.5"
        >
          Buku Undangan
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600">
          <a
            href="#url-undangan"
            className="hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0 py-1"
          >
            URL Undangan
          </a>
          <a
            href="#template-pesan"
            className="hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0 py-1"
          >
            Pesan Otomatis
          </a>
          <a
            href="#daftar-tamu"
            className="hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0 py-1"
          >
            Daftar Tamu
          </a>
          <a
            href="#pratinjau-pesan"
            className="hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0 py-1"
          >
            Pratinjau
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenBulkModal}
            className="inline-flex min-h-[44px] md:min-h-0 items-center gap-2 rounded-lg bg-emerald-700 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Tambah Massal</span>
          </button>
        </div>
      </div>
    </header>
  );
};
