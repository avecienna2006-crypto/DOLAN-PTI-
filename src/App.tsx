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
import { LandingScreen } from './components/LandingScreen';
import { StudentDashboard } from './components/StudentDashboard';
import { ArenaQuizScreen } from './components/ArenaQuizScreen';
import { PracticeFlowScreen } from './components/PracticeFlowScreen';
import { MascotFrog } from './components/MascotFrog';
import {
  INITIAL_LEADERBOARD,
  LeaderboardEntry,
  PRACTICE_MODULES,
  PracticeModule,
} from './data/questions';
import {
  playClickSound,
  playCorrectSound,
  playWrongSound,
  startBgm,
  stopBgm,
} from './utils/sound';

type ScreenMode = 'landing' | 'dashboard' | 'arena' | 'minigames' | 'practice';
type MiniGameMode = 'color-studio' | 'logic-flow' | 'binary-switch';

export function App() {
  const [screen, setScreen] = useState<ScreenMode>('landing');
  const [activeTab, setActiveTab] = useState<'beranda' | 'latihan' | 'peringkat' | 'profil'>('beranda');
  const [studentName, setStudentName] = useState('RASA');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [classLabel] = useState('XI DKV · SMK Nurul Huda');
  const [points, setPoints] = useState(0);
  const [accuracy, setAccuracy] = useState(0);
  const [streakDays, setStreakDays] = useState(0);
  const [moduleProgress, setModuleProgress] = useState<Record<string, number>>({});
  const [bestScores, setBestScores] = useState<Record<string, number>>({});
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(INITIAL_LEADERBOARD);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(true);

  const [activeModule, setActiveModule] = useState<PracticeModule>(PRACTICE_MODULES[0]);
  const [practiceLaunchModule, setPracticeLaunchModule] = useState<PracticeModule | null>(null);
  const [showInfoModal, setShowInfoModal] = useState<'settings' | 'about' | null>(null);

  useEffect(() => {
    if (musicEnabled) {
      startBgm(true);
    } else {
      stopBgm();
    }
    return () => {
      stopBgm();
    };
  }, [musicEnabled]);

  const ensureAudioStarted = () => {
    if (musicEnabled) startBgm(true);
  };

  const handleToggleMusic = () => {
    setMusicEnabled((prev) => {
      const next = !prev;
      if (next) startBgm(true);
      else stopBgm();
      return next;
    });
  };

  const handleQuickNav = (tab: 'beranda' | 'latihan' | 'peringkat') => {
    ensureAudioStarted();
    playClickSound(soundEnabled);
    if (tab === 'latihan') {
      setPracticeLaunchModule(null);
      setScreen('practice');
      return;
    }
    setActiveTab(tab);
    setScreen('dashboard');
  };

  const handleDashboardTabChange = (tab: 'beranda' | 'latihan' | 'peringkat' | 'profil') => {
    playClickSound(soundEnabled);
    if (tab === 'latihan') {
      setPracticeLaunchModule(null);
      setScreen('practice');
      return;
    }
    setActiveTab(tab);
    setScreen('dashboard');
  };

  const handleStartLiveArena = (_roomCode: string, nickname: string) => {
    ensureAudioStarted();
    playClickSound(soundEnabled);
    if (nickname.trim()) setStudentName(nickname.trim());
    setActiveModule(PRACTICE_MODULES[0]);
    setScreen('arena');
  };

  const handleStartModule = (mod: PracticeModule) => {
    ensureAudioStarted();
    playClickSound(soundEnabled);
    setPracticeLaunchModule(mod);
    setScreen('practice');
  };

  const updateLeaderboardScore = (newTotalPoints: number, newAccuracy: number) => {
    setLeaderboard((prev) => {
      const updated = prev.map((entry) =>
        entry.isCurrentUser
          ? {
              ...entry,
              name: `${studentName} (Kamu)`,
              points: newTotalPoints,
              accuracy: `${newAccuracy}%`,
            }
          : entry
      );
      return [...updated].sort((a, b) => b.points - a.points);
    });
  };

  const handleFinishSession = (
    moduleId: string,
    finalPoints: number,
    answeredCount: number,
    correctCount: number
  ) => {
    setPoints(finalPoints);
    let updatedAcc = accuracy;
    if (answeredCount > 0) {
      const sessionAcc = Math.round((correctCount / answeredCount) * 100);
      updatedAcc = accuracy === 0 ? sessionAcc : Math.round((accuracy + sessionAcc) / 2);
      setAccuracy(updatedAcc);
      setStreakDays(1);
    }
    setModuleProgress((prev) => ({
      ...prev,
      [moduleId]: Math.max(prev[moduleId] ?? 0, answeredCount),
    }));

    updateLeaderboardScore(finalPoints, updatedAcc);
    setScreen('dashboard');
  };

  const handleSavePracticeProgress = (
    moduleId: string,
    answeredCount: number,
    correctCount: number,
    earnedPoints: number,
    scorePercent: number
  ) => {
    const newTotalPoints = points + earnedPoints;
    const sessionAcc = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
    const updatedAcc =
      answeredCount > 0
        ? accuracy === 0
          ? sessionAcc
          : Math.round((accuracy + sessionAcc) / 2)
        : accuracy;

    setPoints(newTotalPoints);
    setAccuracy(updatedAcc);
    if (earnedPoints > 0) {
      setStreakDays((prev) => Math.max(1, prev));
    }

    setModuleProgress((prev) => ({
      ...prev,
      [moduleId]: Math.max(prev[moduleId] ?? 0, answeredCount),
    }));

    setBestScores((prev) => ({
      ...prev,
      [moduleId]: Math.max(prev[moduleId] ?? 0, scorePercent),
    }));

    updateLeaderboardScore(newTotalPoints, updatedAcc);
  };

  const handleClaimMiniGamePoints = (earnedPoints: number, sessionAccuracy: number) => {
    const newTotalPoints = points + earnedPoints;
    const updatedAcc =
      sessionAccuracy > 0
        ? accuracy === 0
          ? sessionAccuracy
          : Math.round((accuracy + sessionAccuracy) / 2)
        : accuracy;

    setPoints(newTotalPoints);
    setAccuracy(updatedAcc);
    if (earnedPoints > 0) {
      setStreakDays((prev) => Math.max(1, prev));
    }
    updateLeaderboardScore(newTotalPoints, updatedAcc);
    setActiveTab('beranda');
    setScreen('dashboard');
  };

  const rankPosition = Math.max(
    1,
    leaderboard.findIndex((item) => item.isCurrentUser) + 1
  );

  return (
    <div
      onClick={ensureAudioStarted}
      className="min-h-screen w-full bg-slate-900 flex items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full max-w-[420px] min-h-screen sm:min-h-[760px] sm:rounded-[34px] overflow-hidden bg-white shadow-2xl border border-slate-800/40 relative">
        {screen === 'landing' && (
          <LandingScreen
            musicEnabled={musicEnabled}
            onToggleMusic={handleToggleMusic}
            onStart={() => {
              ensureAudioStarted();
              playClickSound(soundEnabled);
              setScreen('dashboard');
            }}
            onOpenSettings={() => {
              ensureAudioStarted();
              playClickSound(soundEnabled);
              setShowInfoModal('settings');
            }}
            onOpenAbout={() => {
              ensureAudioStarted();
              playClickSound(soundEnabled);
              setShowInfoModal('about');
            }}
            onQuickNav={handleQuickNav}
          />
        )}

        {screen === 'dashboard' && (
          <StudentDashboard
            studentName={studentName}
            avatarUrl={avatarUrl}
            classLabel={classLabel}
            points={points}
            accuracy={accuracy}
            streakDays={streakDays}
            rankPosition={rankPosition}
            leaderboard={leaderboard}
            moduleProgress={moduleProgress}
            bestScores={bestScores}
            soundEnabled={soundEnabled}
            musicEnabled={musicEnabled}
            onToggleSound={() => setSoundEnabled((prev) => !prev)}
            onToggleMusic={handleToggleMusic}
            onChangeName={setStudentName}
            onChangeAvatar={setAvatarUrl}
            onStartLiveArena={handleStartLiveArena}
            onStartModule={handleStartModule}
            onOpenMiniGames={() => {
              ensureAudioStarted();
              playClickSound(soundEnabled);
              setScreen('minigames');
            }}
            onBackToLanding={() => {
              playClickSound(soundEnabled);
              setScreen('landing');
            }}
            activeTab={activeTab}
            onTabChange={handleDashboardTabChange}
          />
        )}

        {screen === 'practice' && (
          <PracticeFlowScreen
            studentName={studentName}
            initialModule={practiceLaunchModule}
            moduleProgress={moduleProgress}
            bestScores={bestScores}
            soundEnabled={soundEnabled}
            onSaveProgress={handleSavePracticeProgress}
            onGoToLeaderboard={() => {
              setActiveTab('peringkat');
              setScreen('dashboard');
            }}
            onExitToDashboard={() => {
              setActiveTab('beranda');
              setScreen('dashboard');
            }}
          />
        )}

        {screen === 'minigames' && (
          <MiniGameSection
            studentName={studentName}
            soundEnabled={soundEnabled}
            onClaimPoints={handleClaimMiniGamePoints}
            onClose={() => {
              playClickSound(soundEnabled);
              setScreen('dashboard');
            }}
          />
        )}

        {screen === 'arena' && (
          <ArenaQuizScreen
            moduleId={activeModule.id}
            moduleTitle={activeModule.title}
            questions={activeModule.questions}
            playerName={studentName}
            initialPoints={points}
            soundEnabled={soundEnabled}
            onFinishSession={handleFinishSession}
            onExitArena={() => setScreen('dashboard')}
          />
        )}

        {showInfoModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-xs rounded-3xl bg-white p-5 shadow-2xl border border-slate-200 animate-popIn">
              {showInfoModal === 'settings' ? (
                <>
                  <h3 className="font-display text-xl font-bold text-slate-900">Pengaturan</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Atur backsound musik dan efek suara aplikasi DOLAN PTI.
                  </p>
                  <div className="mt-4 space-y-2.5">
                    <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-3 border border-slate-200">
                      <span className="text-xs font-extrabold text-slate-800">Backsound Musik</span>
                      <button
                        type="button"
                        onClick={handleToggleMusic}
                        className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                          musicEnabled
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {musicEnabled ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </div>

                    <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-3 border border-slate-200">
                      <span className="text-xs font-extrabold text-slate-800">Efek Suara Tombol</span>
                      <button
                        type="button"
                        onClick={() => setSoundEnabled((s) => !s)}
                        className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                          soundEnabled
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {soundEnabled ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <h3 className="font-display text-xl font-bold text-slate-900">Tentang DOLAN PTI</h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    <strong>DOLAN PTI</strong> (Digital Olah Logika Ajar Nusantara) untuk{' '}
                    <strong>SMK Nurul Huda · Kelas XI DKV</strong>, dikembangkan oleh Pendidikan
                    Teknologi Informasi · Universitas Nurul Huda.
                  </p>
                </>
              )}

              <button
                type="button"
                onClick={() => setShowInfoModal(null)}
                className="mt-5 w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs py-2.5"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface MiniGameSectionProps {
  studentName: string;
  soundEnabled: boolean;
  onClaimPoints: (earnedPoints: number, accuracyPercent: number) => void;
  onClose: () => void;
}

const BIT_WEIGHTS = [16, 8, 4, 2, 1];

const COLOR_ROUNDS = [
  {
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
    explanation: 'Nilai Blue = 235 dominan pada RGB(37, 99, 235), menghasilkan biru cerah #2563EB.',
    timeLimit: 18,
  },
  {
    prompt: 'Pilih warna komplementer dari Biru (#2563EB) pada roda warna!',
    codeHint: 'Komplementer Biru -> Kontras Hangat Maksimal',
    targetHex: '#F97316',
    showTargetSwatch: false,
    options: [
      { label: 'Oranye (#F97316)', hex: '#F97316' },
      { label: 'Ungu (#7C3AED)', hex: '#7C3AED' },
      { label: 'Cyan (#06B6D4)', hex: '#06B6D4' },
      { label: 'Hijau Tua (#15803D)', hex: '#15803D' },
    ],
    explanation: 'Pasangan komplementer biru adalah oranye (#F97316) untuk kontras maksimal.',
    timeLimit: 18,
  },
  {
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
    explanation: 'Campuran penuh Magenta dan Yellow menghasilkan warna Merah.',
    timeLimit: 18,
  },
];

const LOGIC_FLOW_ROUNDS = [
  {
    category: 'Produksi DKV',
    title: 'Alur Produksi Poster Siap Cetak',
    subtitle: 'Ketuk blok secara berurutan dari tahap 1 sampai tahap 4',
    correctSequence: [
      '1. Riset Brief & Sketsa',
      '2. Layout Desain (CMYK 300dpi)',
      '3. Proofing & Revisi Klien',
      '4. Ekspor PDF & Cetak Offset',
    ],
    explanation: 'Produksi cetak dimulai dari brief/sketsa, desain CMYK 300 dpi, proofing, lalu cetak.',
    timeLimit: 25,
  },
  {
    category: 'Algoritma',
    title: 'Algoritma Menghitung Luas Persegi Panjang',
    subtitle: 'Susun urutan langkah program dari awal sampai selesai',
    correctSequence: [
      'Mulai Program',
      'Input Panjang & Lebar',
      'Hitung Luas = P × L',
      'Tampilkan Hasil Luas',
    ],
    explanation: 'Alur sekuensial mengikuti pola: Mulai -> Input -> Proses -> Output.',
    timeLimit: 22,
  },
];

const BINARY_ROUNDS = [
  {
    topic: 'Konversi Dasar 5-Bit',
    prompt: 'Nyalakan sakelar bit agar total desimalnya tepat bernilai 13!',
    targetValue: 13,
    explanation: '13 = 8 + 4 + 1 -> Bit aktif: [0, 1, 1, 0, 1] (biner 01101).',
    timeLimit: 22,
  },
  {
    topic: 'Konversi Dasar 5-Bit',
    prompt: 'Bentuk bilangan desimal 21 menggunakan sakelar 16, 8, 4, 2, 1!',
    targetValue: 21,
    explanation: '21 = 16 + 4 + 1 -> Bit aktif: [1, 0, 1, 0, 1] (biner 10101).',
    timeLimit: 22,
  },
  {
    topic: 'Logika Biner',
    prompt: 'Bentuk nilai desimal 10 (setara biner 01010)!',
    targetValue: 10,
    explanation: '10 = 8 + 2 -> Nyalakan sakelar 8 dan 2.',
    timeLimit: 20,
  },
];

const MiniGameSection: React.FC<MiniGameSectionProps> = ({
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
  const [isGameOver, setIsGameOver] = useState(false);
  const [pickedSequence, setPickedSequence] = useState<string[]>([]);
  const [bitSwitches, setBitSwitches] = useState<boolean[]>([false, false, false, false, false]);
  const [roundFeedback, setRoundFeedback] = useState<{
    isCorrect: boolean;
    title: string;
    totalEarned: number;
    explanation: string;
  } | null>(null);

  const totalRounds =
    selectedMode === 'color-studio'
      ? COLOR_ROUNDS.length
      : selectedMode === 'logic-flow'
      ? LOGIC_FLOW_ROUNDS.length
      : selectedMode === 'binary-switch'
      ? BINARY_ROUNDS.length
      : 0;

  const currentTimeLimit =
    selectedMode === 'color-studio'
      ? COLOR_ROUNDS[roundIndex]?.timeLimit ?? 18
      : selectedMode === 'logic-flow'
      ? LOGIC_FLOW_ROUNDS[roundIndex]?.timeLimit ?? 22
      : BINARY_ROUNDS[roundIndex]?.timeLimit ?? 20;

  const shuffledBlocks = useMemo(() => {
    if (selectedMode !== 'logic-flow') return [];
    const seq = LOGIC_FLOW_ROUNDS[roundIndex]?.correctSequence ?? [];
    return seq.length === 4 ? [seq[2], seq[0], seq[3], seq[1]] : [...seq].reverse();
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
    setIsGameOver(false);
    setRoundFeedback(null);
    setPickedSequence([]);
    setBitSwitches([false, false, false, false, false]);
    setTimeLeft(20);
  };

  useEffect(() => {
    if (!selectedMode) return;
    setTimeLeft(currentTimeLimit);
    setPickedSequence([]);
    setBitSwitches([false, false, false, false, false]);
  }, [selectedMode, roundIndex, currentTimeLimit]);

  const handleRoundResult = (isCorrect: boolean, title: string, explanation: string) => {
    setTotalPlayed((p) => p + 1);
    if (isCorrect) {
      const nextCombo = combo + 1;
      const multiplier = Math.min(4, nextCombo);
      const earned = (100 + Math.max(10, timeLeft * 5)) * multiplier;
      playCorrectSound(soundEnabled);
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      setCorrectRounds((c) => c + 1);
      setScore((s) => s + earned);
      setRoundFeedback({ isCorrect: true, title, totalEarned: earned, explanation });
    } else {
      playWrongSound(soundEnabled);
      setCombo(0);
      setLives((l) => Math.max(0, l - 1));
      setRoundFeedback({ isCorrect: false, title, totalEarned: 0, explanation });
    }
  };

  useEffect(() => {
    if (!selectedMode || roundFeedback || isGameOver) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          handleRoundResult(false, 'Waktu Habis!', 'Coba jawab lebih cepat pada ronde berikutnya.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMode, roundIndex, roundFeedback, isGameOver]);

  if (!selectedMode) {
    return (
      <div className="flex flex-col min-h-[760px] bg-gradient-to-b from-blue-600 via-indigo-600 to-slate-900 text-white p-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3 py-2 text-xs font-extrabold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali</span>
          </button>
          <span className="rounded-full bg-amber-400/20 px-3 py-1 text-[11px] font-extrabold text-amber-200">
            MINI-GAME · XI DKV
          </span>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-3xl bg-white/10 border border-white/20 p-3.5">
          <MascotFrog sizeClass="w-20 h-20" className="shrink-0" />
          <div>
            <h2 className="font-display text-lg font-bold">Zona Mini-Game DOLAN PTI</h2>
            <p className="text-xs text-blue-100 mt-1">
              Kumpulkan skor &amp; klaim ke profil <strong>{studentName}</strong>.
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-3 flex-1">
          <button
            type="button"
            onClick={() => startGameMode('color-studio')}
            className="w-full text-left rounded-3xl bg-white text-slate-900 p-4 shadow-lg flex items-center gap-3.5"
          >
            <div className="w-12 h-12 rounded-2xl bg-pink-600 text-white flex items-center justify-center shrink-0">
              <Palette className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold">Color Studio (DKV)</h3>
              <p className="text-xs text-slate-500">Tebak kode RGB, CMYK, &amp; warna komplementer.</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => startGameMode('logic-flow')}
            className="w-full text-left rounded-3xl bg-white text-slate-900 p-4 shadow-lg flex items-center gap-3.5"
          >
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold">Alur Logika</h3>
              <p className="text-xs text-slate-500">Susun tahapan alur desain &amp; algoritma.</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => startGameMode('binary-switch')}
            className="w-full text-left rounded-3xl bg-white text-slate-900 p-4 shadow-lg flex items-center gap-3.5"
          >
            <div className="w-12 h-12 rounded-2xl bg-cyan-600 text-white flex items-center justify-center shrink-0">
              <Binary className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold">Sakelar Biner</h3>
              <p className="text-xs text-slate-500">Atur sakelar bit 16 · 8 · 4 · 2 · 1 sesuai target.</p>
            </div>
          </button>
        </div>
      </div>
    );
  }

  if (isGameOver) {
    const accuracyPercent = totalPlayed > 0 ? Math.round((correctRounds / totalPlayed) * 100) : 0;
    return (
      <div className="flex flex-col justify-between min-h-[760px] bg-slate-950 text-white p-5">
        <div className="my-auto text-center space-y-4">
          <Trophy className="w-12 h-12 text-amber-400 mx-auto" />
          <h2 className="font-display text-2xl font-bold">Selesai, {studentName}!</h2>
          <p className="text-sm text-amber-300 font-extrabold">
            +{score} poin · Max Combo x{Math.max(1, maxCombo)} · Akurasi {accuracyPercent}%
          </p>
        </div>
        <button
          type="button"
          onClick={() => onClaimPoints(score, accuracyPercent)}
          className="w-full rounded-2xl bg-amber-400 text-slate-950 font-extrabold text-sm py-3.5"
        >
          Klaim +{score} Poin ke Profil
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-between min-h-[760px] bg-slate-950 text-white p-4">
      <div>
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={() => setSelectedMode(null)}
            className="rounded-xl bg-slate-800 px-2.5 py-1.5 text-xs font-bold"
          >
            ← {roundIndex + 1}/{totalRounds}
          </button>
          <div className="flex items-center gap-1">
            {[0, 1, 2].map((i) => (
              <Heart
                key={i}
                className={`w-4 h-4 ${i < lives ? 'fill-rose-500 text-rose-500' : 'text-slate-700'}`}
              />
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            {combo >= 2 && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-400 text-slate-950 px-2 py-0.5 text-[11px] font-extrabold">
                <Flame className="w-3 h-3" /> x{Math.min(4, combo)}
              </span>
            )}
            <span className="text-xs font-extrabold text-amber-300">{score} pts</span>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-300 mb-3">
          <span className="inline-flex items-center gap-1">
            <Timer className="w-3.5 h-3.5 text-amber-400" /> {timeLeft}s
          </span>
          <span className="inline-flex items-center gap-1 text-cyan-400">
            <Cpu className="w-3.5 h-3.5" /> Mode Interaktif
          </span>
        </div>

        {selectedMode === 'color-studio' && !roundFeedback && (
          <div className="space-y-3">
            <div className="rounded-2xl bg-slate-900 p-4 border border-slate-800">
              <p className="text-xs text-pink-400 font-bold">{COLOR_ROUNDS[roundIndex].codeHint}</p>
              <h3 className="text-base font-bold mt-1">{COLOR_ROUNDS[roundIndex].prompt}</h3>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {COLOR_ROUNDS[roundIndex].options.map((opt) => (
                <button
                  key={opt.hex}
                  type="button"
                  onClick={() =>
                    handleRoundResult(
                      opt.hex === COLOR_ROUNDS[roundIndex].targetHex,
                      opt.hex === COLOR_ROUNDS[roundIndex].targetHex ? 'Warna Cocok!' : 'Kurang Tepat!',
                      COLOR_ROUNDS[roundIndex].explanation
                    )
                  }
                  className="rounded-2xl bg-slate-900 border border-slate-700 p-3 text-left"
                >
                  <div className="w-full h-14 rounded-xl mb-2" style={{ backgroundColor: opt.hex }} />
                  <p className="text-xs font-bold">{opt.label}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {selectedMode === 'logic-flow' && !roundFeedback && (
          <div className="space-y-3">
            <div className="rounded-2xl bg-slate-900 p-4 border border-slate-800">
              <h3 className="text-base font-bold">{LOGIC_FLOW_ROUNDS[roundIndex].title}</h3>
              <div className="mt-2 space-y-1.5">
                {[0, 1, 2, 3].map((slot) => (
                  <div key={slot} className="rounded-xl bg-slate-800 px-3 py-2 text-xs">
                    {slot + 1}. {pickedSequence[slot] ?? 'Pilih blok...'}
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {shuffledBlocks.map((block) => (
                <button
                  key={block}
                  type="button"
                  disabled={pickedSequence.includes(block)}
                  onClick={() => {
                    const next = [...pickedSequence, block];
                    setPickedSequence(next);
                    if (next.length === 4) {
                      const ok = next.every(
                        (v, i) => v === LOGIC_FLOW_ROUNDS[roundIndex].correctSequence[i]
                      );
                      handleRoundResult(
                        ok,
                        ok ? 'Urutan Tepat!' : 'Urutan Belum Pas!',
                        LOGIC_FLOW_ROUNDS[roundIndex].explanation
                      );
                    }
                  }}
                  className="rounded-xl bg-amber-300 text-slate-950 p-2.5 text-xs font-extrabold disabled:opacity-30"
                >
                  {block}
                </button>
              ))}
            </div>
            {pickedSequence.length > 0 && (
              <button
                type="button"
                onClick={() => setPickedSequence([])}
                className="w-full rounded-xl bg-slate-800 py-2 text-xs font-bold inline-flex items-center justify-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            )}
          </div>
        )}

        {selectedMode === 'binary-switch' && !roundFeedback && (
          <div className="space-y-3">
            <div className="rounded-2xl bg-slate-900 p-4 border border-slate-800">
              <h3 className="text-base font-bold">{BINARY_ROUNDS[roundIndex].prompt}</h3>
              <p className="text-xs text-amber-400 font-bold mt-2">
                Target: {BINARY_ROUNDS[roundIndex].targetValue} · Saat ini: {currentBinarySum}
              </p>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {BIT_WEIGHTS.map((w, idx) => (
                <button
                  key={w}
                  type="button"
                  onClick={() =>
                    setBitSwitches((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                  }
                  className={`rounded-2xl p-3 border text-center font-bold ${
                    bitSwitches[idx]
                      ? 'bg-cyan-400 text-slate-950 border-white'
                      : 'bg-slate-900 text-slate-300 border-slate-700'
                  }`}
                >
                  <div className="text-xs">{w}</div>
                  <div className="text-lg my-1">{bitSwitches[idx] ? '1' : '0'}</div>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                handleRoundResult(
                  currentBinarySum === BINARY_ROUNDS[roundIndex].targetValue,
                  currentBinarySum === BINARY_ROUNDS[roundIndex].targetValue
                    ? 'Biner Tepat!'
                    : 'Belum Pas!',
                  BINARY_ROUNDS[roundIndex].explanation
                )
              }
              className="w-full rounded-2xl bg-cyan-400 text-slate-950 font-extrabold text-sm py-3"
            >
              Periksa Biner
            </button>
          </div>
        )}

        {roundFeedback && (
          <div className="space-y-3">
            <div
              className={`rounded-2xl p-4 text-center ${
                roundFeedback.isCorrect ? 'bg-emerald-400 text-slate-950' : 'bg-rose-500 text-white'
              }`}
            >
              <div className="flex items-center justify-center gap-1.5 font-bold text-lg">
                {roundFeedback.isCorrect ? <CheckCircle2 /> : <XCircle />}
                <span>{roundFeedback.title}</span>
              </div>
              {roundFeedback.isCorrect && (
                <p className="text-xs font-extrabold mt-1">+{roundFeedback.totalEarned} poin</p>
              )}
            </div>
            <div className="rounded-2xl bg-slate-900 p-3.5 border border-slate-800 text-xs">
              <p className="font-bold text-amber-400 inline-flex items-center gap-1 mb-1">
                <Sparkles className="w-3.5 h-3.5" /> Pembahasan
              </p>
              <p className="text-slate-200">{roundFeedback.explanation}</p>
            </div>
          </div>
        )}
      </div>

      {roundFeedback && (
        <button
          type="button"
          onClick={() => {
            if (lives <= 0 || roundIndex + 1 >= totalRounds) {
              setIsGameOver(true);
              setRoundFeedback(null);
            } else {
              setRoundFeedback(null);
              setRoundIndex((i) => i + 1);
            }
          }}
          className="w-full rounded-2xl bg-orange-500 text-white font-extrabold text-sm py-3"
        >
          Lanjut
        </button>
      )}
    </div>
  );
};

export default App;