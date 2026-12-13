export type CharacterFaction = 'nusantara' | 'fabel' | 'dedemit';

export type PawnArchetype =
  | 'kancil'
  | 'merchant'
  | 'dancer'
  | 'sailor'
  | 'sculptor'
  | 'lutung'
  | 'garuda'
  | 'timun'
  | 'pocong'
  | 'kunti'
  | 'tuyul'
  | 'genderuwo';

export interface CharacterDef {
  id: string;
  name: string;
  title: string;
  faction: CharacterFaction;
  factionLabel: string;
  archetype: PawnArchetype;
  primaryColor: string;
  secondaryColor: string;
  priceCoins: number;
  priceDiamonds: number;
  starter: boolean;
  passiveName: string;
  passiveDesc: string;
  skillName: string;
  skillDesc: string;
  baseCooldown: number;
  quote: string;
  isMascot?: boolean;
}

export const CHARACTERS: CharacterDef[] = [
  // Fabel Indonesia (includes Official Mascot Si Cili!)
  {
    id: 'cili',
    name: 'Si Cili',
    title: 'Kancil Juragan (Maskot)',
    faction: 'fabel',
    factionLabel: 'Fabel Indonesia',
    archetype: 'kancil',
    primaryColor: '#19A974',
    secondaryColor: '#D99B26',
    priceCoins: 0,
    priceDiamonds: 0,
    starter: true,
    isMascot: true,
    passiveName: 'Akal Kancil',
    passiveDesc: 'Diskon Pajak Daerah 25% (+5% per level)',
    skillName: 'Lompat Cerdik',
    skillDesc: 'Melompat langsung ke petak properti kosong terdekat di depan.',
    baseCooldown: 4,
    quote: 'Cerdik pilih pulau, saldo 1,5 juta cepat berlipat!',
  },
  {
    id: 'aji',
    name: 'Aji',
    title: 'Pedagang Pasar Raya',
    faction: 'nusantara',
    factionLabel: 'Pahlawan Nusantara',
    archetype: 'merchant',
    primaryColor: '#C8432E',
    secondaryColor: '#F3C45B',
    priceCoins: 0,
    priceDiamonds: 0,
    starter: true,
    passiveName: 'Tawar Pintar',
    passiveDesc: 'Diskon beli tanah kosong 8% (+3% per level)',
    skillName: 'Obral Bangun',
    skillDesc: 'Upgrade properti berikutnya diskon 50% di giliran ini.',
    baseCooldown: 4,
    quote: 'Beli murah, bangun cepat, sewa melesat!',
  },
  {
    id: 'laras',
    name: 'Laras',
    title: 'Penari Keraton',
    faction: 'nusantara',
    factionLabel: 'Pahlawan Nusantara',
    archetype: 'dancer',
    primaryColor: '#D99B26',
    secondaryColor: '#9D3C72',
    priceCoins: 0,
    priceDiamonds: 0,
    starter: true,
    passiveName: 'Langkah Anggun',
    passiveDesc: 'Gaji melewati Gerbang Nusantara +15% (+5% per level)',
    skillName: 'Panggung Pesona',
    skillDesc: 'Tingkatkan sewa seluruh propertimu +50% selama 2 ronde.',
    baseCooldown: 5,
    quote: 'Setiap putaran papan adalah panggung kemenangan.',
  },
  {
    id: 'poci',
    name: 'Bang Poci',
    title: 'Pocong Kocak Nusantara',
    faction: 'dedemit',
    factionLabel: 'Dedemit Nusantara',
    archetype: 'pocong',
    primaryColor: '#E8E4D9',
    secondaryColor: '#19A974',
    priceCoins: 0,
    priceDiamonds: 0,
    starter: true,
    passiveName: 'Lompat Hoki',
    passiveDesc: 'Saat hasil dadu ganjil, dapat bonus kas Rp 45.000 (+Rp 10rb/lv)',
    skillName: 'Lompat Kaget',
    skillDesc: 'Pasang bebas sewa 1 kali dan loncat maju 2 petak tambahan.',
    baseCooldown: 5,
    quote: 'Hup-hup! Jangan kaget, aku cuma mau lewat nagih sewa!',
  },
  {
    id: 'daeng',
    name: 'Daeng',
    title: 'Pelaut Pinisi',
    faction: 'nusantara',
    factionLabel: 'Pahlawan Nusantara',
    archetype: 'sailor',
    primaryColor: '#0E6BA8',
    secondaryColor: '#F3C45B',
    priceCoins: 900,
    priceDiamonds: 0,
    starter: false,
    passiveName: 'Nahkoda Tangguh',
    passiveDesc: 'Diskon sewa Hub Transportasi lawan 30% (+5% per level)',
    skillName: 'Layar Terkembang',
    skillDesc: 'Meluncur langsung ke Hub Transportasi terdekat di depan.',
    baseCooldown: 4,
    quote: 'Siapa kuasai jalur laut, dialah raja dagang Nusantara.',
  },
  {
    id: 'kirana',
    name: 'Kirana',
    title: 'Pemahat Agung Bali',
    faction: 'nusantara',
    factionLabel: 'Pahlawan Nusantara',
    archetype: 'sculptor',
    primaryColor: '#D97706',
    secondaryColor: '#0E3B43',
    priceCoins: 1200,
    priceDiamonds: 25,
    starter: false,
    passiveName: 'Pahat Emas',
    passiveDesc: 'Biaya membangun Landmark diskon 15% (+4% per level)',
    skillName: 'Pesta Seni',
    skillDesc: 'Aktifkan Festival sewa x2 pada properti termahal milikmu.',
    baseCooldown: 5,
    quote: 'Landmark indah bikin lawan rela merogoh kantong dalam.',
  },
  {
    id: 'lutung',
    name: 'Lutung Kasarung',
    title: 'Pangeran Rimba Sunda',
    faction: 'fabel',
    factionLabel: 'Fabel Indonesia',
    archetype: 'lutung',
    primaryColor: '#4A3728',
    secondaryColor: '#D99B26',
    priceCoins: 1300,
    priceDiamonds: 30,
    starter: false,
    passiveName: 'Restu Hutan',
    passiveDesc: 'Biaya upgrade properti diskon 12% (+3% per level)',
    skillName: 'Berkah Rimba',
    skillDesc: 'Naikkan 1 level properti milikmu secara gratis.',
    baseCooldown: 6,
    quote: 'Dari balik rimba, kerajaan megah bisa berdiri seketika.',
  },
  {
    id: 'timun',
    name: 'Timun Mas',
    title: 'Pemberani Biji Emas',
    faction: 'fabel',
    factionLabel: 'Fabel Indonesia',
    archetype: 'timun',
    primaryColor: '#65A30D',
    secondaryColor: '#F3C45B',
    priceCoins: 1600,
    priceDiamonds: 40,
    starter: false,
    passiveName: 'Langkah Cekatan',
    passiveDesc: 'Kebal efek mundur Kartu Takdir dan dapat +Rp 30rb saat kena Takdir',
    skillName: 'Biji Emas',
    skillDesc: 'Klaim bonus Rp 120.000 (+Rp 25rb/lv) dan tameng sewa 1 kali.',
    baseCooldown: 5,
    quote: 'Rintangan apa pun tinggal tabur biji emas!',
  },
  {
    id: 'garuda',
    name: 'Garuda Saka',
    title: 'Penjaga Langit Nusantara',
    faction: 'fabel',
    factionLabel: 'Fabel Indonesia',
    archetype: 'garuda',
    primaryColor: '#B45309',
    secondaryColor: '#FDE68A',
    priceCoins: 2000,
    priceDiamonds: 55,
    starter: false,
    passiveName: 'Sayap Keemasan',
    passiveDesc: 'Gaji Start +20% (+5% per level) dan bonus Pot Gotong Royong +25%',
    skillName: 'Terbang Nusantara',
    skillDesc: 'Terbang langsung menuju Gerbang Start untuk klaim gaji cepat.',
    baseCooldown: 6,
    quote: 'Dari Sabang sampai Merauke, semua pulau dalam genggaman.',
  },
  {
    id: 'melati',
    name: 'Neng Melati',
    title: 'Kuntilanak Wangi Hoki',
    faction: 'dedemit',
    factionLabel: 'Dedemit Nusantara',
    archetype: 'kunti',
    primaryColor: '#F8FAFC',
    secondaryColor: '#E11D48',
    priceCoins: 1500,
    priceDiamonds: 35,
    starter: false,
    passiveName: 'Pesona Melati',
    passiveDesc: 'Sewa pada petak Festival milikmu bertambah +30% (+6%/lv)',
    skillName: 'Tawa Hoki',
    skillDesc: 'Nyalakan Festival x2 di properti termahalmu dan dapat +Rp 60rb.',
    baseCooldown: 5,
    quote: 'Hihihi... propertiku wangi melati, sewanya juga wangi lho!',
  },
  {
    id: 'yul',
    name: 'Yul Juragan',
    title: 'Tuyul Pemburu Koin',
    faction: 'dedemit',
    factionLabel: 'Dedemit Nusantara',
    archetype: 'tuyul',
    primaryColor: '#0D9488',
    secondaryColor: '#F3C45B',
    priceCoins: 2200,
    priceDiamonds: 60,
    starter: false,
    passiveName: 'Kantong Ajaib',
    passiveDesc: 'Setiap awal giliran mendapat bunga 3% kas (maks Rp 75.000)',
    skillName: 'Panen Koin',
    skillDesc: 'Tarik 6% kas (+1%/lv) dari setiap lawan aktif ke saldomu.',
    baseCooldown: 6,
    quote: 'Koin lawan numpuk? Sini biar aku bantu jagain!',
  },
  {
    id: 'gendru',
    name: 'Mbah Gendru',
    title: 'Genderuwo Penjaga Beringin',
    faction: 'dedemit',
    factionLabel: 'Dedemit Nusantara',
    archetype: 'genderuwo',
    primaryColor: '#3F6212',
    secondaryColor: '#D97706',
    priceCoins: 2500,
    priceDiamonds: 75,
    starter: false,
    passiveName: 'Tangan Besi',
    passiveDesc: 'Biaya Ambil Alih properti lawan diskon 20% (+4% per level)',
    skillName: 'Benteng Beringin',
    skillDesc: 'Bebas bayar sewa 1 kali dan upgrade gratis properti termurahmu.',
    baseCooldown: 6,
    quote: 'Beringin tua tak tergoyahkan, begitu juga asetku.',
  },
];

export const UPGRADE_COSTS: Record<number, { coins: number; diamonds: number }> = {
  2: { coins: 350, diamonds: 5 },
  3: { coins: 700, diamonds: 12 },
  4: { coins: 1200, diamonds: 25 },
  5: { coins: 2000, diamonds: 45 },
};

export function getCharacterById(id: string): CharacterDef {
  return CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];
}
