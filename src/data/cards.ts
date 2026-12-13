export type CardDeck = 'rezeki' | 'takdir' | 'simpan';

export interface BonusCard {
  id: string;
  deck: CardDeck;
  title: string;
  description: string;
  fact: string;
  effectType:
    | 'gain_cash'
    | 'collect_all'
    | 'free_upgrade'
    | 'advance'
    | 'retreat'
    | 'pay_pot'
    | 'take_pot'
    | 'grant_festival'
    | 'grant_simpan'
    | 'pay_right'
    | 'go_hub'
    | 'dice_cap';
  value?: number;
  simpanId?: 'tameng' | 'bebas_ronda' | 'dadu_emas' | 'diskon_bangun';
}

export const REZEKI_CARDS: BonusCard[] = [
  {
    id: 'rez-thr',
    deck: 'rezeki',
    title: 'THR Nusantara Cair!',
    description: 'Terima bonus tunai Rp 220.000 langsung ke saldomu.',
    fact: 'Tahukah kamu? Tradisi THR di Indonesia dimulai sejak tahun 1951 untuk membantu pekerja merayakan hari raya.',
    effectType: 'gain_cash',
    value: 220_000,
  },
  {
    id: 'rez-arisan',
    deck: 'rezeki',
    title: 'Arisan Kampung Menang',
    description: 'Setiap lawan menyetor Rp 60.000 ke dompetmu.',
    fact: 'Tahukah kamu? Arisan adalah tradisi menabung gotong royong khas Indonesia yang mempererat ikatan tetangga.',
    effectType: 'collect_all',
    value: 60_000,
  },
  {
    id: 'rez-panen',
    deck: 'rezeki',
    title: 'Panen Rempah Melimpah',
    description: 'Hasil rempah laku keras! Terima Rp 150.000.',
    fact: 'Tahukah kamu? Kepulauan Maluku dikenal dunia sebagai Spice Islands penghasil pala dan cengkeh terbaik.',
    effectType: 'gain_cash',
    value: 150_000,
  },
  {
    id: 'rez-viral',
    deck: 'rezeki',
    title: 'Viral di Media Sosial',
    description: 'Salah satu properti milikmu naik 1 level secara gratis!',
    fact: 'Tahukah kamu? Wisata desa di Indonesia kerap mendadak ramai setelah foto pemandangannya viral di media sosial.',
    effectType: 'free_upgrade',
  },
  {
    id: 'rez-lomba17',
    deck: 'rezeki',
    title: 'Juara Lomba 17-an',
    description: 'Dapat hadiah Rp 100.000 dan melangkah maju 3 petak.',
    fact: 'Tahukah kamu? Balap karung, panjat pinang, dan tarik tambang selalu memeriahkan 17 Agustus di seluruh Nusantara.',
    effectType: 'advance',
    value: 3,
  },
  {
    id: 'rez-wisatawan',
    deck: 'rezeki',
    title: 'Rombongan Wisatawan Ramai',
    description: 'Aktifkan Festival sewa x2 pada properti terbaikmu selama 3 ronde.',
    fact: 'Tahukah kamu? Raja Ampat menyimpan lebih dari 75% spesies karang dunia.',
    effectType: 'grant_festival',
  },
  {
    id: 'rez-pot',
    deck: 'rezeki',
    title: 'Berkah Gotong Royong',
    description: 'Klaim seluruh isi Pot Gotong Royong (minimal Rp 100.000)!',
    fact: 'Tahukah kamu? Gotong royong telah menjadi nilai sosial utama masyarakat Nusantara sejak berabad-abad lalu.',
    effectType: 'take_pot',
  },
  {
    id: 'rez-tameng',
    deck: 'rezeki',
    title: 'Pusaka Tameng Sakti',
    description: 'Dapat Kartu Simpan Tameng Sakti (bebas bayar sewa 1 kali).',
    fact: 'Tahukah kamu? Perisai Talawang dari Kalimantan dihiasi ukiran pelindung tradisional Dayak.',
    effectType: 'grant_simpan',
    simpanId: 'tameng',
  },
  {
    id: 'rez-dadu',
    deck: 'rezeki',
    title: 'Dadu Emas Keberuntungan',
    description: 'Dapat Kartu Simpan Dadu Emas (meluncur 6 langkah pasti di giliranmu).',
    fact: 'Tahukah kamu? Congklak dan permainan papan kayu telah dimainkan masyarakat Nusantara sejak era kerajaan.',
    effectType: 'grant_simpan',
    simpanId: 'dadu_emas',
  },
];

export const TAKDIR_CARDS: BonusCard[] = [
  {
    id: 'tak-macet',
    deck: 'takdir',
    title: 'Macet Jam Pulang Kerja',
    description: 'Jalanan padat merayap! Mundur 3 langkah.',
    fact: 'Tahukah kamu? Integrasi MRT, LRT, dan TransJakarta terus diperluas untuk mengurai kemacetan perkotaan.',
    effectType: 'retreat',
    value: 3,
  },
  {
    id: 'tak-pajak',
    deck: 'takdir',
    title: 'Retribusi Daerah',
    description: 'Setor Rp 55.000 ke Pot Gotong Royong.',
    fact: 'Tahukah kamu? Dana retribusi daerah dipakai untuk merawat pasar tradisional dan taman kota.',
    effectType: 'pay_pot',
    value: 55_000,
  },
  {
    id: 'tak-hajatan',
    deck: 'takdir',
    title: 'Undangan Hajatan Tetangga',
    description: 'Beri amplop kondangan Rp 45.000 kepada pemain berikutnya.',
    fact: 'Tahukah kamu? Kondangan adalah tradisi hadir dan saling membantu pada perayaan keluarga di Indonesia.',
    effectType: 'pay_right',
    value: 45_000,
  },
  {
    id: 'tak-mudik',
    deck: 'takdir',
    title: 'Mudik Dadakan!',
    description: 'Langsung berpindah ke Hub Transportasi terdekat di depan.',
    fact: 'Tahukah kamu? Tradisi mudik setiap tahun menggerakkan puluhan juta pemudik lintas pulau Indonesia.',
    effectType: 'go_hub',
  },
  {
    id: 'tak-lubang',
    deck: 'takdir',
    title: 'Jalan Sedang Diperbaiki',
    description: 'Lemparan dadu giliran berikutnya dibatasi maksimal 6 langkah.',
    fact: 'Tahukah kamu? Jalan Trans-Papua dan Tol Trans-Sumatera kini menghubungkan wilayah yang dulu terisolasi.',
    effectType: 'dice_cap',
    value: 6,
  },
  {
    id: 'tak-bebas',
    deck: 'takdir',
    title: 'Kenalan Ketua RT',
    description: 'Meski lagi apes, kamu dapat Kartu Simpan Bebas Pos Ronda!',
    fact: 'Tahukah kamu? Sistem Siskamling dan Pos Ronda menjaga keamanan lingkungan secara bergiliran oleh warga.',
    effectType: 'grant_simpan',
    simpanId: 'bebas_ronda',
  },
];

export interface SimpanCardDef {
  id: 'tameng' | 'bebas_ronda' | 'dadu_emas' | 'diskon_bangun';
  title: string;
  shortDesc: string;
}

export const SIMPAN_CARDS: Record<SimpanCardDef['id'], SimpanCardDef> = {
  tameng: {
    id: 'tameng',
    title: 'Tameng Sakti',
    shortDesc: 'Bebas bayar sewa 1 kali saat mendarat di properti lawan.',
  },
  bebas_ronda: {
    id: 'bebas_ronda',
    title: 'Bebas Pos Ronda',
    shortDesc: 'Keluar langsung dari Pos Ronda tanpa membayar denda.',
  },
  dadu_emas: {
    id: 'dadu_emas',
    title: 'Dadu Emas',
    shortDesc: 'Melangkah tepat 6 petak maju tanpa mengocok dadu.',
  },
  diskon_bangun: {
    id: 'diskon_bangun',
    title: 'Diskon Bangun 50%',
    shortDesc: 'Potongan 50% untuk pembelian atau upgrade berikutnya.',
  },
};
