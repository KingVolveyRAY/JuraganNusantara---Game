package id.juragannusantara.app.data

import kotlin.math.abs
import kotlin.math.roundToLong

enum class TileKind {
    START, PROPERTY, HUB, REZEKI, TAKDIR, TAX, JAIL, POT, TOL_LAUT, FESTIVAL
}

enum class IslandId(val label: String, val colorHex: Long) {
    SUMATERA("Sumatera", 0xFFE07A5F),
    KALIMANTAN("Kalimantan", 0xFF2A9D8F),
    SULAWESI("Sulawesi", 0xFFE9C46A),
    BALI_NT("Bali & Nusa Tenggara", 0xFFF4A261),
    JAWA("Jawa", 0xFFC8432E),
    MALUKU_PAPUA("Maluku & Papua", 0xFF3B82A6),
}

enum class TileSide { BOTTOM, LEFT, TOP, RIGHT }

data class BoardTile(
    val index: Int,
    val name: String,
    val regionLabel: String,
    val landmarkName: String,
    val kind: TileKind,
    val island: IslandId? = null,
    val basePrice: Long = 0L,
    val x: Float = 0f,
    val z: Float = 0f,
    val side: TileSide = TileSide.BOTTOM,
)

enum class CharacterFaction(val label: String) {
    FABEL("Fabel Indonesia"),
    DEDEMIT("Dedemit Nusantara"),
    NUSANTARA("Pahlawan Nusantara"),
}

enum class PawnArchetype {
    KANCIL, MERCHANT, DANCER, SAILOR, SCULPTOR, LUTUNG, GARUDA, TIMUN, POCONG, KUNTI, TUYUL, GENDERUWO
}

data class CharacterDef(
    val id: String,
    val name: String,
    val title: String,
    val faction: CharacterFaction,
    val archetype: PawnArchetype,
    val primaryColor: Long,
    val secondaryColor: Long,
    val priceCoins: Int,
    val priceDiamonds: Int,
    val starter: Boolean,
    val passiveName: String,
    val passiveDesc: String,
    val skillName: String,
    val skillDesc: String,
    val baseCooldown: Int,
    val quote: String,
    val isMascot: Boolean = false,
)

enum class ThemeRarity(val label: String, val badgeBg: Long, val borderHex: Long) {
    FREE("Gratis", 0xFF19A974, 0xFF19A974),
    COMMON("Common", 0xFF475569, 0xFF64748B),
    RARE("Rare", 0xFF0284C7, 0xFF38BDF8),
    EPIC("Epic", 0xFF9333EA, 0xFFC084FC),
    LEGENDARY("Legendary", 0xFFD97706, 0xFFF59E0B),
    MYTHIC("Mythic", 0xFFC8432E, 0xFFF3C45B),
}

enum class ParticleKind { GOLD, PETALS, CONFETTI, RAIN, LANTERNS, STARS, FIREFLIES }

data class BoardThemeDef(
    val id: String,
    val name: String,
    val categoryLabel: String,
    val rarity: ThemeRarity,
    val priceCoins: Int,
    val priceDiamonds: Int,
    val description: String,
    val atmosphereNote: String,
    val skyHex: Long,
    val oceanHex: Long,
    val oceanDeepHex: Long,
    val landHex: Long,
    val tileBaseHex: Long,
    val accentHex: Long,
    val particleHex: Long,
    val particleKind: ParticleKind,
)

enum class SimpanCardType(val id: String, val title: String, val shortDesc: String) {
    TAMENG("tameng", "Tameng Sakti", "Bebas bayar sewa 1 kali di properti lawan."),
    BEBAS_RONDA("bebas_ronda", "Bebas Pos Ronda", "Keluar dari Pos Ronda tanpa bayar denda."),
    DADU_EMAS("dadu_emas", "Dadu Emas", "Melangkah tepat 6 petak maju tanpa mengocok."),
    DISKON_BANGUN("diskon_bangun", "Diskon Bangun 50%", "Potongan 50% untuk beli atau upgrade berikutnya."),
}

enum class CardEffectType {
    GAIN_CASH, COLLECT_ALL, FREE_UPGRADE, ADVANCE, RETREAT, PAY_POT, TAKE_POT, GRANT_FESTIVAL, GRANT_SIMPAN, PAY_RIGHT, GO_HUB, DICE_CAP
}

data class BonusCard(
    val id: String,
    val deckLabel: String,
    val title: String,
    val description: String,
    val fact: String,
    val effectType: CardEffectType,
    val value: Long = 0L,
    val simpanCard: SimpanCardType? = null,
)

object GameCatalog {
    const val STARTING_CASH = 1_500_000L
    const val PASS_START_SALARY = 200_000L
    const val JAIL_BAIL = 60_000L
    const val TAX_FLAT = 60_000L
    const val HUB_PRICE = 200_000L

    val HUB_RENTS = longArrayOf(30_000L, 60_000L, 120_000L, 240_000L)
    val LEVEL_LABELS = listOf("Tanah", "Warung", "Rumah Adat", "Vila", "Landmark")
    val RENT_MULTIPLIERS = doubleArrayOf(0.15, 0.35, 0.70, 1.15, 1.80)

    val UPGRADE_COSTS: Map<Int, Pair<Int, Int>> = mapOf(
        2 to (350 to 5),
        3 to (700 to 12),
        4 to (1200 to 25),
        5 to (2000 to 45),
    )

    private fun coords(index: Int): Triple<Float, Float, TileSide> {
        val half = 4f
        val step = 1.45f
        return when {
            index <= 8 -> Triple((half - index) * step, half * step, TileSide.BOTTOM)
            index <= 16 -> Triple(-half * step, (half - (index - 8)) * step, TileSide.LEFT)
            index <= 24 -> Triple((-half + (index - 16)) * step, -half * step, TileSide.TOP)
            else -> Triple(half * step, (-half + (index - 24)) * step, TileSide.RIGHT)
        }
    }

    val BOARD_TILES: List<BoardTile> = listOf(
        BoardTile(0, "Gerbang Nusantara", "Start (+Rp 200rb)", "Gapura Emas", TileKind.START),
        BoardTile(1, "Danau Toba", "Sumatera", "Pulau Samosir", TileKind.PROPERTY, IslandId.SUMATERA, 80_000L),
        BoardTile(2, "Kartu Rezeki", "Bonus Lokal", "Peti Rezeki", TileKind.REZEKI),
        BoardTile(3, "Bukittinggi", "Sumatera", "Jam Gadang", TileKind.PROPERTY, IslandId.SUMATERA, 85_000L),
        BoardTile(4, "Bandara Nusantara", "Hub Udara", "Menara ATC", TileKind.HUB, basePrice = HUB_PRICE),
        BoardTile(5, "Palembang", "Sumatera", "Jembatan Ampera", TileKind.PROPERTY, IslandId.SUMATERA, 95_000L),
        BoardTile(6, "Banjarmasin", "Kalimantan", "Pasar Terapung", TileKind.PROPERTY, IslandId.KALIMANTAN, 120_000L),
        BoardTile(7, "Pontianak", "Kalimantan", "Tugu Khatulistiwa", TileKind.PROPERTY, IslandId.KALIMANTAN, 125_000L),
        BoardTile(8, "Pos Ronda", "Istirahat 2 Giliran", "Kentongan Bambu", TileKind.JAIL),
        BoardTile(9, "Samarinda", "Kalimantan", "Jembatan Mahakam", TileKind.PROPERTY, IslandId.KALIMANTAN, 135_000L),
        BoardTile(10, "Kartu Takdir", "Kejutan Acak", "Roda Takdir", TileKind.TAKDIR),
        BoardTile(11, "Makassar", "Sulawesi", "Benteng Rotterdam", TileKind.PROPERTY, IslandId.SULAWESI, 160_000L),
        BoardTile(12, "Pelabuhan Pinisi", "Hub Laut", "Perahu Pinisi", TileKind.HUB, basePrice = HUB_PRICE),
        BoardTile(13, "Manado", "Sulawesi", "Taman Bunaken", TileKind.PROPERTY, IslandId.SULAWESI, 170_000L),
        BoardTile(14, "Toraja", "Sulawesi", "Rumah Tongkonan", TileKind.PROPERTY, IslandId.SULAWESI, 185_000L),
        BoardTile(15, "Pajak Daerah", "Masuk Pot", "Balai Pajak", TileKind.TAX),
        BoardTile(16, "Pot Gotong Royong", "Ambil Semua Pot!", "Lumbung Emas", TileKind.POT),
        BoardTile(17, "Ubud Bali", "Bali & NT", "Pura Candi Bentar", TileKind.PROPERTY, IslandId.BALI_NT, 220_000L),
        BoardTile(18, "Kartu Rezeki", "Bonus Lokal", "Peti Rezeki", TileKind.REZEKI),
        BoardTile(19, "Mandalika", "Bali & NT", "Sirkuit Pesisir", TileKind.PROPERTY, IslandId.BALI_NT, 230_000L),
        BoardTile(20, "Stasiun Raya", "Hub Kereta", "Kereta Cepat", TileKind.HUB, basePrice = HUB_PRICE),
        BoardTile(21, "Labuan Bajo", "Bali & NT", "Bukit Padar", TileKind.PROPERTY, IslandId.BALI_NT, 245_000L),
        BoardTile(22, "Yogyakarta", "Jawa", "Tugu & Candi", TileKind.PROPERTY, IslandId.JAWA, 280_000L),
        BoardTile(23, "Surabaya", "Jawa", "Tugu Pahlawan", TileKind.PROPERTY, IslandId.JAWA, 295_000L),
        BoardTile(24, "Tol Laut", "Terbang Bebas", "Dermaga Tol Laut", TileKind.TOL_LAUT),
        BoardTile(25, "Jakarta", "Jawa", "Monumen Nasional", TileKind.PROPERTY, IslandId.JAWA, 315_000L),
        BoardTile(26, "Kartu Takdir", "Kejutan Acak", "Roda Takdir", TileKind.TAKDIR),
        BoardTile(27, "Ambon", "Maluku & Papua", "Jembatan Merah Putih", TileKind.PROPERTY, IslandId.MALUKU_PAPUA, 340_000L),
        BoardTile(28, "Terminal Nusantara", "Hub Darat", "Gerbang Bus", TileKind.HUB, basePrice = HUB_PRICE),
        BoardTile(29, "Raja Ampat", "Maluku & Papua", "Karst Wayag", TileKind.PROPERTY, IslandId.MALUKU_PAPUA, 365_000L),
        BoardTile(30, "Festival Nusantara", "Sewa x2 (3 Ronde)", "Panggung Festival", TileKind.FESTIVAL),
        BoardTile(31, "Jayapura", "Maluku & Papua", "Danau Sentani", TileKind.PROPERTY, IslandId.MALUKU_PAPUA, 390_000L),
    ).map { tile ->
        val (cx, cz, side) = coords(tile.index)
        tile.copy(x = cx, z = cz, side = side)
    }

    val CHARACTERS: List<CharacterDef> = listOf(
        CharacterDef("cili", "Si Cili", "Kancil Juragan (Maskot)", CharacterFaction.FABEL, PawnArchetype.KANCIL, 0xFF19A974, 0xFFD99B26, 0, 0, true, "Akal Kancil", "Diskon Pajak Daerah 25% (+5%/lv)", "Lompat Cerdik", "Melompat langsung ke petak tanah kosong terdekat di depan.", 4, "Cerdik pilih pulau, modal 1,5 juta cepat berlipat!", true),
        CharacterDef("aji", "Aji", "Pedagang Pasar Raya", CharacterFaction.NUSANTARA, PawnArchetype.MERCHANT, 0xFFC8432E, 0xFFF3C45B, 0, 0, true, "Tawar Pintar", "Diskon beli tanah kosong 8% (+3%/lv)", "Obral Bangun", "Diskon 50% beli atau upgrade di giliran ini.", 4, "Beli murah, bangun cepat, sewa melesat!"),
        CharacterDef("laras", "Laras", "Penari Keraton", CharacterFaction.NUSANTARA, PawnArchetype.DANCER, 0xFFD99B26, 0xFF9D3C72, 0, 0, true, "Langkah Anggun", "Gaji melewati Start +15% (+5%/lv)", "Panggung Pesona", "Naikkan sewa seluruh propertimu +50% selama 2 ronde.", 5, "Setiap putaran papan adalah panggung kemenangan."),
        CharacterDef("poci", "Bang Poci", "Pocong Kocak Nusantara", CharacterFaction.DEDEMIT, PawnArchetype.POCONG, 0xFFE8E4D9, 0xFF19A974, 0, 0, true, "Lompat Hoki", "Hasil dadu ganjil dapat bonus kas Rp 45rb (+10rb/lv)", "Lompat Kaget", "Pasang tameng sewa 1x dan loncat maju 2 petak.", 5, "Hup-hup! Jangan kaget, aku cuma mau lewat nagih sewa!"),
        CharacterDef("daeng", "Daeng", "Pelaut Pinisi", CharacterFaction.NUSANTARA, PawnArchetype.SAILOR, 0xFF0E6BA8, 0xFFF3C45B, 900, 0, false, "Nahkoda Tangguh", "Diskon sewa Hub Transportasi lawan 30% (+5%/lv)", "Layar Terkembang", "Meluncur langsung ke Hub Transportasi terdekat.", 4, "Kuasai jalur laut, jadilah raja dagang Nusantara."),
        CharacterDef("kirana", "Kirana", "Pemahat Agung Bali", CharacterFaction.NUSANTARA, PawnArchetype.SCULPTOR, 0xFFD97706, 0xFF0E3B43, 1200, 25, false, "Pahat Emas", "Biaya bangun Landmark diskon 15% (+4%/lv)", "Pesta Seni", "Aktifkan Festival sewa x2 pada properti termahalmu.", 5, "Landmark indah bikin lawan rela merogoh kantong dalam."),
        CharacterDef("lutung", "Lutung Kasarung", "Pangeran Rimba Sunda", CharacterFaction.FABEL, PawnArchetype.LUTUNG, 0xFF5C4033, 0xFFD99B26, 1300, 30, false, "Restu Hutan", "Biaya upgrade properti diskon 12% (+3%/lv)", "Berkah Rimba", "Naikkan 1 level properti milikmu secara gratis.", 6, "Dari balik rimba, kerajaan megah berdiri seketika."),
        CharacterDef("timun", "Timun Mas", "Pemberani Biji Emas", CharacterFaction.FABEL, PawnArchetype.TIMUN, 0xFF65A30D, 0xFFF3C45B, 1600, 40, false, "Langkah Cekatan", "Kebal efek mundur Kartu Takdir & bonus +Rp 30rb", "Biji Emas", "Klaim bonus Rp 120rb (+25rb/lv) + tameng bebas sewa.", 5, "Rintangan apa pun tinggal tabur biji emas!"),
        CharacterDef("garuda", "Garuda Saka", "Penjaga Langit Nusantara", CharacterFaction.FABEL, PawnArchetype.GARUDA, 0xFFB45309, 0xFFFDE68A, 2000, 55, false, "Sayap Keemasan", "Gaji Start +20% (+5%/lv) & Pot Gotong Royong +25%", "Terbang Nusantara", "Terbang langsung ke Gerbang Start dan klaim gaji.", 6, "Dari Sabang sampai Merauke, semua pulau di genggaman."),
        CharacterDef("melati", "Neng Melati", "Kuntilanak Wangi Hoki", CharacterFaction.DEDEMIT, PawnArchetype.KUNTI, 0xFFF8FAFC, 0xFFE11D48, 1500, 35, false, "Pesona Melati", "Sewa petak Festival milikmu bertambah +30% (+6%/lv)", "Tawa Hoki", "Nyalakan Festival x2 di properti termahalmu + Rp 60rb.", 5, "Hihihi... propertiku wangi melati, sewanya juga wangi!"),
        CharacterDef("yul", "Yul Juragan", "Tuyul Pemburu Koin", CharacterFaction.DEDEMIT, PawnArchetype.TUYUL, 0xFF0D9488, 0xFFF3C45B, 2200, 60, false, "Kantong Ajaib", "Awal giliran dapat bunga kas 3% (maks Rp 75rb)", "Panen Koin", "Tarik 6% kas (+1%/lv) dari setiap lawan aktif.", 6, "Koin lawan numpuk? Sini biar aku bantu jagain!"),
        CharacterDef("gendru", "Mbah Gendru", "Penjaga Pohon Beringin", CharacterFaction.DEDEMIT, PawnArchetype.GENDERUWO, 0xFF3F6212, 0xFFD97706, 2500, 75, false, "Tangan Besi", "Biaya Ambil Alih properti lawan diskon 20% (+4%/lv)", "Benteng Beringin", "Tameng bebas sewa 1x + upgrade gratis properti termurah.", 6, "Beringin tua tak tergoyahkan, begitu juga asetku."),
    )

    val BOARD_THEMES: List<BoardThemeDef> = listOf(
        BoardThemeDef("peta-nusantara", "Peta Nusantara", "Dasar", ThemeRarity.FREE, 0, 0, "Kepulauan 3D low-poly berfaset dengan laut biru-teal tropis dan 6 pulau warna khas.", "Ombak cerah & kilau khatulistiwa", 0xFF0E3B43, 0xFF16697A, 0xFF0A2E36, 0xFF3B7A57, 0xFFF5EFE0, 0xFFD99B26, 0xFFF3C45B, ParticleKind.GOLD),
        BoardThemeDef("bali-senja", "Bali Senja Keemasan", "Daerah", ThemeRarity.FREE, 0, 0, "Pura Candi Bentar, terasering hijau, dan cahaya senja jingga keemasan dengan kelopak kamboja.", "Kelopak kamboja & senja pantai Bali", 0xFF4A2533, 0xFF2A5C6A, 0xFF1A3440, 0xFF5B8A4E, 0xFFFDF2E4, 0xFFF59E0B, 0xFFFFE0B5, ParticleKind.PETALS),
        BoardThemeDef("kemerdekaan-17", "Semarak 17 Agustus", "Musiman", ThemeRarity.FREE, 0, 0, "Pesta rakyat Hari Kemerdekaan penuh umbul-umbul merah putih dan hujan konfeti.", "Konfeti merah-putih & semangat 17-an", 0xFF3B1518, 0xFF1E556B, 0xFF102F3D, 0xFF3F8254, 0xFFFFF5F5, 0xFFC8432E, 0xFFEF4444, ParticleKind.CONFETTI),
        BoardThemeDef("jogja-batik", "Yogyakarta Batik Malam", "Daerah", ThemeRarity.COMMON, 800, 0, "Suasana hangat Malioboro malam hari dengan lentera emas dan bingkai batik sogan.", "Lentera sogan & kunang-kunang malam", 0xFF1C140E, 0xFF2E2219, 0xFF16100C, 0xFF4A5D3B, 0xFFF5E7CE, 0xFFD99B26, 0xFFFBBF24, ParticleKind.FIREFLIES),
        BoardThemeDef("musim-hujan", "Musim Hujan Tropis", "Musiman", ThemeRarity.COMMON, 950, 0, "Rintik hujan lembut membasahi daun segar dan kilau genangan biru jernih.", "Rintik hujan low-poly & udara sejuk", 0xFF162C38, 0xFF255469, 0xFF112A36, 0xFF2D6A4F, 0xFFEBF5F8, 0xFF38BDF8, 0xFFBAE6FD, ParticleKind.RAIN),
        BoardThemeDef("ranah-minang", "Ranah Minang", "Daerah", ThemeRarity.RARE, 1400, 20, "Atap bagonjong Rumah Gadang merah marun dan emas menghadap ngarai hijau berkabut.", "Kabut ngarai & kilau songket emas", 0xFF2A1815, 0xFF204E4A, 0xFF102B28, 0xFF437043, 0xFFFAF0DC, 0xFFEAB308, 0xFFFDE047, ParticleKind.GOLD),
        BoardThemeDef("ramadan-lebaran", "Ramadan & Lebaran", "Musiman", ThemeRarity.RARE, 1500, 25, "Lentera zamrud dan bulan sabit emas menerangi langit malam silaturahmi.", "Lentera hangat & ketupat bercahaya", 0xFF0A2229, 0xFF114A46, 0xFF072624, 0xFF1F6E57, 0xFFF3F7EE, 0xFF19A974, 0xFFFDE68A, ParticleKind.LANTERNS),
        BoardThemeDef("raja-ampat", "Raja Ampat Bahari", "Daerah", ThemeRarity.EPIC, 2400, 55, "Gugusan karst Wayag berfaset zamrud di atas laguna biru toska sebening kaca.", "Laguna toska & gugusan karst Wayag", 0xFF0B3748, 0xFF0EA5A4, 0xFF084E56, 0xFF2F855A, 0xFFF0FDFA, 0xFF06B6D4, 0xFFA5F3FC, ParticleKind.GOLD),
        BoardThemeDef("imlek-lampion", "Imlek Lampion Emas", "Musiman", ThemeRarity.EPIC, 2600, 60, "Lampion merah menyala dan ornamen emas keberuntungan menerangi malam perayaan.", "Lampion merah-emas mengambang", 0xFF2E0D11, 0xFF541B1E, 0xFF290B0D, 0xFF7A2E2A, 0xFFFFF6E5, 0xFFF59E0B, 0xFFFBBF24, ParticleKind.LANTERNS),
        BoardThemeDef("natal-tahun-baru", "Natal & Kembang Api", "Musiman", ThemeRarity.EPIC, 2600, 60, "Cemara low-poly bertabur lampu hangat dan kilau bintang pergantian tahun.", "Bintang jatuh & kilau kembang api", 0xFF0F1C33, 0xFF1E3A5F, 0xFF0E2038, 0xFF276749, 0xFFF8FAFC, 0xFFF59E0B, 0xFFFDE68A, ParticleKind.STARS),
        BoardThemeDef("orbit-nusantara", "Orbit Nusantara", "Fantasi", ThemeRarity.LEGENDARY, 4000, 110, "Kepulauan Nusantara melayang di orbit antariksa dikelilingi cincin kristal & aurora.", "Bintang orbit & aurora luar angkasa", 0xFF070E1C, 0xFF122645, 0xFF081224, 0xFF1E4E68, 0xFFE2EDF7, 0xFF38BDF8, 0xFFE0F2FE, ParticleKind.STARS),
        BoardThemeDef("keraton-dongeng", "Keraton Dongeng", "Fantasi", ThemeRarity.MYTHIC, 6000, 180, "Edisi Mythic tertinggi: pulau kahyangan berbalut emas Majapahit & kunang-kunang pusaka.", "Cahaya pusaka & aura Mythic emas", 0xFF0E2226, 0xFF144D4A, 0xFF082424, 0xFF226B56, 0xFFFEF7E0, 0xFFF3C45B, 0xFFFDE047, ParticleKind.FIREFLIES),
    )

    val REZEKI_CARDS: List<BonusCard> = listOf(
        BonusCard("rez-thr", "Rezeki", "THR Nusantara Cair!", "Terima bonus tunai Rp 220.000 langsung ke saldomu.", "Tahukah kamu? Tradisi THR di Indonesia dimulai sejak tahun 1951.", CardEffectType.GAIN_CASH, 220_000L),
        BonusCard("rez-arisan", "Rezeki", "Arisan Kampung Menang", "Setiap lawan menyetor Rp 60.000 ke dompetmu.", "Tahukah kamu? Arisan adalah tradisi menabung gotong royong khas Nusantara.", CardEffectType.COLLECT_ALL, 60_000L),
        BonusCard("rez-panen", "Rezeki", "Panen Rempah Melimpah", "Hasil rempah laku keras! Terima Rp 150.000.", "Tahukah kamu? Maluku dikenal dunia sebagai Spice Islands penghasil pala terbaik.", CardEffectType.GAIN_CASH, 150_000L),
        BonusCard("rez-viral", "Rezeki", "Viral di Media Sosial", "Salah satu properti milikmu naik 1 level gratis!", "Tahukah kamu? Wisata desa Indonesia kerap ramai mendadak berkat media sosial.", CardEffectType.FREE_UPGRADE),
        BonusCard("rez-lomba17", "Rezeki", "Juara Lomba 17-an", "Dapat hadiah Rp 100.000 dan melangkah maju 3 petak.", "Tahukah kamu? Panjat pinang dan balap karung selalu memeriahkan 17 Agustus.", CardEffectType.ADVANCE, 3L),
        BonusCard("rez-wisata", "Rezeki", "Wisatawan Ramai", "Festival sewa x2 menyala di properti terbaikmu selama 3 ronde.", "Tahukah kamu? Raja Ampat menyimpan lebih dari 75% spesies karang dunia.", CardEffectType.GRANT_FESTIVAL),
        BonusCard("rez-pot", "Rezeki", "Berkah Gotong Royong", "Klaim seluruh isi Pot Gotong Royong (minimal Rp 100rb)!", "Tahukah kamu? Gotong royong telah menjadi nilai sosial Nusantara berabad-abad.", CardEffectType.TAKE_POT),
        BonusCard("rez-tameng", "Rezeki", "Pusaka Tameng Sakti", "Dapat Kartu Simpan Tameng Sakti (bebas sewa 1 kali).", "Tahukah kamu? Perisai Talawang Dayak dihiasi ukiran pelindung tradisional.", CardEffectType.GRANT_SIMPAN, simpanCard = SimpanCardType.TAMENG),
    )

    val TAKDIR_CARDS: List<BonusCard> = listOf(
        BonusCard("tak-macet", "Takdir", "Macet Jam Pulang Kerja", "Jalanan padat merayap! Mundur 3 langkah.", "Tahukah kamu? Integrasi MRT, LRT, dan TransJakarta terus mengurai kemacetan.", CardEffectType.RETREAT, 3L),
        BonusCard("tak-pajak", "Takdir", "Retribusi Daerah", "Setor Rp 55.000 ke Pot Gotong Royong.", "Tahukah kamu? Dana retribusi dipakai merawat pasar tradisional & taman kota.", CardEffectType.PAY_POT, 55_000L),
        BonusCard("tak-hajatan", "Takdir", "Undangan Hajatan Tetangga", "Beri amplop kondangan Rp 45.000 ke pemain berikutnya.", "Tahukah kamu? Kondangan adalah tradisi hadir & saling membantu di Indonesia.", CardEffectType.PAY_RIGHT, 45_000L),
        BonusCard("tak-mudik", "Takdir", "Mudik Dadakan!", "Langsung meluncur ke Hub Transportasi terdekat di depan.", "Tahukah kamu? Tradisi mudik menggerakkan puluhan juta pemudik lintas pulau.", CardEffectType.GO_HUB),
        BonusCard("tak-lubang", "Takdir", "Jalan Sedang Diperbaiki", "Lemparan dadu berikutnya dibatasi maksimal 6 langkah.", "Tahukah kamu? Tol Trans-Sumatera dan Trans-Papua menghubungkan antar wilayah.", CardEffectType.DICE_CAP, 6L),
        BonusCard("tak-bebas", "Takdir", "Kenalan Ketua RT", "Meski apes, kamu dapat Kartu Simpan Bebas Pos Ronda!", "Tahukah kamu? Siskamling menjaga keamanan kampung secara bergiliran.", CardEffectType.GRANT_SIMPAN, simpanCard = SimpanCardType.BEBAS_RONDA),
    )

    fun characterById(id: String): CharacterDef = CHARACTERS.firstOrNull { it.id == id } ?: CHARACTERS.first()
    fun themeById(id: String): BoardThemeDef = BOARD_THEMES.firstOrNull { it.id == id } ?: BOARD_THEMES.first()
}

fun formatRupiahShort(amount: Long): String {
    val neg = if (amount < 0) "-" else ""
    val absVal = abs(amount)
    return when {
        absVal >= 1_000_000L -> {
            val jt = absVal / 1_000_000.0
            val str = if (absVal % 1_000_000L == 0L) (absVal / 1_000_000L).toString()
            else String.format("%.2f", jt).trimEnd('0').trimEnd('.')
            "${neg}Rp $str jt"
        }
        absVal >= 1_000L -> "${neg}Rp ${(absVal / 1_000.0).roundToLong()} rb"
        else -> "${neg}Rp $absVal"
    }
}

fun formatRupiahFull(amount: Long): String {
    val neg = if (amount < 0) "-" else ""
    val digits = abs(amount).toString()
    val formatted = digits.reversed().chunked(3).joinToString(".").reversed()
    return "${neg}Rp $formatted"
}
