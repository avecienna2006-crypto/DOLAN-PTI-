import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Binary,
  CheckCircle2,
  Cpu,
  Flame,
  Heart,
  Layers,
  Palette,
  RotateCcw,
  Sparkles,
  Timer,
  Trophy,
  XCircle,
} from 'lucide-react';
import { MascotFrog } from './MascotFrog';
import { playClickSound, playCorrectSound, playWrongSound } from '../utils/sound';

export type MiniGameMode = 'color-studio' | 'logic-flow' | 'binary-switch';

interface MiniGameHubProps {
  studentName: string;
  soundEnabled: boolean;
  onClaimPoints: (earnedPoints: number, accuracyPercent: number) => void;
  onClose: () => void;
}

interface ColorRound {
  id: string;
  prompt: string;
  codeHint: string;
  targetHex: string;
  showTargetSwatch: boolean;
  options: { label: string; hex: string }[];
  explanation: string;
  timeLimit: number;
}

interface LogicFlowRound {
  id: string;
  category: 'Algoritma' | 'Produksi DKV' | 'Barisan Bilangan';
  title: string;
  subtitle: string;
  correctSequence: string[];
  explanation: string;
  timeLimit: number;
}

interface BinaryRound {
  id: string;
  topic: string;
  prompt: string;
  targetValue: number;
  explanation: string;
  timeLimit: number;
}

const COLOR_ROUNDS: ColorRound[] = [
  {
    id: 'cs-1',
    prompt: 'Cocokkan warna RGB(37, 99, 235) — Biru Identitas DOLAN PTI!',
    codeHint: 'RGB(37, 99, 235) · HEX #2563EB',
    targetHex: '#2563EB',
    showTargetSwatch: true,
    options: [
      { label: 'Royal Blue (#2563EB)', hex: '#2563EB' },
      { label: 'Emerald (#10B981)', hex: '#10B981' },
      { label: 'Crimson (#E11D48)', hex: '#E11D48' },
      { label: 'Amber (#F59E0B)', hex: '#F59E0B' },
    ],
    explanation:
      'Nilai Blue = 235 paling dominan pada RGB(37, 99, 235), menghasilkan biru cerah #2563EB.',
    timeLimit: 18,
  },
  {
    id: 'cs-2',
    prompt: 'Pilih warna komplementer (berseberangan) dari Biru (#2563EB) pada roda warna!',
    codeHint: 'Komplementer Biru -> Kontras Hangat Maksimal',
    targetHex: '#F97316',
    showTargetSwatch: false,
    options: [
      { label: 'Oranye (#F97316)', hex: '#F97316' },
      { label: 'Ungu (#7C3AED)', hex: '#7C3AED' },
      { label: 'Cyan (#06B6D4)', hex: '#06B6D4' },
      { label: 'Hijau Tua (#15803D)', hex: '#15803D' },
    ],
    explanation:
      'Pada roda warna, pasangan komplementer biru adalah oranye (#F97316) untuk kontras tinggi.',
    timeLimit: 18,
  },
  {
    id: 'cs-3',
    prompt: 'Tinta cetak CMYK(0%, 100%, 100%, 0%) menghasilkan warna apa?',
    codeHint: 'Cyan 0% · Magenta 100% · Yellow 100% · Black 0%',
    targetHex: '#EF4444',
    showTargetSwatch: false,
    options: [
      { label: 'Merah Solid (#EF4444)', hex: '#EF4444' },
      { label: 'Biru Navy (#1E3A8A)', hex: '#1E3A8A' },
      { label: 'Hijau Daun (#22C55E)', hex: '#22C55E' },
      { label: 'Abu-abu (#64748B)', hex: '#64748B' },
    ],
    explanation:
      'Campuran penuh Magenta (100%) dan Yellow (100%) pada tinta cetak menghasilkan warna Merah.',
    timeLimit: 18,
  },
  {
    id: 'cs-4',
    prompt: 'Pilih warna latar dengan kontras gelap paling nyaman untuk teks putih (#FFFFFF)!',
    codeHint: 'Rasio Kontras Tinggi · Aksesibilitas UI',
    targetHex: '#0F172A',
    showTargetSwatch: false,
    options: [
      { label: 'Slate Gelap (#0F172A)', hex: '#0F172A' },
      { label: 'Kuning Muda (#FEF08A)', hex: '#FEF08A' },
      { label: 'Sky Pastel (#BAE6FD)', hex: '#BAE6FD' },
      { label: 'Lime Terang (#BEF264)', hex: '#BEF264' },
    ],
    explanation:
      'Slate gelap (#0F172A) memiliki luminansi sangat rendah sehingga teks putih terbaca tajam.',
    timeLimit: 18,
  },
  {
    id: 'cs-5',
    prompt: 'Kode HEX #FACC15 memiliki kanal Merah & Hijau tinggi (250, 204, 21). Warna apakah itu?',
    codeHint: 'HEX #FACC15 · RGB(250, 204, 21)',
    targetHex: '#FACC15',
    showTargetSwatch: true,
    options: [
      { label: 'Kuning Emas (#FACC15)', hex: '#FACC15' },
      { label: 'Magenta (#D946EF)', hex: '#D946EF' },
      { label: 'Teal (#14B8A6)', hex: '#14B8A6' },
      { label: 'Indigo (#4F46E5)', hex: '#4F46E5' },
    ],
    explanation:
      'Kombinasi Red tinggi (FA) dan Green tinggi (CC) dengan Blue rendah (15) membentuk Kuning Emas.',
    timeLimit: 18,
  },
];

const LOGIC_FLOW_ROUNDS: LogicFlowRound[] = [
  {
    id: 'lf-1',
    category: 'Produksi DKV',
    title: 'Alur Produksi Poster Siap Cetak',
    subtitle: 'Ketuk blok secara berurutan dari tahap 1 sampai tahap 4',
    correctSequence: [
      '1. Riset Brief & Sketsa',
      '2. Layout Desain (CMYK 300dpi)',
      '3. Proofing & Revisi Klien',
      '4. Ekspor PDF & Cetak Offset',
    ],
    explanation:
      'Produksi cetak dimulai dari brief/sketsa, desain CMYK 300 dpi, proofing, lalu ekspor final cetak.',
    timeLimit: 25,
  },
  {
    id: 'lf-2',
    category: 'Algoritma',
    title: 'Algoritma Menghitung Luas Persegi Panjang',
    subtitle: 'Susun urutan langkah program dari awal sampai selesai',
    correctSequence: [
      'Mulai Program',
      'Input Panjang & Lebar',
      'Hitung Luas = P × L',
      'Tampilkan Hasil Luas',
    ],
    explanation:
      'Alur sekuensial komputer selalu mengikuti pola: Mulai -> Input data -> Proses hitung -> Output.',
    timeLimit: 22,
  },
  {
    id: 'lf-3',
    category: 'Barisan Bilangan',
    title: 'Urutkan Barisan Geometri Rasio ×2',
    subtitle: 'Susun suku ke-1 hingga suku ke-4 secara berurutan',
    correctSequence: ['U1 = 3', 'U2 = 6', 'U3 = 12', 'U4 = 24'],
    explanation: 'Dengan suku awal a = 3 dan rasio r = 2, setiap suku dikali 2: 3, 6, 12, 24.',
    timeLimit: 20,
  },
  {
    id: 'lf-4',
    category: 'Barisan Bilangan',
    title: 'Urutkan Barisan Aritmetika Beda +5',
    subtitle: 'Susun dari nilai terkecil hingga terbesar',
    correctSequence: ['4', '9', '14', '19'],
    explanation: 'Barisan aritmetika dengan a = 4 dan beda b = +5 menghasilkan urutan 4, 9, 14, 19.',
    timeLimit: 20,
  },
];

const BINARY_ROUNDS: BinaryRound[] = [
  {
    id: 'bin-1',
    topic: 'Konversi Dasar 5-Bit',
    prompt: 'Nyalakan sakelar bit agar total desimalnya tepat bernilai 13!',
    targetValue: 13,
    explanation: '13 = 8 + 4 + 1 -> Bit aktif: [0, 1, 1, 0, 1] (biner 01101).',
    timeLimit: 22,
  },
  {
    id: 'bin-2',
    topic: 'Konversi Dasar 5-Bit',
    prompt: 'Bentuk bilangan desimal 21 menggunakan kombinasi sakelar 16, 8, 4, 2, 1!',
    targetValue: 21,
    explanation: '21 = 16 + 4 + 1 -> Bit aktif: [1, 0, 1, 0, 1] (biner 10101).',
    timeLimit: 22,
  },
  {
    id: 'bin-3',
    topic: 'Logika Biner',
    prompt: 'Bentuk nilai desimal 10 (setara biner 01010)!',
    targetValue: 10,
    explanation: '10 = 8 + 2 -> Nyalakan sakelar 8 dan 2 (biner 01010).',
    timeLimit: 20,
  },
  {
    id: 'bin-4',
    topic: 'Tantangan Kapasitas Bit',
    prompt: 'Nyalakan sakelar hingga total nilai pas 27!',
    targetValue: 27,
    explanation: '27 = 16 + 8 + 2 + 1 -> Hanya sakelar 4 yang mati (biner 11011).',
    timeLimit: 22,
  },
  {
    id: 'bin-5',
    topic: 'Nilai Maksimum 5-Bit',
    prompt: 'Nyalakan seluruh bit untuk mencapai nilai maksimum 5-bit (31)!',
    targetValue: 31,
    explanation: '16 + 8 + 4 + 2 + 1 = 31 (biner 11111 = 2^5 - 1).',
    timeLimit: 18,
  },
];

const BIT_WEIGHTS = [16, 8, 4, 2, 1];

export const MiniGameHub: React.FC<MiniGameHubProps> = ({
  studentName,
  soundEnabled,
  onClaimPoints,
  onClose,
}) => {
  const [selectedMode, setSelectedMode] = useState<MiniGameMode | null>(null);

  const [roundIndex, setRoundIndex] = useState(0);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctRounds, setCorrectRounds] = useState(0);
  const [totalPlayed, setTotalPlayed] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [statusNote, setStatusNote] = useState<'neutral' | 'good' | 'bad'>('neutral');
  const [isGameOver, setIsGameOver] = useState(false);

  const [roundFeedback, setRoundFeedback] = useState<{
    isCorrect: boolean;
    title: string;
    basePoints: number;
    speedBonus: number;
    multiplier: number;
    totalEarned: number;
    explanation: string;
  } | null>(null);

  const [pickedSequence, setPickedSequence] = useState<string[]>([]);
  const [bitSwitches, setBitSwitches] = useState<boolean[]>([false, false, false, false, false]);

  const totalRounds = useMemo(() => {
    if (selectedMode === 'color-studio') return COLOR_ROUNDS.length;
    if (selectedMode === 'logic-flow') return LOGIC_FLOW_ROUNDS.length;
    if (selectedMode === 'binary-switch') return BINARY_ROUNDS.length;
    return 0;
  }, [selectedMode]);

  const currentTimeLimit = useMemo(() => {
    if (selectedMode === 'color-studio') return COLOR_ROUNDS[roundIndex]?.timeLimit ?? 18;
    if (selectedMode === 'logic-flow') return LOGIC_FLOW_ROUNDS[roundIndex]?.timeLimit ?? 22;
    if (selectedMode === 'binary-switch') return BINARY_ROUNDS[roundIndex]?.timeLimit ?? 20;
    return 20;
  }, [selectedMode, roundIndex]);

  const shuffledBlocks = useMemo(() => {
    if (selectedMode !== 'logic-flow') return [];
    const seq = LOGIC_FLOW_ROUNDS[roundIndex]?.correctSequence ?? [];
    if (seq.length === 4) {
      return [seq[2], seq[0], seq[3], seq[1]];
    }
    return [...seq].reverse();
  }, [selectedMode, roundIndex]);

  const currentBinarySum = useMemo(
    () => bitSwitches.reduce((acc, isOn, idx) => acc + (isOn ? BIT_WEIGHTS[idx] : 0), 0),
    [bitSwitches]
  );

  const startGameMode = (mode: MiniGameMode) => {
    playClickSound(soundEnabled);
    setSelectedMode(mode);
    setRoundIndex(0);
    setLives(3);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setCorrectRounds(0);
    setTotalPlayed(0);
    setStatusNote('neutral');
    setIsGameOver(false);
    setRoundFeedback(null);
    setPickedSequence([]);
    setBitSwitches([false, false, false, false, false]);

    const initialLimit =
      mode === 'color-studio'
        ? COLOR_ROUNDS[0].timeLimit
        : mode === 'logic-flow'
        ? LOGIC_FLOW_ROUNDS[0].timeLimit
        : BINARY_ROUNDS[0].timeLimit;
    setTimeLeft(initialLimit);
  };

  useEffect(() => {
    if (!selectedMode) return;
    setTimeLeft(currentTimeLimit);
    setPickedSequence([]);
    setBitSwitches([false, false, false, false, false]);
  }, [selectedMode, roundIndex, currentTimeLimit]);

  const getCurrentExplanation = () => {
    if (selectedMode === 'color-studio') return COLOR_ROUNDS[roundIndex]?.explanation ?? '';
    if (selectedMode === 'logic-flow') return LOGIC_FLOW_ROUNDS[roundIndex]?.explanation ?? '';
    if (selectedMode === 'binary-switch') return BINARY_ROUNDS[roundIndex]?.explanation ?? '';
    return '';
  };

  const handleRoundResult = (isCorrect: boolean, customTitle: string, explanation: string) => {
    setTotalPlayed((prev) => prev + 1);

    if (isCorrect) {
      const nextCombo = combo + 1;
      const multiplier = Math.min(4, nextCombo);
      const basePoints = 100;
      const speedBonus = Math.max(10, timeLeft * 5);
      const totalEarned = (basePoints + speedBonus) * multiplier;

      playCorrectSound(soundEnabled);
      setCombo(nextCombo);
      setMaxCombo((prev) => Math.max(prev, nextCombo));
      setCorrectRounds((prev) => prev + 1);
      setScore((prev) => prev + totalEarned);
      setStatusNote('good');

      setRoundFeedback({
        isCorrect: true,
        title: nextCombo >= 2 ? `${customTitle} · COMBO x${multiplier}!` : customTitle,
        basePoints,
        speedBonus,
        multiplier,
        totalEarned,
        explanation,
      });
    } else {
      playWrongSound(soundEnabled);
      setCombo(0);
      setStatusNote('bad');
      setLives((prev) => Math.max(0, prev - 1));

      setRoundFeedback({
        isCorrect: false,
        title: customTitle,
        basePoints: 0,
        speedBonus: 0,
        multiplier: 1,
        totalEarned: 0,
        explanation,
      });
    }
  };

  useEffect(() => {
    if (!selectedMode || roundFeedback || isGameOver) return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          handleRoundResult(false, 'Waktu Habis!', getCurrentExplanation());
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMode, roundIndex, roundFeedback, isGameOver]);

  const handleNextRound = () => {
    playClickSound(soundEnabled);
    if (lives <= 0 || roundIndex + 1 >= totalRounds) {
      setIsGameOver(true);
      setRoundFeedback(null);
      return;
    }
    setStatusNote('neutral');
    setRoundFeedback(null);
    setRoundIndex((prev) => prev + 1);
  };

  if (!selectedMode) {
    return (
      <div className="flex flex-col min-h-[760px] bg-gradient-to-b from-blue-600 via-indigo-600 to-slate-900 text-white p-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3 py-2 text-xs font-extrabold transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali</span>
          </button>

          <span className="rounded-full bg-amber-400/20 border border-amber-300/40 px-3 py-1 text-[11px] font-extrabold text-amber-200">
            ARCADE EDUKASI · XI DKV
          </span>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-3xl bg-white/10 border border-white/20 p-3.5 backdrop-blur-xs">
          <MascotFrog sizeClass="w-20 h-20" className="shrink-0" />
          <div>
            <h2 className="font-display text-lg font-bold leading-tight">
              Zona Mini-Game DOLAN PTI
            </h2>
            <p className="text-xs text-blue-100 mt-1 leading-relaxed">
              3 Nyawa · Bonus Kecepatan · Combo Streak hingga <strong>x4</strong>! Klaim semua
              poin ke profil <strong>{studentName}</strong>.
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-3 flex-1">
          <button
            type="button"
            onClick={() => startGameMode('color-studio')}
            className="w-full text-left rounded-3xl bg-white text-slate-900 p-4 shadow-lg hover:scale-[1.01] active:scale-[0.99] transition border-2 border-pink-200"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 text-white flex items-center justify-center shrink-0 shadow">
                <Palette className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Color Studio (DKV)
                  </h3>
                  <span className="rounded-full bg-pink-100 text-pink-700 px-2.5 py-0.5 text-[10px] font-extrabold">
                    5 Ronde
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Cocokkan warna RGB, CMYK, HEX, kontras gelap/terang, dan warna komplementer
                  sebelum timer habis.
                </p>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => startGameMode('logic-flow')}
            className="w-full text-left rounded-3xl bg-white text-slate-900 p-4 shadow-lg hover:scale-[1.01] active:scale-[0.99] transition border-2 border-amber-200"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shrink-0 shadow">
                <Layers className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Alur Logika
                  </h3>
                  <span className="rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5 text-[10px] font-extrabold">
                    4 Ronde
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Susun blok urutan langkah algoritma, alur produksi desain/cetak, dan pola barisan
                  bilangan dari awal sampai akhir.
                </p>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => startGameMode('binary-switch')}
            className="w-full text-left rounded-3xl bg-white text-slate-900 p-4 shadow-lg hover:scale-[1.01] active:scale-[0.99] transition border-2 border-cyan-200"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white flex items-center justify-center shrink-0 shadow">
                <Binary className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Sakelar Biner
                  </h3>
                  <span className="rounded-full bg-cyan-100 text-cyan-800 px-2.5 py-0.5 text-[10px] font-extrabold">
                    5 Ronde
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Nyalakan/matikan sakelar bit <strong>16 · 8 · 4 · 2 · 1</strong> secara interaktif
                  hingga nilai desimalnya pas dengan target.
                </p>
              </div>
            </div>
          </button>
        </div>

        <div className="mt-4 rounded-2xl bg-white/10 border border-white/15 p-3 text-center text-[11px] text-blue-100">
          Tips: Jawab semakin cepat untuk mengumpulkan <strong>Bonus Kecepatan</strong> &amp; jaga{' '}
          <strong>Combo Streak</strong> agar skor dikalikan hingga <strong>x4</strong>!
        </div>
      </div>
    );
  }

  if (isGameOver) {
    const accuracyPercent =
      totalPlayed > 0 ? Math.round((correctRounds / totalPlayed) * 100) : 0;

    return (
      <div className="flex flex-col justify-between min-h-[760px] bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-950 text-white p-5">
        <div className="my-auto text-center space-y-4 animate-popIn">
          <div className="mx-auto w-28 h-28 rounded-3xl bg-white/10 border border-white/20 flex items-center justify-center p-2">
            <MascotFrog sizeClass="w-24 h-24" />
          </div>

          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 text-amber-300 px-3 py-1 text-[11px] font-extrabold">
              <Trophy className="w-3.5 h-3.5" />
              {lives > 0 ? 'Tantangan Selesai!' : 'Nyawa Habis!'}
            </span>
            <h2 className="font-display text-2xl font-bold mt-2">
              {lives > 0 ? `Kerja Bagus, ${studentName}!` : `Tetap Semangat, ${studentName}!`}
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              Hasil permainan siap diklaim ke profil &amp; papan peringkat kelas.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
              <p className="text-[11px] text-slate-300">Skor Didapat</p>
              <p className="font-display text-xl font-bold text-amber-400 mt-0.5">+{score}</p>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
              <p className="text-[11px] text-slate-300">Max Combo</p>
              <p className="font-display text-xl font-bold text-orange-400 mt-0.5">
                x{Math.max(1, maxCombo)}
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
              <p className="text-[11px] text-slate-300">Akurasi</p>
              <p className="font-display text-xl font-bold text-emerald-400 mt-0.5">
                {accuracyPercent}%
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => {
              playCorrectSound(soundEnabled);
              onClaimPoints(score, accuracyPercent);
            }}
            className="w-full rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-extrabold text-sm py-3.5 shadow-lg transition"
          >
            Klaim +{score} Poin ke Profil
          </button>

          <button
            type="button"
            onClick={() => startGameMode(selectedMode)}
            className="w-full rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs py-3 transition"
          >
            Main Lagi Mode Ini
          </button>
        </div>
      </div>
    );
  }

  const timerPercent = Math.max(0, Math.round((timeLeft / currentTimeLimit) * 100));

  return (
    <div className="flex flex-col justify-between min-h-[760px] bg-slate-950 text-white p-4">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              setSelectedMode(null);
            }}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 text-xs font-bold text-slate-200"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>
              {roundIndex + 1}/{totalRounds}
            </span>
          </button>

          <div className="flex items-center gap-1 rounded-full bg-slate-900 border border-slate-800 px-2.5 py-1">
            {[0, 1, 2].map((idx) => (
              <Heart
                key={idx}
                className={`w-4 h-4 transition-transform ${
                  idx < lives
                    ? 'fill-rose-500 text-rose-500 scale-100'
                    : 'text-slate-700 scale-90'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {combo >= 2 && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-400 text-slate-950 px-2 py-0.5 text-[11px] font-extrabold animate-bounce">
                <Flame className="w-3 h-3 fill-slate-950" />
                x{Math.min(4, combo)}
              </span>
            )}
            <span className="rounded-xl bg-blue-600/30 border border-blue-500/40 px-2.5 py-1 text-xs font-extrabold text-amber-300">
              {score} pts
            </span>
          </div>
        </div>

        <div className="mb-3">
          <div className="flex items-center justify-between text-[11px] font-bold mb-1">
            <span className="inline-flex items-center gap-1 text-slate-300">
              <Timer className="w-3.5 h-3.5 text-amber-400" />
              Sisa Waktu: {timeLeft} detik
            </span>
            <span className="text-emerald-400">Bonus Cepat: +{timeLeft * 5}</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                timeLeft <= 5
                  ? 'bg-rose-500'
                  : timeLeft <= 10
                  ? 'bg-amber-400'
                  : 'bg-emerald-400'
              }`}
              style={{ width: `${timerPercent}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-slate-900/90 border border-slate-800 p-2.5 mb-3.5">
          <MascotFrog sizeClass="w-16 h-16" className="shrink-0" />
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-400">
              {selectedMode === 'color-studio'
                ? 'Color Studio · DKV'
                : selectedMode === 'logic-flow'
                ? 'Alur Logika · Informatika & Math'
                : 'Sakelar Biner · 5-Bit'}
            </p>
            <p className="text-xs text-slate-200 leading-snug mt-0.5">
              {statusNote === 'good'
                ? `Mantap! Combo x${Math.min(4, combo)} aktif, pertahankan kecepatanmu!`
                : statusNote === 'bad'
                ? 'Ups, nyawa berkurang 1! Baca pembahasannya lalu bangkit di ronde berikutnya.'
                : 'Fokus dan selesaikan tantangan sebelum waktu habis!'}
            </p>
          </div>
        </div>

        {selectedMode === 'color-studio' && !roundFeedback && (
          <div className="space-y-3 animate-popIn">
            <div className="rounded-2xl bg-[#131b33] border border-slate-800 p-4">
              <p className="text-[11px] font-bold text-pink-400">
                {COLOR_ROUNDS[roundIndex].codeHint}
              </p>
              <h3 className="font-display text-base font-bold text-white mt-1 leading-snug">
                {COLOR_ROUNDS[roundIndex].prompt}
              </h3>

              {COLOR_ROUNDS[roundIndex].showTargetSwatch && (
                <div className="mt-3 flex items-center gap-3 rounded-xl bg-slate-900/90 p-2.5 border border-slate-700">
                  <div
                    className="w-12 h-12 rounded-xl border-2 border-white shadow-md shrink-0"
                    style={{ backgroundColor: COLOR_ROUNDS[roundIndex].targetHex }}
                  />
                  <div>
                    <p className="text-[11px] text-slate-400">Swatch Warna Target</p>
                    <p className="text-xs font-extrabold text-white">
                      Cocokkan kartu warna yang sama persis!
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {COLOR_ROUNDS[roundIndex].options.map((opt) => (
                <button
                  key={opt.hex}
                  type="button"
                  onClick={() => {
                    const isCorrect = opt.hex === COLOR_ROUNDS[roundIndex].targetHex;
                    handleRoundResult(
                      isCorrect,
                      isCorrect ? 'Warna Cocok!' : 'Warna Kurang Tepat!',
                      COLOR_ROUNDS[roundIndex].explanation
                    );
                  }}
                  className="rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 p-3 text-left transition active:scale-[0.98]"
                >
                  <div
                    className="w-full h-16 rounded-xl border border-white/30 mb-2 shadow-inner"
                    style={{ backgroundColor: opt.hex }}
                  />
                  <p className="text-xs font-extrabold text-white truncate">{opt.label}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {selectedMode === 'logic-flow' && !roundFeedback && (
          <div className="space-y-3 animate-popIn">
            <div className="rounded-2xl bg-[#131b33] border border-slate-800 p-4">
              <span className="inline-block rounded-full bg-amber-400/20 text-amber-300 px-2.5 py-0.5 text-[10px] font-extrabold">
                {LOGIC_FLOW_ROUNDS[roundIndex].category}
              </span>
              <h3 className="font-display text-base font-bold text-white mt-1">
                {LOGIC_FLOW_ROUNDS[roundIndex].title}
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {LOGIC_FLOW_ROUNDS[roundIndex].subtitle}
              </p>

              <div className="mt-3 space-y-1.5">
                {[0, 1, 2, 3].map((slotIdx) => {
                  const item = pickedSequence[slotIdx];
                  return (
                    <div
                      key={slotIdx}
                      className={`rounded-xl px-3 py-2 text-xs font-bold border flex items-center justify-between ${
                        item
                          ? 'bg-blue-600/30 border-blue-400 text-white'
                          : 'bg-slate-900/70 border-dashed border-slate-700 text-slate-500'
                      }`}
                    >
                      <span>
                        Langkah {slotIdx + 1}: {item ?? 'Pilih blok di bawah...'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {shuffledBlocks.map((block) => {
                const isPicked = pickedSequence.includes(block);
                return (
                  <button
                    key={block}
                    type="button"
                    disabled={isPicked}
                    onClick={() => {
                      playClickSound(soundEnabled);
                      const nextSeq = [...pickedSequence, block];
                      setPickedSequence(nextSeq);

                      if (nextSeq.length === 4) {
                        const targetSeq = LOGIC_FLOW_ROUNDS[roundIndex].correctSequence;
                        const isAllCorrect = nextSeq.every((val, i) => val === targetSeq[i]);
                        handleRoundResult(
                          isAllCorrect,
                          isAllCorrect ? 'Urutan Tepat!' : 'Urutan Belum Pas!',
                          LOGIC_FLOW_ROUNDS[roundIndex].explanation
                        );
                      }
                    }}
                    className={`rounded-xl p-2.5 text-left text-xs font-extrabold border transition ${
                      isPicked
                        ? 'bg-slate-900/40 border-slate-800 text-slate-600 cursor-not-allowed'
                        : 'bg-amber-300 hover:bg-amber-200 border-amber-400 text-slate-950 active:scale-[0.98]'
                    }`}
                  >
                    {block}
                  </button>
                );
              })}
            </div>

            {pickedSequence.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setPickedSequence([]);
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 py-2 text-xs font-bold text-slate-200"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Urutan Blok
              </button>
            )}
          </div>
        )}

        {selectedMode === 'binary-switch' && !roundFeedback && (
          <div className="space-y-3.5 animate-popIn">
            <div className="rounded-2xl bg-[#131b33] border border-slate-800 p-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-cyan-400">
                  {BINARY_ROUNDS[roundIndex].topic}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400">
                  <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                  5-Bit Register
                </span>
              </div>
              <h3 className="font-display text-base font-bold text-white mt-1 leading-snug">
                {BINARY_ROUNDS[roundIndex].prompt}
              </h3>

              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-slate-900 border border-slate-700 p-3 text-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Target Desimal</p>
                  <p className="font-display text-2xl font-bold text-amber-400 mt-0.5">
                    {BINARY_ROUNDS[roundIndex].targetValue}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-900 border border-slate-700 p-3 text-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Nilai Sakelar</p>
                  <p
                    className={`font-display text-2xl font-bold mt-0.5 ${
                      currentBinarySum === BINARY_ROUNDS[roundIndex].targetValue
                        ? 'text-emerald-400'
                        : 'text-cyan-400'
                    }`}
                  >
                    {currentBinarySum}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {BIT_WEIGHTS.map((weight, idx) => {
                const isOn = bitSwitches[idx];
                return (
                  <button
                    key={weight}
                    type="button"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      setBitSwitches((prev) =>
                        prev.map((val, i) => (i === idx ? !val : val))
                      );
                    }}
                    className={`rounded-2xl p-2.5 border-2 flex flex-col items-center justify-between min-h-[116px] transition active:scale-95 ${
                      isOn
                        ? 'bg-cyan-400 border-white text-slate-950 shadow-[0_0_18px_rgba(34,211,238,0.45)]'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <span className="text-xs font-extrabold">{weight}</span>
                    <span
                      className={`w-8 h-8 rounded-xl flex items-center justify-center font-display text-lg font-bold ${
                        isOn ? 'bg-slate-950 text-cyan-300' : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {isOn ? '1' : '0'}
                    </span>
                    <span className="text-[10px] font-extrabold">{isOn ? 'ON' : 'OFF'}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                const targetVal = BINARY_ROUNDS[roundIndex].targetValue;
                const isCorrect = currentBinarySum === targetVal;
                handleRoundResult(
                  isCorrect,
                  isCorrect
                    ? 'Konversi Biner Tepat!'
                    : `Total Masih ${currentBinarySum} (Target ${targetVal})`,
                  BINARY_ROUNDS[roundIndex].explanation
                );
              }}
              className="w-full rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 font-extrabold text-sm py-3 shadow-lg transition"
            >
              Kunci Jawaban Biner ({bitSwitches.map((b) => (b ? '1' : '0')).join('')})
            </button>
          </div>
        )}

        {roundFeedback && (
          <div className="space-y-3 animate-popIn">
            <div
              className={`rounded-2xl p-4 text-center shadow-lg ${
                roundFeedback.isCorrect
                  ? 'bg-emerald-400 text-slate-950'
                  : 'bg-rose-500 text-white'
              }`}
            >
              <div className="flex items-center justify-center gap-1.5">
                {roundFeedback.isCorrect ? (
                  <CheckCircle2 className="w-6 h-6" />
                ) : (
                  <XCircle className="w-6 h-6" />
                )}
                <h3 className="font-display text-xl font-bold">{roundFeedback.title}</h3>
              </div>

              {roundFeedback.isCorrect ? (
                <p className="text-xs font-extrabold mt-1">
                  +{roundFeedback.totalEarned} poin (Dasar {roundFeedback.basePoints} + Cepat{' '}
                  {roundFeedback.speedBonus}) × {roundFeedback.multiplier}
                </p>
              ) : (
                <p className="text-xs font-semibold mt-1 opacity-95">
                  Combo di-reset · Sisa nyawa: {lives} hati
                </p>
              )}
            </div>

            <div className="rounded-2xl bg-[#131b33] border border-slate-800 p-4">
              <p className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-400 mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                Pembahasan Ronde
              </p>
              <p className="text-xs text-slate-100 leading-relaxed">{roundFeedback.explanation}</p>
            </div>
          </div>
        )}
      </div>

      <div className="pt-3">
        {roundFeedback ? (
          <button
            type="button"
            onClick={handleNextRound}
            className="w-full rounded-2xl bg-orange-500 hover:bg-orange-400 text-white font-extrabold text-sm py-3 shadow-lg transition"
          >
            {lives <= 0 || roundIndex + 1 >= totalRounds
              ? 'Lihat Ringkasan & Klaim Poin'
              : `Lanjut Ronde ${roundIndex + 2} / ${totalRounds}`}
          </button>
        ) : (
          <p className="text-center text-[11px] text-slate-400">
            Selesaikan tantangan cepat untuk menjaga streak combo!
          </p>
        )}
      </div>
    </div>
  );
};