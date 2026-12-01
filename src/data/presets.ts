import { Guest, MessageTemplatePreset } from '../types/invitation';

export const DEFAULT_BASE_URL = 'https://contohundangan.com/';

export const MESSAGE_TEMPLATES: MessageTemplatePreset[] = [
  {
    id: 'formal',
    label: 'Pernikahan Formal',
    content: `Kepada Yth. Bapak/Ibu/Saudara/i {nama},

Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami.

Informasi lengkap acara dapat diakses melalui tautan undangan berikut:
{link}

Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.

Terima kasih.`,
  },
  {
    id: 'warm',
    label: 'Hangat & Santai',
    content: `Halo {nama}!

Dengan penuh kebahagiaan, kami ingin mengundang kamu untuk hadir di hari spesial kami.

Buka undangan digital khusus untukmu di sini ya:
{link}

Kami tunggu kehadiran dan doa baiknya. Sampai jumpa di hari H!`,
  },
  {
    id: 'event',
    label: 'Acara & Syukuran',
    content: `Yth. {nama},

Kami mengundang Anda untuk hadir dalam acara syukuran & silaturahmi yang akan kami selenggarakan.

Detail waktu, lokasi, dan konfirmasi kehadiran dapat dilihat pada tautan berikut:
{link}

Atas perhatian dan kehadirannya kami ucapkan terima kasih.`,
  },
];

export const INITIAL_GUESTS: Guest[] = [
  {
    id: 'guest-1',
    name: 'Budi Santoso',
    phone: '081234567890',
    category: 'Rekan Kerja',
    status: 'pending',
    createdAt: '2026-12-01T07:00:00.000Z',
  },
  {
    id: 'guest-2',
    name: 'Siti Rahmawati',
    phone: '085611223344',
    category: 'Sahabat',
    status: 'shared',
    sharedAt: '2026-12-01T07:05:00.000Z',
    createdAt: '2026-12-01T06:55:00.000Z',
  },
  {
    id: 'guest-3',
    name: 'Keluarga Besar Bapak Hendra',
    category: 'Keluarga',
    status: 'pending',
    createdAt: '2026-12-01T06:50:00.000Z',
  },
];
