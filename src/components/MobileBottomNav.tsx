import React from 'react';
import { Eye, Link2, Users } from 'lucide-react';

export type MobileTab = 'guests' | 'setup' | 'preview';

interface MobileBottomNavProps {
  activeTab: MobileTab;
  onChangeTab: (tab: MobileTab) => void;
  guestCount: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onChangeTab,
  guestCount,
}) => {
  const items: { id: MobileTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'guests',
      label: `Daftar Tamu (${guestCount})`,
      icon: <Users className="h-5 w-5" aria-hidden="true" />,
    },
    {
      id: 'setup',
      label: 'URL & Pesan',
      icon: <Link2 className="h-5 w-5" aria-hidden="true" />,
    },
    {
      id: 'preview',
      label: 'Pratinjau',
      icon: <Eye className="h-5 w-5" aria-hidden="true" />,
    },
  ];

  return (
    <nav
      aria-label="Navigasi seluler"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-zinc-200 bg-white/95 backdrop-blur-md pb-safe md:hidden"
    >
      <div className="grid h-16 grid-cols-3 items-stretch">
        {items.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-1 px-2 transition-colors cursor-pointer ${
                isActive
                  ? 'text-emerald-700 font-semibold'
                  : 'text-zinc-500 hover:text-zinc-800 font-medium'
              }`}
            >
              {item.icon}
              <span className="text-[11px] leading-none tracking-tight whitespace-nowrap truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
