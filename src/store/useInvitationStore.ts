import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEFAULT_BASE_URL, INITIAL_GUESTS, MESSAGE_TEMPLATES } from '../data/presets';
import { Guest } from '../types/invitation';

interface GuestInput {
  name: string;
  phone?: string;
  category?: string;
}

interface InvitationState {
  baseUrl: string;
  messageTemplate: string;
  guests: Guest[];
  selectedPreviewGuestId: string | null;
  setBaseUrl: (url: string) => void;
  setMessageTemplate: (template: string) => void;
  addGuest: (input: GuestInput) => Guest;
  addBulkGuests: (inputs: GuestInput[]) => number;
  updateGuest: (id: string, updates: Partial<Pick<Guest, 'name' | 'phone' | 'category' | 'status'>>) => void;
  removeGuest: (id: string) => void;
  markGuestShared: (id: string) => void;
  toggleGuestStatus: (id: string) => void;
  clearAllGuests: () => void;
  restoreSampleGuests: () => void;
  setSelectedPreviewGuestId: (id: string | null) => void;
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `guest-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const useInvitationStore = create<InvitationState>()(
  persist(
    (set, get) => ({
      baseUrl: DEFAULT_BASE_URL,
      messageTemplate: MESSAGE_TEMPLATES[0].content,
      guests: INITIAL_GUESTS,
      selectedPreviewGuestId: INITIAL_GUESTS[0]?.id ?? null,

      setBaseUrl: (url) => set({ baseUrl: url }),

      setMessageTemplate: (template) => set({ messageTemplate: template }),

      addGuest: (input) => {
        const newGuest: Guest = {
          id: generateId(),
          name: input.name.trim(),
          phone: input.phone?.trim() || undefined,
          category: input.category?.trim() || undefined,
          status: 'pending',
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          guests: [newGuest, ...state.guests],
          selectedPreviewGuestId: newGuest.id,
        }));
        return newGuest;
      },

      addBulkGuests: (inputs) => {
        const valid = inputs.filter((item) => item.name.trim().length > 0);
        if (valid.length === 0) return 0;

        const now = Date.now();
        const created: Guest[] = valid.map((item, idx) => ({
          id: generateId(),
          name: item.name.trim(),
          phone: item.phone?.trim() || undefined,
          category: item.category?.trim() || undefined,
          status: 'pending',
          createdAt: new Date(now - idx).toISOString(),
        }));

        set((state) => ({
          guests: [...created, ...state.guests],
          selectedPreviewGuestId: state.selectedPreviewGuestId ?? created[0].id,
        }));

        return created.length;
      },

      updateGuest: (id, updates) =>
        set((state) => ({
          guests: state.guests.map((guest) =>
            guest.id === id
              ? {
                  ...guest,
                  ...updates,
                  name: updates.name !== undefined ? updates.name.trim() : guest.name,
                  phone: updates.phone !== undefined ? updates.phone.trim() || undefined : guest.phone,
                  category: updates.category !== undefined ? updates.category.trim() || undefined : guest.category,
                }
              : guest,
          ),
        })),

      removeGuest: (id) => {
        const currentSelected = get().selectedPreviewGuestId;
        set((state) => {
          const remaining = state.guests.filter((g) => g.id !== id);
          return {
            guests: remaining,
            selectedPreviewGuestId:
              currentSelected === id ? (remaining[0]?.id ?? null) : currentSelected,
          };
        });
      },

      markGuestShared: (id) =>
        set((state) => ({
          guests: state.guests.map((guest) =>
            guest.id === id
              ? {
                  ...guest,
                  status: 'shared',
                  sharedAt: new Date().toISOString(),
                }
              : guest,
          ),
        })),

      toggleGuestStatus: (id) =>
        set((state) => ({
          guests: state.guests.map((guest) =>
            guest.id === id
              ? {
                  ...guest,
                  status: guest.status === 'shared' ? 'pending' : 'shared',
                  sharedAt: guest.status === 'shared' ? undefined : new Date().toISOString(),
                }
              : guest,
          ),
        })),

      clearAllGuests: () => set({ guests: [], selectedPreviewGuestId: null }),

      restoreSampleGuests: () =>
        set({
          guests: INITIAL_GUESTS,
          selectedPreviewGuestId: INITIAL_GUESTS[0]?.id ?? null,
        }),

      setSelectedPreviewGuestId: (id) => set({ selectedPreviewGuestId: id }),
    }),
    {
      name: 'buku-undangan-digital-storage',
      storage: createJSONStorage(() => localStorage),
      version: 1,
    },
  ),
);
