export type TileKind =
  | 'start'
  | 'property'
  | 'hub'
  | 'rezeki'
  | 'takdir'
  | 'tax'
  | 'jail'
  | 'pot'
  | 'tol_laut'
  | 'festival';

export type IslandId = 'sumatera' | 'kalimantan' | 'sulawesi' | 'bali_nt' | 'jawa' | 'maluku_papua';

export interface BoardTile {
  index: number;
  name: string;
  regionLabel: string;
  landmarkName: string;
  kind: TileKind;
  island?: IslandId;
  islandColor?: string;
  tier?: number;
  basePrice: number;
  x: number;
  z: number;
  side: 'bottom' | 'left' | 'top' | 'right';
}

export const STARTING_CASH = 1_500_000;
export const PASS_START_SALARY = 200_000;
export const JAIL_BAIL = 60_000;
export const TAX_FLAT = 60_000;
export const HUB_PRICE = 200_000;
export const HUB_RENTS = [30_000, 60_000, 120_000, 240_000] as const;

export const ISLAND_META: Record<IslandId, { label: string; color: string }> = {
  sumatera: { label: 'Sumatera', color: '#E07A5F' },
  kalimantan: { label: 'Kalimantan', color: '#2A9D8F' },
  sulawesi: { label: 'Sulawesi', color: '#E9C46A' },
  bali_nt: { label: 'Bali & Nusa Tenggara', color: '#F4A261' },
  jawa: { label: 'Jawa', color: '#C8432E' },
  maluku_papua: { label: 'Maluku & Papua', color: '#3B82A6' },
};

export const LEVEL_LABELS = ['Tanah', 'Warung', 'Rumah Adat', 'Vila', 'Landmark'] as const;
export const RENT_MULTIPLIERS = [0.15, 0.35, 0.7, 1.15, 1.8] as const;

// 9 tiles per side (indices 0..31 around a square ring centered at 0,0)
function tileCoords(index: number): { x: number; z: number; side: 'bottom' | 'left' | 'top' | 'right' } {
  const half = 4; // -4..+4 => 9 cells per edge
  const step = 1.45;
  if (index <= 8) {
    return { x: (half - index) * step, z: half * step, side: 'bottom' };
  }
  if (index <= 16) {
    const offset = index - 8;
    return { x: -half * step, z: (half - offset) * step, side: 'left' };
  }
  if (index <= 24) {
    const offset = index - 16;
    return { x: (-half + offset) * step, z: -half * step, side: 'top' };
  }
  const offset = index - 24;
  return { x: half * step, z: (-half + offset) * step, side: 'right' };
}

type RawTile = Omit<BoardTile, 'index' | 'x' | 'z' | 'side' | 'islandColor'>;

const RAW_TILES: RawTile[] = [
  // Bottom edge (0..8)
  { name: 'Gerbang Nusantara', regionLabel: 'Start (+Rp 200rb)', landmarkName: 'Gapura Emas', kind: 'start', basePrice: 0 },
  { name: 'Danau Toba', regionLabel: 'Sumatera', landmarkName: 'Pulau Samosir', kind: 'property', island: 'sumatera', tier: 1, basePrice: 80_000 },
  { name: 'Kartu Rezeki', regionLabel: 'Bonus Lokal', landmarkName: 'Peti Rezeki', kind: 'rezeki', basePrice: 0 },
  { name: 'Bukittinggi', regionLabel: 'Sumatera', landmarkName: 'Jam Gadang', kind: 'property', island: 'sumatera', tier: 1, basePrice: 85_000 },
  { name: 'Bandara Nusantara', regionLabel: 'Hub Udara', landmarkName: 'Menara ATC', kind: 'hub', basePrice: HUB_PRICE },
  { name: 'Palembang', regionLabel: 'Sumatera', landmarkName: 'Jembatan Ampera', kind: 'property', island: 'sumatera', tier: 1, basePrice: 95_000 },
  { name: 'Banjarmasin', regionLabel: 'Kalimantan', landmarkName: 'Pasar Terapung', kind: 'property', island: 'kalimantan', tier: 2, basePrice: 120_000 },
  { name: 'Pontianak', regionLabel: 'Kalimantan', landmarkName: 'Tugu Khatulistiwa', kind: 'property', island: 'kalimantan', tier: 2, basePrice: 125_000 },

  // Left edge (8..16)
  { name: 'Pos Ronda', regionLabel: 'Istirahat 2 Giliran', landmarkName: 'Kentongan Bambu', kind: 'jail', basePrice: 0 },
  { name: 'Samarinda', regionLabel: 'Kalimantan', landmarkName: 'Jembatan Mahakam', kind: 'property', island: 'kalimantan', tier: 2, basePrice: 135_000 },
  { name: 'Kartu Takdir', regionLabel: 'Kejutan Acak', landmarkName: 'Roda Takdir', kind: 'takdir', basePrice: 0 },
  { name: 'Makassar', regionLabel: 'Sulawesi', landmarkName: 'Benteng Rotterdam', kind: 'property', island: 'sulawesi', tier: 3, basePrice: 160_000 },
  { name: 'Pelabuhan Pinisi', regionLabel: 'Hub Laut', landmarkName: 'Perahu Pinisi', kind: 'hub', basePrice: HUB_PRICE },
  { name: 'Manado', regionLabel: 'Sulawesi', landmarkName: 'Taman Bunaken', kind: 'property', island: 'sulawesi', tier: 3, basePrice: 170_000 },
  { name: 'Toraja', regionLabel: 'Sulawesi', landmarkName: 'Rumah Tongkonan', kind: 'property', island: 'sulawesi', tier: 3, basePrice: 185_000 },
  { name: 'Pajak Daerah', regionLabel: 'Masuk Pot', landmarkName: 'Balai Pajak', kind: 'tax', basePrice: 0 },

  // Top edge (16..24)
  { name: 'Pot Gotong Royong', regionLabel: 'Ambil Semua Pot!', landmarkName: 'Lumbung Emas', kind: 'pot', basePrice: 0 },
  { name: 'Ubud Bali', regionLabel: 'Bali & NT', landmarkName: 'Pura Candi Bentar', kind: 'property', island: 'bali_nt', tier: 4, basePrice: 220_000 },
  { name: 'Kartu Rezeki', regionLabel: 'Bonus Lokal', landmarkName: 'Peti Rezeki', kind: 'rezeki', basePrice: 0 },
  { name: 'Mandalika', regionLabel: 'Bali & NT', landmarkName: 'Sirkuit Pesisir', kind: 'property', island: 'bali_nt', tier: 4, basePrice: 230_000 },
  { name: 'Stasiun Raya', regionLabel: 'Hub Kereta', landmarkName: 'Kereta Cepat', kind: 'hub', basePrice: HUB_PRICE },
  { name: 'Labuan Bajo', regionLabel: 'Bali & NT', landmarkName: 'Bukit Padar', kind: 'property', island: 'bali_nt', tier: 4, basePrice: 245_000 },
  { name: 'Yogyakarta', regionLabel: 'Jawa', landmarkName: 'Tugu & Candi', kind: 'property', island: 'jawa', tier: 5, basePrice: 280_000 },
  { name: 'Surabaya', regionLabel: 'Jawa', landmarkName: 'Tugu Pahlawan', kind: 'property', island: 'jawa', tier: 5, basePrice: 295_000 },

  // Right edge (24..31)
  { name: 'Tol Laut', regionLabel: 'Terbang Bebas', landmarkName: 'Dermaga Tol Laut', kind: 'tol_laut', basePrice: 0 },
  { name: 'Jakarta', regionLabel: 'Jawa', landmarkName: 'Monumen Nasional', kind: 'property', island: 'jawa', tier: 5, basePrice: 315_000 },
  { name: 'Kartu Takdir', regionLabel: 'Kejutan Acak', landmarkName: 'Roda Takdir', kind: 'takdir', basePrice: 0 },
  { name: 'Ambon', regionLabel: 'Maluku & Papua', landmarkName: 'Jembatan Merah Putih', kind: 'property', island: 'maluku_papua', tier: 6, basePrice: 340_000 },
  { name: 'Terminal Nusantara', regionLabel: 'Hub Darat', landmarkName: 'Gerbang Bus', kind: 'hub', basePrice: HUB_PRICE },
  { name: 'Raja Ampat', regionLabel: 'Maluku & Papua', landmarkName: 'Karst Wayag', kind: 'property', island: 'maluku_papua', tier: 6, basePrice: 365_000 },
  { name: 'Festival Nusantara', regionLabel: 'Sewa x2 (3 Ronde)', landmarkName: 'Panggung Festival', kind: 'festival', basePrice: 0 },
  { name: 'Jayapura', regionLabel: 'Maluku & Papua', landmarkName: 'Danau Sentani', kind: 'property', island: 'maluku_papua', tier: 6, basePrice: 390_000 },
];

export const BOARD_TILES: BoardTile[] = RAW_TILES.map((raw, index) => {
  const { x, z, side } = tileCoords(index);
  return {
    ...raw,
    index,
    x,
    z,
    side,
    islandColor: raw.island ? ISLAND_META[raw.island].color : undefined,
  };
});

export function formatRupiah(amount: number): string {
  const abs = Math.abs(Math.round(amount));
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    const jt = abs / 1_000_000;
    const formatted = Number.isInteger(jt) ? jt.toString() : jt.toFixed(2).replace(/\.?0+$/, '');
    return `${sign}Rp ${formatted} jt`;
  }
  if (abs >= 1_000) {
    return `${sign}Rp ${Math.round(abs / 1_000)} rb`;
  }
  return `${sign}Rp ${abs.toLocaleString('id-ID')}`;
}

export function formatRupiahFull(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  return `${sign}Rp ${Math.abs(Math.round(amount)).toLocaleString('id-ID')}`;
}
