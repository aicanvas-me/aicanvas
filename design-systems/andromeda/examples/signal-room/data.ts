import { Search } from '@/app/_icons/icons/search';
import { Heart } from '@/app/_icons/icons/heart';
import { Archive } from '@/app/_icons/icons/archive';
import { LayoutGrid } from '@/app/_icons/icons/layout-grid';
import { WaveSine } from '@/app/_icons/icons/wave-sine';
import { Broadcast } from '@/app/_icons/icons/broadcast';

export const navItems = [
  { id: 'library',    label: 'Library',    icon: LayoutGrid      },
  { id: 'search',     label: 'Search',     icon: Search  },
  { id: 'channels',   label: 'Channels',   icon: Broadcast        },
  { id: 'waveforms',  label: 'Waveforms',  icon: WaveSine         },
  { id: 'favourites', label: 'Favourites', icon: Heart            },
  { id: 'archive',    label: 'Archive',    icon: Archive          },
];

export const channels = [
  { id: 'chill-vibes',   code: 'CH-04', name: 'Chill Vibes',   tracks: 50,  bitrate: 320, status: 'nominal' },
  { id: 'morning-rush',  code: 'CH-07', name: 'Morning Rush',  tracks: 30,  bitrate: 320, status: 'caution' },
  { id: 'deep-focus',    code: 'CH-12', name: 'Deep Focus',    tracks: 100, bitrate: 256, status: 'fault'   },
  { id: 'road-trip',     code: 'CH-18', name: 'Road Trip',     tracks: 42,  bitrate: 320, status: 'nominal' },
  { id: 'liked-radio',   code: 'CH-21', name: 'Liked Radio',   tracks: 75,  bitrate: 256, status: 'nominal' },
] as const;

export type Channel = (typeof channels)[number];

export const nowTransmittingStats = [
  { code: 'SIG-01', label: 'Signal',  value: '98',  unit: '%',    delta: 0.4,  deltaLabel: 'lock'    },
  { code: 'SIG-02', label: 'Bitrate', value: '320', unit: 'KBPS', delta: 0,    deltaLabel: 'stable'  },
  { code: 'SIG-03', label: 'Latency', value: '12',  unit: 'MS',   delta: -1,   polarity: 'lower-is-better' as const, deltaLabel: 'last 60s'},
  { code: 'SIG-04', label: 'Channel', value: '04',  unit: 'LIVE', delta: 0,    deltaLabel: 'nominal' },
];

export const mixes = [
  { code: 'MIX-01', name: 'Your Mix',       desc: 'Updates daily', plays: '3.4k', signal: 92,
    image: 'https://ik.imagekit.io/aitoolkit/andromeda/signal-room/mix-01.webp' },
  { code: 'MIX-02', name: 'Chill Mix',      desc: 'Updates daily', plays: '1.8k', signal: 84,
    image: 'https://ik.imagekit.io/aitoolkit/andromeda/signal-room/mix-02.webp' },
  { code: 'MIX-03', name: 'Focus Mix',      desc: 'Updates daily', plays: '5.1k', signal: 76,
    image: 'https://ik.imagekit.io/aitoolkit/andromeda/signal-room/mix-03.webp' },
  { code: 'MIX-04', name: 'New Music Mix',  desc: 'Updates daily', plays: '912',  signal: 68,
    image: 'https://ik.imagekit.io/aitoolkit/andromeda/signal-room/mix-04.webp' },
];

export type Mix = (typeof mixes)[number];

export const recentTransmissions = [
  { id: 'REC-2041', track: 'Blinding Lights', artist: 'The Weeknd',    duration: '3:20', plays: 142, peak: 86, last: 'T-02m' },
  { id: 'REC-2039', track: 'Sunflower',       artist: 'Post Malone',   duration: '2:38', plays: 98,  peak: 74, last: 'T-14m' },
  { id: 'REC-2037', track: 'Save Your Tears', artist: 'The Weeknd',    duration: '3:35', plays: 211, peak: 91, last: 'T-32m' },
  { id: 'REC-2032', track: 'Heat Waves',      artist: 'Glass Animals', duration: '3:58', plays: 76,  peak: 68, last: 'T-1h'  },
  { id: 'REC-2028', track: 'Another Love',    artist: 'Tom Odell',     duration: '4:04', plays: 184, peak: 82, last: 'T-2h'  },
  { id: 'REC-2024', track: 'Levitating',      artist: 'Dua Lipa',      duration: '3:23', plays: 132, peak: 79, last: 'T-3h'  },
  { id: 'REC-2019', track: 'As It Was',       artist: 'Harry Styles',  duration: '2:47', plays: 168, peak: 84, last: 'T-4h'  },
];

export type Transmission = (typeof recentTransmissions)[number];

export const channelLevels = [
  { name: 'Master Out',  status: 'nominal', value: 88  },
  { name: 'Sub Bass',    status: 'nominal', value: 64  },
  { name: 'Low Mid',     status: 'nominal', value: 78  },
  { name: 'High Mid',    status: 'caution', value: 92  },
  { name: 'Treble',      status: 'nominal', value: 70  },
  { name: 'Air',         status: 'nominal', value: 52  },
] as const;

export const levelStatusVariant = {
  nominal: 'accent',
  caution: 'warning',
  fault:   'fault',
} as const;

export const levelStatusLabel = {
  nominal: 'OK',
  caution: 'Hot',
  fault:   'Clip',
} as const;

export const levelProgressVariant = {
  nominal: 'default',
  caution: 'warning',
  fault:   'fault',
} as const;

export const nowPlaying = {
  track:    'Dawn FM',
  artist:   'The Weeknd',
  album:    'Dawn FM',
  duration: 221,
  elapsed:  87,
  code:     'TX-001',
  bitrate:  320,
  plays:    '2.1k',
};

export type PlayerTrack = {
  title: string;
  subtitle: string;
  code: string;
  cover: string | null;
  duration: number;
  plays: string | number;
};
