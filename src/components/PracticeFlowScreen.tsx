import React, { useMemo, useRef, useState } from 'react';
import {
  Bell,
  Camera,
  ChevronLeft,
  Gamepad2,
  Home,
  Lightbulb,
  List,
  LogOut,
  Music,
  QrCode,
  Sparkles,
  Trophy,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

type Periode = 'minggu' | 'bulan';
type Tampilan = 'siswa' | 'tim';
type MapelFilter = 'Semua' | 'Matematika' | 'Biologi' | 'Sejarah';
type Keyakinan = 'Ragu' | 'Cukup yakin' | 'Yakin';
type LayarAktif = 'latihan' | 'soal' | 'hasil' | 'peringkat' | 'beranda' | 'profil';
type StatusLatihan = 'Sedang' | 'Selesai' | 'Baru';

type PilihanOpsi = {
  label: 'A' | 'B' | 'C' | 'D';
  teks: string;
};

type SoalItem = {
  id: number;
  level: string;
  pertanyaan: string;
  petunjuk: string;
  pembahasan: string;
  opsi: PilihanOpsi[];
  jawabanBenar: 'A' | 'B' | 'C' | 'D';
};

type ModulLatihan = {
  id: string;
  kode: string;
  badgeStyle: string;
  judul: string;
  mapel: Exclude<MapelFilter, 'Semua'>;
  jumlahSoal: number;
  rentangLevel: string;
  status: StatusLatihan;
  nilaiTerbaik?: number;
  progressTerakhir?: number;
  soalList: SoalItem[];
};

type Peserta = {
  rank: number;
  initials: string;
  name: string;
  points: number;
  trend: 'up' | 'down' | 'flat';
  trendValue?: number;
  isCurrentUser?: boolean;
  avatarColor: string;
};

type RondeMiniGame = {
  deret: string;
  clue: string;
  opsi: string[];
  jawaban: string;
};

export type PracticeFlowScreenProps = {
  studentName?: string;
  classLabel?: string;
  currentPoints?: number;
  initialModule?: unknown;
  moduleProgress?: Record<string, unknown>;
  onTabChange?: (tab: 'beranda' | 'latihan' | 'peringkat' | 'profil') => void;
  onBack?: () => void;
  onCompleteModule?: (...args: unknown[]) => void;
  [key: string]: unknown;
};

const rondeMiniGame: RondeMiniGame[] = [
  {
    deret: '2 · 4 · 6 · ?',
    clue: 'Tambah 2 setiap langkah',
    opsi: ['7', '8', '9', '10'],
    jawaban: '8',
  },
  {
    deret: '5 · 10 · 15 · ?',
    clue: 'Kelipatan 5 yang asik',
    opsi: ['18', '20', '25', '30'],
    jawaban: '20',
  },
  {
    deret: '1 · 2 · 4 · ?',
    clue: 'Dikali 2 terus',
    opsi: ['6', '7', '8', '10'],
    jawaban: '8',
  },
  {
    deret: '10 · 20 · 30 · ?',
    clue: 'Tambah 10 setiap langkah',
    opsi: ['35', '40', '45', '50'],
    jawaban: '40',
  },
  {
    deret: '3 · 6 · 9 · ?',
    clue: 'Kelipatan 3',
    opsi: ['10', '11', '12', '15'],
    jawaban: '12',
  },
];

const buatSoalBarisanDeret = (): SoalItem[] => [
  {
    id: 1,
    level: 'C2',
    pertanyaan: 'Diketahui barisan aritmetika 5, 8, 11, 14, ... Beda barisan tersebut adalah?',
    petunjuk: 'Kurangi suku kedua dengan suku pertama (U2 - U1).',
    pembahasan: 'b = 8 - 5 = 3. Jadi beda barisan aritmetika tersebut adalah 3.',
    opsi: [
      { label: 'A', teks: '2' },
      { label: 'B', teks: '3' },
      { label: 'C', teks: '4' },
      { label: 'D', teks: '5' },
    ],
    jawabanBenar: 'B',
  },
  {
    id: 2,
    level: 'C2',
    pertanyaan: 'Suku pertama suatu barisan aritmetika adalah 10 dan bedanya 4. Suku ke-3 adalah?',
    petunjuk: 'Gunakan rumus Un = a + (n - 1)b untuk n = 3.',
    pembahasan: 'U3 = 10 + (3 - 1) × 4 = 10 + 8 = 18.',
    opsi: [
      { label: 'A', teks: '14' },
      { label: 'B', teks: '18' },
      { label: 'C', teks: '20' },
      { label: 'D', teks: '22' },
    ],
    jawabanBenar: 'B',
  },
  {
    id: 3,
    level: 'C3',
    pertanyaan: 'Jumlah 5 suku pertama dari barisan 2, 4, 6, 8, ... adalah?',
    petunjuk: 'Jumlahkan lima bilangan genap pertama secara berurutan.',
    pembahasan: '2 + 4 + 6 + 8 + 10 = 30.',
    opsi: [
      { label: 'A', teks: '20' },
      { label: 'B', teks: '25' },
      { label: 'C', teks: '30' },
      { label: 'D', teks: '36' },
    ],
    jawabanBenar: 'C',
  },
  {
    id: 4,
    level: 'C3',
    pertanyaan: 'Jika suku ke-n barisan aritmetika adalah Un = 4n - 1, maka suku ke-5 adalah?',
    petunjuk: 'Substitusikan nilai n = 5 ke rumus Un = 4n - 1.',
    pembahasan: 'U5 = 4(5) - 1 = 20 - 1 = 19.',
    opsi: [
      { label: 'A', teks: '15' },
      { label: 'B', teks: '17' },
      { label: 'C', teks: '19' },
      { label: 'D', teks: '21' },
    ],
    jawabanBenar: 'C',
  },
  {
    id: 5,
    level: 'C4',
    pertanyaan: 'Suatu barisan aritmetika memiliki U2 = 9 dan U6 = 25. Nilai suku pertamanya adalah?',
    petunjuk: 'Cari beda dari (U6 - U2) / (6 - 2), lalu hitung a dari U2 = a + b.',
    pembahasan: 'b = (25 - 9) / 4 = 4. Karena a + 4 = 9, maka a = 5.',
    opsi: [
      { label: 'A', teks: '3' },
      { label: 'B', teks: '5' },
      { label: 'C', teks: '7' },
      { label: 'D', teks: '9' },
    ],
    jawabanBenar: 'B',
  },
  {
    id: 6,
    level: 'C3',
    pertanyaan: 'Suku ke-10 dari barisan 1, 6, 11, 16, ... adalah?',
    petunjuk: 'Diketahui a = 1 dan b = 5. Hitung U10 = a + 9b.',
    pembahasan: 'U10 = 1 + 9 × 5 = 1 + 45 = 46.',
    opsi: [
      { label: 'A', teks: '41' },
      { label: 'B', teks: '46' },
      { label: 'C', teks: '50' },
      { label: 'D', teks: '51' },
    ],
    jawabanBenar: 'B',
  },
  {
    id: 7,
    level: 'C3',
    pertanyaan: 'Suku ke-7 dari barisan aritmetika 3, 7, 11, 15, ... adalah?',
    petunjuk: 'Gunakan rumus Un = a + (n - 1)b dengan a = 3, b = 4, dan n = 7.',
    pembahasan: 'U7 = 3 + (7 - 1) × 4 = 3 + 6 × 4 = 3 + 24 = 27.',
    opsi: [
      { label: 'A', teks: '23' },
      { label: 'B', teks: '27' },
      { label: 'C', teks: '31' },
      { label: 'D', teks: '28' },
    ],
    jawabanBenar: 'B',
  },
  {
    id: 8,
    level: 'C3',
    pertanyaan: 'Rasio dari barisan geometri 3, 6, 12, 24, ... adalah?',
    petunjuk: 'Bagi suku kedua dengan suku pertama (U2 / U1).',
    pembahasan: 'r = 6 / 3 = 2.',
    opsi: [
      { label: 'A', teks: '2' },
      { label: 'B', teks: '3' },
      { label: 'C', teks: '4' },
      { label: 'D', teks: '6' },
    ],
    jawabanBenar: 'A',
  },
  {
    id: 9,
    level: 'C4',
    pertanyaan: 'Suku ke-4 dari barisan geometri 2, 6, 18, ... adalah?',
    petunjuk: 'Gunakan rumus Un = a × r^(n - 1) dengan a = 2, r = 3, dan n = 4.',
    pembahasan: 'U4 = 2 × 3^3 = 2 × 27 = 54.',
    opsi: [
      { label: 'A', teks: '36' },
      { label: 'B', teks: '48' },
      { label: 'C', teks: '54' },
      { label: 'D', teks: '72' },
    ],
    jawabanBenar: 'C',
  },
  {
    id: 10,
    level: 'C4',
    pertanyaan: 'Jika jumlah n suku pertama Sn = n² + 2n, maka nilai S3 adalah?',
    petunjuk: 'Ganti n dengan 3 pada rumus Sn = n² + 2n.',
    pembahasan: 'S3 = 3² + 2(3) = 9 + 6 = 15.',
    opsi: [
      { label: 'A', teks: '11' },
      { label: 'B', teks: '12' },
      { label: 'C', teks: '15' },
      { label: 'D', teks: '18' },
    ],
    jawabanBenar: 'C',
  },
];

const buatSoalUmum = (
  topik: string,
  mapel: Exclude<MapelFilter, 'Semua'>,
  jumlah: number
): SoalItem[] =>
  Array.from({ length: jumlah }, (_, idx) => {
    const nomor = idx + 1;
    const levels = ['C2', 'C3', 'C3', 'C4'];
    const level = levels[idx % levels.length];
    const jawabanBenar: 'A' | 'B' | 'C' | 'D' = (['A', 'B', 'C', 'D'] as const)[
      idx % 4
    ];

    return {
      id: nomor,
      level,
      pertanyaan: `Soal ${nomor} (${mapel} · ${topik}): Manakah pernyataan yang paling tepat mengenai konsep inti pada materi ini?`,
      petunjuk: `Perhatikan kata kunci utama pada topik ${topik} dan hubungkan dengan konteks soal.`,
      pembahasan: `Opsi ${jawabanBenar} paling tepat karena sesuai dengan prinsip dasar ${topik} pada level berpikir ${level}.`,
      opsi: [
        { label: 'A', teks: `Konsep dasar pertama pada ${topik}` },
        { label: 'B', teks: `Penerapan langsung aturan ${topik}` },
        { label: 'C', teks: `Analisis hubungan antarvariabel ${topik}` },
        { label: 'D', teks: `Evaluasi kasus khusus pada ${topik}` },
      ],
      jawabanBenar,
    };
  });

const modulAwal: ModulLatihan[] = [
  {
    id: 'barisan-deret',
    kode: 'B3',
    badgeStyle: 'bg-amber-100 text-amber-800',
    judul: 'Barisan dan deret',
    mapel: 'Matematika',
    jumlahSoal: 10,
    rentangLevel: 'C1–C4',
    status: 'Sedang',
    progressTerakhir: 6,
    soalList: buatSoalBarisanDeret(),
  },
  {
    id: 'fungsi',
    kode: 'F2',
    badgeStyle: 'bg-blue-100 text-blue-800',
    judul: 'Fungsi',
    mapel: 'Matematika',
    jumlahSoal: 12,
    rentangLevel: 'C1–C4',
    status: 'Selesai',
    nilaiTerbaik: 80,
    progressTerakhir: 1,
    soalList: buatSoalUmum('Fungsi', 'Matematika', 12),
  },
  {
    id: 'sistem-gerak',
    kode: 'BIO',
    badgeStyle: 'bg-teal-100 text-teal-800',
    judul: 'Sistem gerak manusia',
    mapel: 'Biologi',
    jumlahSoal: 12,
    rentangLevel: 'C1–C4',
    status: 'Baru',
    progressTerakhir: 1,
    soalList: buatSoalUmum('Sistem gerak manusia', 'Biologi', 12),
  },
  {
    id: 'pergerakan-nasional',
    kode: 'SEJ',
    badgeStyle: 'bg-indigo-100 text-indigo-800',
    judul: 'Pergerakan nasional',
    mapel: 'Sejarah',
    jumlahSoal: 8,
    rentangLevel: 'C1–C4',
    status: 'Baru',
    progressTerakhir: 1,
    soalList: buatSoalUmum('Pergerakan nasional', 'Sejarah', 8),
  },
];

const dataSiswaMingguIni: Peserta[] = [
  {
    rank: 1,
    initials: 'DS',
    name: 'Dimas',
    points: 1020,
    trend: 'up',
    trendValue: 2,
    avatarColor: 'bg-orange-300 text-orange-950',
  },
  {
    rank: 2,
    initials: 'RA',
    name: 'Rara',
    points: 940,
    trend: 'up',
    trendValue: 1,
    isCurrentUser: true,
    avatarColor: 'bg-teal-400 text-teal-950',
  },
  {
    rank: 3,
    initials: 'SP',
    name: 'Salsabila',
    points: 910,
    trend: 'flat',
    avatarColor: 'bg-indigo-300 text-indigo-950',
  },
  {
    rank: 4,
    initials: 'FR',
    name: 'Fajar Ramadhan',
    points: 880,
    trend: 'up',
    trendValue: 2,
    avatarColor: 'bg-slate-100 text-slate-700',
  },
  {
    rank: 5,
    initials: 'NK',
    name: 'Nadia Kusuma',
    points: 860,
    trend: 'down',
    trendValue: 1,
    avatarColor: 'bg-slate-100 text-slate-700',
  },
  {
    rank: 6,
    initials: 'BP',
    name: 'Bagas Pratama',
    points: 820,
    trend: 'up',
    trendValue: 1,
    avatarColor: 'bg-slate-100 text-slate-700',
  },
  {
    rank: 7,
    initials: 'IP',
    name: 'Intan Permata',
    points: 790,
    trend: 'flat',
    avatarColor: 'bg-slate-100 text-slate-700',
  },
];

const dataSiswaBulanIni: Peserta[] = dataSiswaMingguIni.map((peserta) => ({
  ...peserta,
  points: Math.round(peserta.points * 4.2),
}));

const dataTim: Peserta[] = [
  {
    rank: 1,
    initials: 'XI',
    name: 'Tim XI IPA 1',
    points: 4260,
    trend: 'up',
    trendValue: 1,
    avatarColor: 'bg-orange-300 text-orange-950',
  },
  {
    rank: 2,
    initials: 'DK',
    name: 'Tim XI DKV',
    points: 3980,
    trend: 'flat',
    isCurrentUser: true,
    avatarColor: 'bg-teal-400 text-teal-950',
  },
  {
    rank: 3,
    initials: 'XI',
    name: 'Tim XI IPA 2',
    points: 3740,
    trend: 'down',
    trendValue: 1,
    avatarColor: 'bg-indigo-300 text-indigo-950',
  },
  {
    rank: 4,
    initials: 'XI',
    name: 'Tim XI RPL',
    points: 3510,
    trend: 'up',
    trendValue: 2,
    avatarColor: 'bg-slate-100 text-slate-700',
  },
];

export function PracticeFlowScreen({
  studentName = 'RASA',
  classLabel = 'XI DKV · SMK Nurul Huda',
  currentPoints = 940,
  onTabChange,
  onBack,
  onCompleteModule,
}: PracticeFlowScreenProps) {
  const [layar, setLayar] = useState<LayarAktif>('latihan');
  const [tabAktif, setTabAktif] = useState<
    'beranda' | 'latihan' | 'peringkat' | 'profil'
  >('latihan');

  const [mapelAktif, setMapelAktif] = useState<MapelFilter>('Semua');
  const [modulList, setModulList] = useState<ModulLatihan[]>(modulAwal);
  const [modulTerakhirId, setModulTerakhirId] = useState<string>('barisan-deret');
  const [modulAktifId, setModulAktifId] = useState<string>('barisan-deret');

  const [indeksSoal, setIndeksSoal] = useState<number>(6);
  const [jawabanDipilih, setJawabanDipilih] = useState<
    Record<number, 'A' | 'B' | 'C' | 'D'>
  >({});
  const [keyakinanDipilih, setKeyakinanDipilih] = useState<
    Record<number, Keyakinan>
  >({});
  const [tampilkanPetunjuk, setTampilkanPetunjuk] = useState<boolean>(false);
  const [tampilkanPembahasanSoal, setTampilkanPembahasanSoal] =
    useState<boolean>(false);
  const [statusCekSoal, setStatusCekSoal] = useState<
    Record<number, 'benar' | 'salah'>
  >({});
  const [modeUlangiSalah, setModeUlangiSalah] = useState<boolean>(false);
  const [antreanSalah, setAntreanSalah] = useState<number[]>([]);
  const [indeksAntreanSalah, setIndeksAntreanSalah] = useState<number>(0);

  const [bukaPembahasanHasil, setBukaPembahasanHasil] = useState<boolean>(false);
  const [soalFokusPembahasan, setSoalFokusPembahasan] = useState<number>(1);
  const [poinTambahan, setPoinTambahan] = useState<number>(0);

  const [periode, setPeriode] = useState<Periode>('minggu');
  const [tampilan, setTampilan] = useState<Tampilan>('siswa');

  // State khusus halaman Beranda & Mini-Game
  const [bukaInputRoom, setBukaInputRoom] = useState<boolean>(false);
  const [kodeRoom, setKodeRoom] = useState<string>('');
  const [pesanRoom, setPesanRoom] = useState<string>('');
  const [bukaMiniGame, setBukaMiniGame] = useState<boolean>(false);
  const [rondeGameIdx, setRondeGameIdx] = useState<number>(0);
  const [skorMiniGame, setSkorMiniGame] = useState<number>(0);
  const [feedbackMiniGame, setFeedbackMiniGame] = useState<string>('');
  const [selesaiMiniGame, setSelesaiMiniGame] = useState<boolean>(false);

  // State khusus halaman Profil sesuai tampilan
  const [namaPanggilan, setNamaPanggilan] = useState<string>(studentName);
  const [namaTampilHeader, setNamaTampilHeader] = useState<string>(studentName);
  const [fotoProfilUrl, setFotoProfilUrl] = useState<string>('');
  const [pesanFotoError, setPesanFotoError] = useState<string>('');
  const [musikAktif, setMusikAktif] = useState<boolean>(true);
  const [efekAktif, setEfekAktif] = useState<boolean>(true);
  const [pesanSimpanProfil, setPesanSimpanProfil] = useState<string>('');
  const [infoNotifProfil, setInfoNotifProfil] = useState<boolean>(false);
  const inputFotoRef = useRef<HTMLInputElement | null>(null);

  const modulAktif = useMemo(
    () => modulList.find((m) => m.id === modulAktifId) ?? modulList[0],
    [modulList, modulAktifId]
  );

  const modulLanjutkan = useMemo(
    () => modulList.find((m) => m.id === modulTerakhirId) ?? modulList[0],
    [modulList, modulTerakhirId]
  );

  const modulTersaring = useMemo(() => {
    if (mapelAktif === 'Semua') return modulList;
    return modulList.filter((m) => m.mapel === mapelAktif);
  }, [modulList, mapelAktif]);

  const soalSaatIni: SoalItem | undefined = modeUlangiSalah
    ? modulAktif.soalList.find((s) => s.id === antreanSalah[indeksAntreanSalah])
    : modulAktif.soalList[indeksSoal];

  const nomorSoalSaatIni = soalSaatIni?.id ?? 1;
  const pilihanUserSaatIni = jawabanDipilih[nomorSoalSaatIni];
  const keyakinanUserSaatIni = keyakinanDipilih[nomorSoalSaatIni];
  const hasilCekSaatIni = statusCekSoal[nomorSoalSaatIni];

  const pilihTabBawah = (
    tab: 'beranda' | 'latihan' | 'peringkat' | 'profil'
  ) => {
    setTabAktif(tab);
    if (tab === 'beranda' || tab === 'profil') {
      setLayar(tab);
      return;
    }
    if (onTabChange) {
      onTabChange(tab);
      return;
    }
    if (tab === 'latihan') {
      setLayar('latihan');
    } else if (tab === 'peringkat') {
      setLayar('peringkat');
    }
  };

  const mulaiModul = (modul: ModulLatihan, mulaiDariIndeks?: number) => {
    setModulAktifId(modul.id);
    setModulTerakhirId(modul.id);
    setModeUlangiSalah(false);
    setTampilkanPetunjuk(false);
    setTampilkanPembahasanSoal(false);

    const targetIndex =
      typeof mulaiDariIndeks === 'number'
        ? mulaiDariIndeks
        : Math.max(
            0,
            Math.min(
              modul.soalList.length - 1,
              (modul.progressTerakhir ?? 1) - 1
            )
          );

    setIndeksSoal(targetIndex);
    setLayar('soal');
  };

  const pilihOpsiJawaban = (label: 'A' | 'B' | 'C' | 'D') => {
    setJawabanDipilih((prev) => ({ ...prev, [nomorSoalSaatIni]: label }));
    setTampilkanPembahasanSoal(false);
  };

  const pilihKeyakinan = (k: Keyakinan) => {
    setKeyakinanDipilih((prev) => ({ ...prev, [nomorSoalSaatIni]: k }));
  };

  const hitungRingkasanHasil = () => {
    const total = modulAktif.soalList.length;
    let jumlahBenar = 0;
    const salahIds: number[] = [];

    modulAktif.soalList.forEach((soal) => {
      const jawab = jawabanDipilih[soal.id];
      const cek = statusCekSoal[soal.id];
      const isBenar = cek ? cek === 'benar' : jawab === soal.jawabanBenar;
      if (isBenar) {
        jumlahBenar += 1;
      } else {
        salahIds.push(soal.id);
      }
    });

    const skor = Math.round((jumlahBenar / Math.max(1, total)) * 100);
    return { total, jumlahBenar, salahIds, skor };
  };

  const selesaikanKeHasil = () => {
    const { skor, jumlahBenar } = hitungRingkasanHasil();
    const earned = Math.max(40, jumlahBenar * 20);
    setPoinTambahan(earned);
    setBukaPembahasanHasil(false);

    setModulList((prev) =>
      prev.map((item) =>
        item.id === modulAktif.id
          ? {
              ...item,
              status: 'Selesai',
              nilaiTerbaik: Math.max(item.nilaiTerbaik ?? 0, skor),
              progressTerakhir: item.jumlahSoal,
            }
          : item
      )
    );

    onCompleteModule?.({
      moduleId: modulAktif.id,
      score: skor,
      pointsEarned: earned,
    });
    setLayar('hasil');
  };

  const periksaJawaban = () => {
    if (!soalSaatIni || !pilihanUserSaatIni) return;

    const benar = pilihanUserSaatIni === soalSaatIni.jawabanBenar;
    setStatusCekSoal((prev) => ({
      ...prev,
      [soalSaatIni.id]: benar ? 'benar' : 'salah',
    }));
    setTampilkanPembahasanSoal(true);

    if (modeUlangiSalah) {
      if (benar) {
        const sisa = antreanSalah.filter((id) => id !== soalSaatIni.id);
        setAntreanSalah(sisa);
        if (sisa.length === 0) {
          setModeUlangiSalah(false);
          selesaikanKeHasil();
        } else {
          setIndeksAntreanSalah((idx) => idx % sisa.length);
        }
      } else {
        setIndeksAntreanSalah((idx) => (idx + 1) % antreanSalah.length);
      }
      return;
    }

    if (indeksSoal < modulAktif.soalList.length - 1) {
      setTimeout(() => {
        setTampilkanPetunjuk(false);
        setTampilkanPembahasanSoal(false);
        setIndeksSoal((prev) => prev + 1);
      }, 350);
    } else {
      selesaikanKeHasil();
    }
  };

  const mulaiUlangiSoalSalah = () => {
    const { salahIds } = hitungRingkasanHasil();
    const targetIds = salahIds.length > 0 ? salahIds : [3, 5];
    setAntreanSalah(targetIds);
    setIndeksAntreanSalah(0);
    setModeUlangiSalah(true);
    setTampilkanPetunjuk(false);
    setTampilkanPembahasanSoal(false);
    setLayar('soal');
  };

  const mulaiUlangMiniGame = () => {
    setRondeGameIdx(0);
    setSkorMiniGame(0);
    setFeedbackMiniGame('');
    setSelesaiMiniGame(false);
    setBukaMiniGame(true);
  };

  const jawabMiniGame = (pilihan: string) => {
    if (selesaiMiniGame) return;
    const rondeAktif = rondeMiniGame[rondeGameIdx];
    const benar = pilihan === rondeAktif.jawaban;

    if (benar) {
      setSkorMiniGame((prev) => prev + 25);
      setPoinTambahan((prev) => prev + 10);
      setFeedbackMiniGame('Mantap! +25 skor mini-game & +10 poin');
    } else {
      setFeedbackMiniGame(`Pas! Jawabannya ${rondeAktif.jawaban}`);
    }

    setTimeout(() => {
      setFeedbackMiniGame('');
      if (rondeGameIdx < rondeMiniGame.length - 1) {
        setRondeGameIdx((prev) => prev + 1);
      } else {
        setSelesaiMiniGame(true);
      }
    }, 550);
  };

  const handleGantiFotoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setPesanFotoError('Format harus JPG, PNG, atau WEBP.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setPesanFotoError('Ukuran file maksimal 2 MB.');
      return;
    }
    setPesanFotoError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFotoProfilUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSimpanProfil = () => {
    const bersih = namaPanggilan.trim() || 'RASA';
    setNamaPanggilan(bersih);
    setNamaTampilHeader(bersih);
    setPesanSimpanProfil('Perubahan profil berhasil disimpan.');
    setTimeout(() => setPesanSimpanProfil(''), 2500);
  };

  const renderBottomNav = () => (
    <nav className="mt-auto grid w-full grid-cols-4 border-t border-slate-200 bg-white px-1 py-2">
      <button
        type="button"
        onClick={() => pilihTabBawah('beranda')}
        className={`flex flex-col items-center gap-1 py-1 text-xs font-medium ${
          tabAktif === 'beranda' ? 'text-blue-600' : 'text-slate-500'
        }`}
      >
        <Home className="h-5 w-5" />
        Beranda
      </button>
      <button
        type="button"
        onClick={() => pilihTabBawah('latihan')}
        className={`flex flex-col items-center gap-1 py-1 text-xs font-medium ${
          tabAktif === 'latihan' ? 'text-blue-600' : 'text-slate-500'
        }`}
      >
        <List className="h-5 w-5" />
        Latihan
      </button>
      <button
        type="button"
        onClick={() => pilihTabBawah('peringkat')}
        className={`flex flex-col items-center gap-1 py-1 text-xs font-medium ${
          tabAktif === 'peringkat' ? 'text-blue-600' : 'text-slate-500'
        }`}
      >
        <Trophy className="h-5 w-5" />
        Peringkat
      </button>
      <button
        type="button"
        onClick={() => pilihTabBawah('profil')}
        className={`flex flex-col items-center gap-1 py-1 text-xs font-medium ${
          tabAktif === 'profil' ? 'text-blue-600' : 'text-slate-500'
        }`}
      >
        <User className="h-5 w-5" />
        Profil
      </button>
    </nav>
  );

  // ================= LAYAR BERANDA =================
  if (layar === 'beranda') {
    const modulBab3 =
      modulList.find((m) => m.id === 'barisan-deret') ?? modulList[0];
    const modulBab2 =
      modulList.find((m) => m.id === 'fungsi') ?? modulList[1] ?? modulList[0];
    const rondeAktif = rondeMiniGame[rondeGameIdx] ?? rondeMiniGame[0];

    return (
      <div className="mx-auto flex min-h-screen w-full max-w-[412px] flex-col justify-between bg-[#F3F6FC] text-slate-900">
        <main className="w-full space-y-4 px-4 pb-6 pt-5">
          {/* Header Top Bar Beranda */}
          <header className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2.5 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
                {(namaTampilHeader || 'R').charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-500">
                  {classLabel}
                </p>
                <p className="text-sm font-extrabold text-slate-900">
                  Hai, {namaTampilHeader}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setTabAktif('profil');
                setLayar('profil');
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
            >
              Profil
            </button>
          </header>

          {/* Banner Utama Sesi Kelas */}
          <section className="rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] p-4 text-white shadow-sm">
            <h1 className="text-lg font-extrabold tracking-tight">
              Matematika · Bab 3
            </h1>
            <p className="mt-0.5 text-xs text-blue-100">
              {classLabel} · 0 siswa bergabung (Jadilah yang pertama!)
            </p>
            <button
              type="button"
              onClick={() => mulaiModul(modulBab3)}
              className="mt-4 flex w-full items-center justify-between rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#2563EB] shadow-2xs transition hover:bg-blue-50"
            >
              <span>Mulai sesi kelas</span>
              <span>→</span>
            </button>
          </section>

          {/* Zona Mini-Game Seru */}
          <section>
            <button
              type="button"
              onClick={() => {
                if (bukaMiniGame) {
                  setBukaMiniGame(false);
                } else {
                  mulaiUlangMiniGame();
                }
              }}
              className="flex w-full items-center justify-between rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500 p-3.5 text-left text-white shadow-sm transition hover:opacity-95"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/25">
                  <Gamepad2 className="h-5 w-5 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold">
                      Zona Mini-Game Seru
                    </span>
                    <span className="rounded-full bg-white/25 px-2 py-0.5 text-[10px] font-extrabold uppercase">
                      COMBO X4
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-white/95">
                    Tebak Pola Cepat · Skor {skorMiniGame}
                  </p>
                </div>
              </div>
              <span className="text-base font-bold">
                {bukaMiniGame ? '×' : '→'}
              </span>
            </button>

            {bukaMiniGame && (
              <div className="mt-2.5 rounded-2xl border border-amber-200 bg-white p-4 shadow-2xs">
                {!selesaiMiniGame ? (
                  <>
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-extrabold text-amber-700">
                        Ronde {rondeGameIdx + 1}/{rondeMiniGame.length} ·{' '}
                        {rondeAktif.clue}
                      </span>
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-bold text-amber-800">
                        Skor {skorMiniGame}
                      </span>
                    </div>

                    <p className="my-3 text-center text-xl font-extrabold tracking-wide text-slate-900">
                      {rondeAktif.deret}
                    </p>

                    <div className="grid grid-cols-2 gap-2">
                      {rondeAktif.opsi.map((opsi) => (
                        <button
                          key={opsi}
                          type="button"
                          onClick={() => jawabMiniGame(opsi)}
                          className="rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-sm font-extrabold text-slate-800 transition hover:border-orange-400 hover:bg-orange-50"
                        >
                          {opsi}
                        </button>
                      ))}
                    </div>

                    {feedbackMiniGame && (
                      <p className="mt-2.5 text-center text-xs font-bold text-emerald-700">
                        {feedbackMiniGame}
                      </p>
                    )}
                  </>
                ) : (
                  <div className="text-center">
                    <p className="text-sm font-extrabold text-slate-900">
                      Game Selesai! Skor Akhir: {skorMiniGame}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Poin kamu sudah bertambah di Beranda.
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={mulaiUlangMiniGame}
                        className="flex-1 rounded-xl bg-orange-500 py-2 text-xs font-bold text-white hover:bg-orange-600"
                      >
                        Main Lagi
                      </button>
                      <button
                        type="button"
                        onClick={() => setBukaMiniGame(false)}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        Tutup
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Punya Kode Room */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
            <button
              type="button"
              onClick={() => {
                setBukaInputRoom((prev) => !prev);
                setPesanRoom('');
              }}
              className="flex w-full items-center justify-between text-left"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <QrCode className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Punya kode room?
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Ketik kode atau pindai QR di smartboard
                  </p>
                </div>
              </div>
              <span className="text-slate-400">→</span>
            </button>

            {bukaInputRoom && (
              <div className="mt-3 border-t border-slate-100 pt-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={kodeRoom}
                    onChange={(e) => setKodeRoom(e.target.value.toUpperCase())}
                    placeholder="Contoh: DKV301"
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold uppercase text-slate-900 outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!kodeRoom.trim()) {
                        setPesanRoom('Masukkan kode room terlebih dahulu.');
                        return;
                      }
                      setPesanRoom(
                        `Berhasil terhubung ke room "${kodeRoom.trim()}".`
                      );
                    }}
                    className="rounded-xl bg-[#2563EB] px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700"
                  >
                    Gabung
                  </button>
                </div>
                {pesanRoom && (
                  <p className="mt-2 text-[11px] font-semibold text-blue-700">
                    {pesanRoom}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Statistik Ringkas */}
          <section className="grid grid-cols-3 gap-2">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-2xs">
              <p className="text-[11px] font-medium text-slate-500">
                Poin minggu ini
              </p>
              <p className="mt-1 text-lg font-extrabold text-slate-900">
                {currentPoints + poinTambahan}
              </p>
              <p className="mt-0.5 text-[10px] text-slate-400">Aktif</p>
            </div>

            <button
              type="button"
              onClick={() => {
                setTabAktif('peringkat');
                setLayar('peringkat');
              }}
              className="rounded-2xl border border-slate-200/80 bg-white p-3 text-left shadow-2xs transition hover:border-blue-300"
            >
              <p className="text-[11px] font-medium text-slate-500">
                Peringkat kelas
              </p>
              <p className="mt-1 text-lg font-extrabold text-slate-900">#2</p>
              <p className="mt-0.5 text-[10px] text-slate-400">dari 32 siswa</p>
            </button>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-2xs">
              <p className="text-[11px] font-medium text-slate-500">Akurasi</p>
              <p className="mt-1 text-lg font-extrabold text-slate-900">80%</p>
              <p className="mt-0.5 text-[10px] font-semibold text-blue-600">
                0 hari beruntun
              </p>
            </div>
          </section>

          {/* Latihan Mandiri */}
          <section>
            <div className="mb-2.5 flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-900">
                Latihan mandiri
              </h2>
              <button
                type="button"
                onClick={() => {
                  setTabAktif('latihan');
                  setLayar('latihan');
                }}
                className="text-xs font-bold text-[#2563EB] hover:underline"
              >
                Semua
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-xs font-extrabold text-amber-800">
                    BAB 3
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      Barisan dan Deret
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      Matematika · 10 soal ·{' '}
                      {modulBab3.status === 'Selesai' ? 'selesai' : 'baru'} ·{' '}
                      {modulBab3.progressTerakhir ?? 0}/10
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => mulaiModul(modulBab3, 0)}
                  className="ml-2 shrink-0 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-700"
                >
                  Main
                </button>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-xs font-extrabold text-emerald-800">
                    BAB 2
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      Tipografi &amp; Tata Warna DKV
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      Desain Grafis · 10 soal · baru · 0/10
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => mulaiModul(modulBab2, 0)}
                  className="ml-2 shrink-0 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                >
                  Main
                </button>
              </div>
            </div>
          </section>
        </main>

        {renderBottomNav()}
      </div>
    );
  }

  // ================= LAYAR PROFIL =================
  if (layar === 'profil') {
    const inisialProfil = (namaPanggilan.trim() || 'R').charAt(0).toUpperCase();

    return (
      <div className="mx-auto flex min-h-screen w-full max-w-[412px] flex-col justify-between bg-[#F3F6FC] text-slate-900">
        <div className="w-full">
          <header className="flex items-center justify-between border-b border-slate-200/80 bg-white px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
                {fotoProfilUrl ? (
                  <img
                    src={fotoProfilUrl}
                    alt="Avatar"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  inisialProfil
                )}
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-500">
                  {classLabel}
                </p>
                <p className="text-base font-extrabold leading-tight text-slate-900">
                  Hai, {namaTampilHeader}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Toggle Musik Top Bar"
                onClick={() => setMusikAktif((prev) => !prev)}
                className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                  musikAktif
                    ? 'border-blue-100 bg-blue-50 text-blue-600'
                    : 'border-slate-200 bg-slate-50 text-slate-400'
                }`}
              >
                <Music className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Notifikasi"
                onClick={() => setInfoNotifProfil((prev) => !prev)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              >
                <Bell className="h-4 w-4" />
              </button>
            </div>
          </header>

          {infoNotifProfil && (
            <div className="mx-4 mt-3 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs text-blue-900">
              Poin kamu saat ini: <strong>{currentPoints + poinTambahan} poin</strong>. Tetap semangat latihan!
            </div>
          )}

          <main className="space-y-4 px-4 pb-6 pt-4">
            <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
              <div className="mb-4 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-blue-600" />
                <h1 className="text-base font-extrabold text-slate-900">
                  Profil Siswa · SMK Nurul Huda
                </h1>
              </div>

              <div className="mb-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-2xl font-bold text-emerald-700">
                    {fotoProfilUrl ? (
                      <img
                        src={fotoProfilUrl}
                        alt="Foto Profil"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      inisialProfil
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-900">
                      Foto Profil
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      JPG, PNG, WEBP (maks. 2 MB)
                    </p>
                    <input
                      ref={inputFotoRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleGantiFotoFile}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => inputFotoRef.current?.click()}
                      className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-blue-700"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      Ganti Foto
                    </button>
                  </div>
                </div>
                {pesanFotoError && (
                  <p className="mt-2 text-xs font-medium text-rose-600">
                    {pesanFotoError}
                  </p>
                )}
              </div>

              <div className="mb-3">
                <label
                  htmlFor="input-nama-panggilan"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  Nama Panggilan
                </label>
                <input
                  id="input-nama-panggilan"
                  type="text"
                  value={namaPanggilan}
                  onChange={(e) => setNamaPanggilan(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-bold uppercase text-slate-900 outline-none focus:border-blue-500"
                />
              </div>

              <div className="mb-4">
                <div className="w-full rounded-xl border border-slate-200/90 bg-slate-50/60 px-3.5 py-2.5 text-xs font-semibold text-slate-700">
                  Kelas &amp; Sekolah: {classLabel}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMusikAktif((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                      musikAktif
                        ? 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                        : 'border-slate-200 bg-slate-100 text-slate-400'
                    }`}
                  >
                    <Music className="h-3.5 w-3.5 text-blue-600" />
                    {musikAktif ? 'Musik ON' : 'Musik OFF'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setEfekAktif((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                      efekAktif
                        ? 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                        : 'border-slate-200 bg-slate-100 text-slate-400'
                    }`}
                  >
                    {efekAktif ? (
                      <Volume2 className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5 text-slate-400" />
                    )}
                    {efekAktif ? 'Efek ON' : 'Efek OFF'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleSimpanProfil}
                  className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white shadow-2xs transition hover:bg-blue-700"
                >
                  Simpan
                </button>
              </div>

              {pesanSimpanProfil && (
                <p className="mt-2.5 text-xs font-semibold text-emerald-600">
                  {pesanSimpanProfil}
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
              <h2 className="text-sm font-extrabold text-slate-900">
                DOLAN PTI — Edukasi Interaktif
              </h2>
              <p className="mt-1 text-xs text-slate-600">{classLabel}</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                Dikembangkan oleh Pendidikan Teknologi Informasi · Universitas Nurul Huda
              </p>

              <button
                type="button"
                onClick={() => {
                  if (onBack) {
                    onBack();
                  } else {
                    pilihTabBawah('beranda');
                  }
                }}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4 text-slate-600" />
                Kembali ke Halaman Awal
              </button>
            </section>
          </main>
        </div>

        {renderBottomNav()}
      </div>
    );
  }

  // ================= LAYAR 1: LATIHAN =================
  if (layar === 'latihan') {
    const progressPersen = Math.round(
      ((modulLanjutkan.progressTerakhir ?? 6) / modulLanjutkan.jumlahSoal) * 100
    );

    return (
      <div className="mx-auto flex min-h-screen w-full max-w-[412px] flex-col justify-between bg-[#F5F7FB] text-slate-900">
        <main className="w-full px-4 pb-6 pt-6">
          <header className="mb-4">
            <h1 className="text-2xl font-bold tracking-tight">Latihan</h1>
            <p className="mt-1 text-xs text-slate-500">
              Belajar mandiri tanpa batas waktu. Nilainya tidak masuk rapor.
            </p>
          </header>

          <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
            {(['Semua', 'Matematika', 'Biologi', 'Sejarah'] as const).map(
              (mapel) => (
                <button
                  key={mapel}
                  type="button"
                  onClick={() => setMapelAktif(mapel)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    mapelAktif === mapel
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {mapel}
                </button>
              )
            )}
          </div>

          <section className="mb-6 rounded-2xl bg-[#2563EB] p-4 text-white shadow-sm">
            <p className="text-xs font-medium text-blue-100">
              Lanjutkan latihan terakhir
            </p>
            <h2 className="mt-1 text-base font-bold">
              {modulLanjutkan.judul} · Bab 3
            </h2>

            <div className="mt-3 flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-blue-900/50">
                <div
                  className="h-full rounded-full bg-white transition-all"
                  style={{ width: `${progressPersen}%` }}
                />
              </div>
              <span className="text-xs font-semibold text-blue-50">
                {modulLanjutkan.progressTerakhir ?? 6}/{modulLanjutkan.jumlahSoal}
              </span>
            </div>

            <button
              type="button"
              onClick={() => mulaiModul(modulLanjutkan)}
              className="mt-4 w-full rounded-xl bg-white py-2.5 text-sm font-bold text-[#2563EB] transition hover:bg-blue-50 active:scale-[0.99]"
            >
              Lanjutkan
            </button>
          </section>

          <section>
            <h3 className="mb-3 text-sm font-bold text-slate-800">
              Semua latihan
            </h3>
            <div className="space-y-2.5">
              {modulTersaring.map((modul) => (
                <button
                  key={modul.id}
                  type="button"
                  onClick={() => mulaiModul(modul, 0)}
                  className="flex w-full items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-2xs transition hover:border-blue-300"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold ${modul.badgeStyle}`}
                    >
                      {modul.kode}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {modul.judul}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {modul.mapel} · {modul.jumlahSoal} soal ·{' '}
                        {modul.rentangLevel}
                        {modul.status === 'Selesai' && modul.nilaiTerbaik
                          ? ` · nilai terbaik ${modul.nilaiTerbaik}`
                          : ''}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`ml-2 shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      modul.status === 'Selesai'
                        ? 'bg-emerald-50 text-emerald-700'
                        : modul.status === 'Sedang'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {modul.status}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </main>

        {renderBottomNav()}
      </div>
    );
  }

  // ================= LAYAR 2: PENGERJAAN SOAL =================
  if (layar === 'soal' && soalSaatIni) {
    const nomorTampil = modeUlangiSalah
      ? indeksAntreanSalah + 1
      : indeksSoal + 1;
    const totalTampil = modeUlangiSalah
      ? antreanSalah.length
      : modulAktif.soalList.length;

    return (
      <div className="mx-auto flex min-h-screen w-full max-w-[412px] flex-col justify-between bg-[#F5F7FB] text-slate-900">
        <main className="w-full px-4 pb-5 pt-5">
          <div className="mb-3 flex items-center gap-3">
            <button
              type="button"
              aria-label="Kembali"
              onClick={() => {
                setModeUlangiSalah(false);
                setLayar('latihan');
              }}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-slate-900">
                {modulAktif.judul}
                {modeUlangiSalah ? ' · Ulangi soal salah' : ''}
              </p>
              <p className="text-xs text-slate-500">
                Soal {nomorTampil} dari {totalTampil} · level {soalSaatIni.level}
              </p>
            </div>
          </div>

          <div className="mb-4 grid grid-cols-10 gap-1">
            {modulAktif.soalList.map((s, idx) => {
              const isAktif = s.id === soalSaatIni.id;
              const cek = statusCekSoal[s.id];
              let warna = 'bg-slate-200';
              if (isAktif) warna = 'bg-blue-600';
              else if (cek === 'benar') warna = 'bg-emerald-400';
              else if (cek === 'salah') warna = 'bg-rose-400';
              else if (idx < indeksSoal) warna = 'bg-teal-400';

              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    if (!modeUlangiSalah) {
                      setIndeksSoal(idx);
                      setTampilkanPetunjuk(false);
                      setTampilkanPembahasanSoal(false);
                    }
                  }}
                  className={`h-1.5 rounded-full transition ${warna}`}
                />
              );
            })}
          </div>

          <section className="mb-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
            <p className="text-base font-semibold leading-relaxed text-slate-900">
              {soalSaatIni.pertanyaan}
            </p>

            {tampilkanPetunjuk && (
              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                <span className="font-bold">Petunjuk: </span>
                {soalSaatIni.petunjuk}
              </div>
            )}

            {tampilkanPembahasanSoal && hasilCekSaatIni && (
              <div
                className={`mt-3 rounded-xl border p-3 text-xs leading-relaxed ${
                  hasilCekSaatIni === 'benar'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-rose-200 bg-rose-50 text-rose-900'
                }`}
              >
                <p className="font-bold">
                  {hasilCekSaatIni === 'benar'
                    ? 'Jawaban kamu tepat!'
                    : `Kurang tepat. Jawaban benar: ${soalSaatIni.jawabanBenar}`}
                </p>
                <p className="mt-1">{soalSaatIni.pembahasan}</p>
              </div>
            )}
          </section>

          <div className="mb-5 space-y-2.5">
            {soalSaatIni.opsi.map((item) => {
              const terpilih = pilihanUserSaatIni === item.label;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => pilihOpsiJawaban(item.label)}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition ${
                    terpilih
                      ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-600'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                      terpilih
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {item.label}
                  </span>
                  <span className="text-sm font-medium text-slate-800">
                    {item.teks}
                  </span>
                </button>
              );
            })}
          </div>

          <section className="mb-2">
            <p className="mb-2 text-xs font-medium text-slate-500">
              Seberapa yakin dengan jawabanmu?
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(['Ragu', 'Cukup yakin', 'Yakin'] as const).map((k) => {
                const aktif = keyakinanUserSaatIni === k;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => pilihKeyakinan(k)}
                    className={`rounded-xl border py-2 text-xs font-semibold transition ${
                      aktif
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {k}
                  </button>
                );
              })}
            </div>
          </section>
        </main>

        <footer className="mt-auto w-full border-t border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setTampilkanPetunjuk((prev) => !prev)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <Lightbulb className="h-4 w-4 text-amber-500" />
              Petunjuk
            </button>
            <button
              type="button"
              disabled={!pilihanUserSaatIni}
              onClick={periksaJawaban}
              className={`flex-1 rounded-xl py-2.5 text-sm font-bold transition ${
                pilihanUserSaatIni
                  ? 'bg-[#2563EB] text-white hover:bg-blue-700'
                  : 'cursor-not-allowed bg-slate-200 text-slate-400'
              }`}
            >
              Periksa jawaban
            </button>
          </div>
        </footer>
      </div>
    );
  }

  // ================= LAYAR 3: HASIL LATIHAN =================
  if (layar === 'hasil') {
    const { total, jumlahBenar, salahIds, skor } = hitungRingkasanHasil();
    const soalFokus =
      modulAktif.soalList.find((s) => s.id === soalFokusPembahasan) ??
      modulAktif.soalList[0];

    return (
      <div className="mx-auto flex min-h-screen w-full max-w-[412px] flex-col justify-between bg-[#F5F7FB] text-slate-900">
        <main className="w-full px-4 pb-8 pt-6">
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-lg font-bold text-slate-900">Hasil latihan</h1>
            <button
              type="button"
              aria-label="Tutup hasil"
              onClick={() => {
                setTabAktif('latihan');
                setLayar('latihan');
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200/70 text-slate-700 hover:bg-slate-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <section className="mb-4 flex items-center gap-4 rounded-2xl bg-[#2563EB] p-4 text-white shadow-sm">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-4 border-white/30 bg-blue-500/40 text-xl font-extrabold">
              {skor}
            </div>
            <div>
              <h2 className="text-base font-bold">Bagus, {namaTampilHeader}!</h2>
              <p className="text-xs text-blue-100">
                {modulAktif.judul} · {jumlahBenar} dari {total} benar
              </p>
              <p className="mt-1 text-xs font-semibold text-blue-50">
                6 mnt 20 dtk · +{poinTambahan || 160} poin
              </p>
            </div>
          </section>

          <section className="mb-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
            <h3 className="mb-3 text-xs font-bold text-slate-800">
              Per level berpikir
            </h3>
            <div className="space-y-2.5 text-xs">
              <div>
                <div className="mb-1 flex justify-between font-medium">
                  <span className="text-slate-600">C1–C2</span>
                  <span className="font-bold text-slate-800">100%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-full rounded-full bg-teal-500" />
                </div>
              </div>
              <div>
                <div className="mb-1 flex justify-between font-medium">
                  <span className="text-slate-600">C3</span>
                  <span className="font-bold text-slate-800">75%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-3/4 rounded-full bg-blue-600" />
                </div>
              </div>
              <div>
                <div className="mb-1 flex justify-between font-medium">
                  <span className="text-slate-600">C4</span>
                  <span className="font-bold text-slate-800">50%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-1/2 rounded-full bg-orange-500" />
                </div>
              </div>
            </div>
          </section>

          <section className="mb-4 rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs leading-relaxed text-amber-950">
            <span className="font-bold">💡 Kamu yakin</span> di{' '}
            {salahIds.length > 0 ? salahIds.length : 2} soal yang ternyata
            salah. Coba bahas ulang soal nomor{' '}
            {salahIds.length > 0 ? salahIds.join(' dan ') : '3 dan 5'} sebelum
            lanjut.
          </section>

          <section className="mb-5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
            <h3 className="mb-3 text-xs font-bold text-slate-800">
              Jawabanmu
            </h3>
            <div className="grid grid-cols-5 gap-2">
              {modulAktif.soalList.map((s) => {
                const cek = statusCekSoal[s.id];
                const isSalah = cek
                  ? cek === 'salah'
                  : jawabanDipilih[s.id]
                    ? jawabanDipilih[s.id] !== s.jawabanBenar
                    : s.id === 3 || s.id === 5;

                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setSoalFokusPembahasan(s.id);
                      setBukaPembahasanHasil(true);
                    }}
                    className={`rounded-xl py-2.5 text-xs font-bold transition ${
                      isSalah
                        ? 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                        : 'border border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100'
                    }`}
                  >
                    {s.id}
                  </button>
                );
              })}
            </div>
          </section>

          {bukaPembahasanHasil && soalFokus && (
            <section className="mb-5 rounded-2xl border border-blue-200 bg-blue-50/60 p-4 text-xs">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="font-bold text-blue-950">
                  Pembahasan Soal #{soalFokus.id} ({soalFokus.level})
                </span>
                <button
                  type="button"
                  onClick={() => setBukaPembahasanHasil(false)}
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  Tutup
                </button>
              </div>
              <p className="font-medium text-slate-800">
                {soalFokus.pertanyaan}
              </p>
              <p className="mt-1.5 text-slate-700">{soalFokus.pembahasan}</p>
            </section>
          )}

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={mulaiUlangiSoalSalah}
              className="w-full rounded-xl bg-[#2563EB] py-3 text-sm font-bold text-white shadow-xs transition hover:bg-blue-700"
            >
              Ulangi {salahIds.length > 0 ? salahIds.length : 2} soal yang salah
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSoalFokusPembahasan(salahIds[0] ?? 1);
                  setBukaPembahasanHasil(true);
                }}
                className="rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Lihat pembahasan
              </button>
              <button
                type="button"
                onClick={() => {
                  setTabAktif('peringkat');
                  setLayar('peringkat');
                }}
                className="rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Peringkat
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ================= LAYAR 4: PERINGKAT =================
  const dataPeringkat =
    tampilan === 'tim'
      ? dataTim.map((peserta) =>
          periode === 'bulan'
            ? { ...peserta, points: Math.round(peserta.points * 4.2) }
            : peserta
        )
      : periode === 'minggu'
        ? dataSiswaMingguIni
        : dataSiswaBulanIni;

  const peringkat1 = dataPeringkat.find((peserta) => peserta.rank === 1);
  const peringkat2 = dataPeringkat.find((peserta) => peserta.rank === 2);
  const peringkat3 = dataPeringkat.find((peserta) => peserta.rank === 3);
  const peringkatBerikutnya = dataPeringkat.filter(
    (peserta) => peserta.rank >= 4
  );
  const posisiSaya =
    dataPeringkat.find((peserta) => peserta.isCurrentUser) ?? peringkat2;
  const poinSaya =
    tampilan === 'siswa'
      ? currentPoints + poinTambahan
      : posisiSaya?.points ?? 0;
  const selisihPoin = Math.max(0, (peringkat1?.points ?? poinSaya) - poinSaya);

  const renderPodium = (peserta: Peserta | undefined, posisi: 1 | 2 | 3) => {
    if (!peserta) return null;

    const kelasPodium =
      posisi === 1
        ? 'h-[108px] rounded-t-[18px] bg-[#2F5FEA] text-white'
        : posisi === 2
          ? 'h-[78px] rounded-t-[16px] border-x border-t border-blue-200 bg-blue-100 text-blue-900'
          : 'h-[64px] rounded-t-[16px] border-x border-t border-indigo-200 bg-indigo-100 text-indigo-900';

    const ukuranAvatar =
      posisi === 1 ? 'h-16 w-16 text-xl' : 'h-14 w-14 text-lg';

    const avatarRing = peserta.isCurrentUser
      ? 'ring-2 ring-blue-600 ring-offset-2'
      : '';

    const nama = peserta.isCurrentUser ? namaTampilHeader : peserta.name;
    const poinTampil = peserta.isCurrentUser ? poinSaya : peserta.points;

    return (
      <div className="flex min-w-0 flex-col items-center text-center">
        {posisi === 1 && (
          <span className="mb-1.5 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700">
            Teratas
          </span>
        )}

        <div
          className={`${ukuranAvatar} ${peserta.avatarColor} ${avatarRing} mb-2 flex items-center justify-center rounded-full font-bold shadow-sm`}
        >
          {peserta.initials}
        </div>

        <p className="w-full truncate text-xs font-bold leading-tight text-slate-900">
          {nama}
          {peserta.isCurrentUser ? ' (kamu)' : ''}
        </p>

        <p className="mb-2 mt-0.5 text-[11px] text-slate-500">
          {poinTampil} poin
        </p>

        <div
          className={`flex w-full items-center justify-center font-extrabold ${
            posisi === 1 ? 'text-2xl' : 'text-xl'
          } ${kelasPodium}`}
        >
          {posisi}
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[412px] flex-col justify-between bg-[#F3F6FC] text-slate-900">
      <main className="w-full px-4 pb-6 pt-6">
        <header className="mb-4 flex items-baseline justify-between">
          <h1 className="text-[28px] font-bold tracking-tight">Peringkat</h1>
          <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600">
            {classLabel}
          </span>
        </header>

        <div className="mb-4 grid grid-cols-2 gap-1 rounded-[14px] bg-slate-200/70 p-1">
          <button
            type="button"
            onClick={() => setTampilan('siswa')}
            className={`rounded-[10px] py-2 text-sm font-semibold transition ${
              tampilan === 'siswa'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500'
            }`}
          >
            Siswa
          </button>
          <button
            type="button"
            onClick={() => setTampilan('tim')}
            className={`rounded-[10px] py-2 text-sm font-semibold transition ${
              tampilan === 'tim'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500'
            }`}
          >
            Tim
          </button>
        </div>

        <div className="mb-6 flex gap-2.5">
          <button
            type="button"
            onClick={() => setPeriode('minggu')}
            className={`rounded-full px-4 py-2 text-[13px] font-semibold transition ${
              periode === 'minggu'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600'
            }`}
          >
            Minggu ini
          </button>
          <button
            type="button"
            onClick={() => setPeriode('bulan')}
            className={`rounded-full px-4 py-2 text-[13px] font-semibold transition ${
              periode === 'bulan'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600'
            }`}
          >
            Bulan ini
          </button>
        </div>

        <section className="mb-5 rounded-3xl border border-blue-100 bg-gradient-to-b from-blue-50 to-white px-3 pt-6">
          <div className="grid grid-cols-3 items-end gap-2.5 text-center">
            {renderPodium(peringkat2, 2)}
            {renderPodium(peringkat1, 1)}
            {renderPodium(peringkat3, 3)}
          </div>
        </section>

        <section className="space-y-2.5">
          {peringkatBerikutnya.map((peserta) => (
            <div
              key={`${tampilan}-${peserta.rank}`}
              className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white px-3.5 py-3 shadow-sm"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="w-5 text-center text-[13px] font-bold text-slate-500">
                  {peserta.rank}
                </span>
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${peserta.avatarColor}`}
                >
                  {peserta.initials}
                </span>
                <span className="truncate text-sm font-semibold">
                  {peserta.name}
                </span>
              </div>

              <div className="ml-2 flex shrink-0 items-center gap-3">
                {peserta.trend === 'up' && (
                  <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    ▲ {peserta.trendValue}
                  </span>
                )}
                {peserta.trend === 'down' && (
                  <span className="rounded-md bg-rose-50 px-1.5 py-0.5 text-[11px] font-semibold text-rose-700">
                    ▼ {peserta.trendValue}
                  </span>
                )}
                {peserta.trend === 'flat' && (
                  <span className="px-1.5 text-xs text-slate-400">—</span>
                )}
                <span className="w-10 text-right text-sm font-bold">
                  {peserta.points}
                </span>
              </div>
            </div>
          ))}
        </section>

        <div className="mt-5 rounded-[18px] bg-slate-900 px-4 py-3.5 text-white shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="shrink-0 rounded-md border border-blue-400/30 bg-blue-500/20 px-2 py-0.5 text-[13px] font-extrabold text-blue-200">
                #{posisiSaya?.rank ?? 2}
              </span>
              <span className="truncate text-[13px] text-slate-100">
                Kamu · {selisihPoin} poin lagi untuk naik ke #1
              </span>
            </div>
            <span className="shrink-0 text-[15px] font-extrabold">
              {poinSaya}
            </span>
          </div>
        </div>
      </main>

      {renderBottomNav()}
    </div>
  );
}

export default PracticeFlowScreen;
