import { FormEvent, useEffect, useState } from 'react';
import { ArrowLeft, KeyRound, School, UserRound } from 'lucide-react';
import { LandingScreen } from './components/LandingScreen';
import { StudentDashboard } from './components/StudentDashboard';
import { ArenaQuizScreen } from './components/ArenaQuizScreen';
import {
  INITIAL_LEADERBOARD,
  LeaderboardEntry,
  PRACTICE_MODULES,
  PracticeModule,
} from './data/questions';
import { playClickSound, startBgm, stopBgm } from './utils/sound';

type ScreenMode = 'landing' | 'login' | 'dashboard' | 'arena';
type Tab = 'beranda' | 'latihan' | 'peringkat' | 'profil';

type DataSiswa = {
  nama: string;
  kelas: string;
};

const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/$/, '');

export function App() {
  const [screen, setScreen] = useState<ScreenMode>('landing');
  const [activeTab, setActiveTab] = useState<Tab>('beranda');

  const [studentName, setStudentName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [classLabel, setClassLabel] = useState('');
  const [studentToken, setStudentToken] = useState('');

  const [kodeKelas, setKodeKelas] = useState('');
  const [nis, setNis] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [points, setPoints] = useState(0);
  const [accuracy, setAccuracy] = useState(0);
  const [streakDays, setStreakDays] = useState(0);
  const [moduleProgress, setModuleProgress] = useState<Record<string, number>>(
    {}
  );
  const [bestScores, setBestScores] = useState<Record<string, number>>({});
  const [leaderboard, setLeaderboard] =
    useState<LeaderboardEntry[]>(INITIAL_LEADERBOARD);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(true);

  const [activeModule, setActiveModule] = useState<PracticeModule>(
    PRACTICE_MODULES[0]
  );
  const [showInfoModal, setShowInfoModal] = useState<
    'settings' | 'about' | null
  >(null);

  useEffect(() => {
    if (musicEnabled) {
      startBgm(true);
    } else {
      stopBgm();
    }

    return () => stopBgm();
  }, [musicEnabled]);

  const ensureAudioStarted = () => {
    if (musicEnabled) startBgm(true);
  };

  const handleToggleMusic = () => {
    setMusicEnabled((previous) => {
      const next = !previous;
      if (next) startBgm(true);
      else stopBgm();
      return next;
    });
  };

  const handleStudentLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError('');
    setLoginLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/mobile/masuk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kodeKelas: kodeKelas.trim(),
          nis: nis.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.data?.token || !result.data?.siswa) {
        throw new Error(result.pesan || 'Kode kelas atau NIS tidak cocok.');
      }

      const siswa = result.data.siswa as DataSiswa;
      const token = result.data.token as string;

      setStudentName(siswa.nama);
      setClassLabel(siswa.kelas);
      setStudentToken(token);
      localStorage.setItem('dolan_siswa_token', token);
      localStorage.setItem(
        'dolan_siswa',
        JSON.stringify({ nama: siswa.nama, kelas: siswa.kelas })
      );

      setScreen('dashboard');
      setActiveTab('beranda');
    } catch (error) {
      setLoginError(
        error instanceof Error
          ? error.message
          : 'API tidak dapat dihubungi. Pastikan API DOLAN sedang berjalan.'
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const handleQuickNav = (
    tab: 'beranda' | 'latihan' | 'peringkat'
  ) => {
    if (!studentToken) {
      setScreen('login');
      return;
    }

    ensureAudioStarted();
    playClickSound(soundEnabled);
    setActiveTab(tab);
    setScreen('dashboard');
  };

  const handleStartLiveArena = (_roomCode: string, nickname: string) => {
    ensureAudioStarted();
    playClickSound(soundEnabled);

    if (nickname.trim()) {
      setStudentName(nickname.trim());
    }

    setActiveModule(PRACTICE_MODULES[0]);
    setScreen('arena');
  };

  const handleStartModule = (module: PracticeModule) => {
    ensureAudioStarted();
    playClickSound(soundEnabled);
    setActiveModule(module);
    setScreen('arena');
  };

  const handleFinishSession = (
    moduleId: string,
    finalPoints: number,
    answeredCount: number,
    correctCount: number
  ) => {
    setPoints(finalPoints);

    setModuleProgress((previous) => ({
      ...previous,
      [moduleId]: Math.max(previous[moduleId] ?? 0, answeredCount),
    }));

    setBestScores((previous) => ({
      ...previous,
      [moduleId]: Math.max(previous[moduleId] ?? 0, finalPoints),
    }));

    if (answeredCount > 0) {
      const sessionAccuracy = Math.round(
        (correctCount / answeredCount) * 100
      );

      setAccuracy((previous) =>
        previous === 0
          ? sessionAccuracy
          : Math.round((previous + sessionAccuracy) / 2)
      );
      setStreakDays(1);
    }

    setLeaderboard((previous) =>
      previous
        .map((entry) =>
          entry.isCurrentUser
            ? {
                ...entry,
                name: `${studentName} (Kamu)`,
                points: finalPoints,
                accuracy: `${
                  answeredCount > 0
                    ? Math.round((correctCount / answeredCount) * 100)
                    : accuracy
                }%`,
              }
            : entry
        )
        .sort((a, b) => b.points - a.points)
    );

    setScreen('dashboard');
    setActiveTab('latihan');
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
              setScreen(studentToken ? 'dashboard' : 'login');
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

        {screen === 'login' && (
          <div className="absolute inset-0 z-30 grid place-items-center bg-gradient-to-b from-blue-600 via-sky-400 to-sky-100 p-5">
            <form
              onSubmit={handleStudentLogin}
              className="w-full max-w-sm rounded-3xl border border-white/70 bg-white p-6 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setScreen('landing')}
                className="mb-4 inline-flex items-center gap-1 text-sm font-bold text-blue-700"
              >
                <ArrowLeft size={17} />
                Kembali
              </button>

              <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
                <UserRound />
              </div>

              <h1 className="text-2xl font-black text-slate-900">
                Masuk sebagai siswa
              </h1>
              <p className="mb-5 mt-1 text-sm text-slate-600">
                Gunakan data kelas yang diberikan guru.
              </p>

              <label className="mb-1 block text-sm font-bold text-slate-700">
                Kode kelas
              </label>
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-slate-300 px-3">
                <School size={18} className="text-slate-400" />
                <input
                  required
                  value={kodeKelas}
                  onChange={(event) =>
                    setKodeKelas(event.target.value.toUpperCase())
                  }
                  placeholder="Contoh: KLS-7Q2"
                  className="w-full py-3 outline-none"
                />
              </div>

              <label className="mb-1 block text-sm font-bold text-slate-700">
                NIS
              </label>
              <div className="mb-3 flex items-center gap-2 rounded-xl border border-slate-300 px-3">
                <KeyRound size={18} className="text-slate-400" />
                <input
                  required
                  value={nis}
                  onChange={(event) => setNis(event.target.value)}
                  placeholder="Masukkan NIS dari guru"
                  className="w-full py-3 outline-none"
                />
              </div>

              {loginError && (
                <p
                  role="alert"
                  className="mb-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700"
                >
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full rounded-xl bg-blue-600 py-3 font-extrabold text-white shadow-lg disabled:opacity-60"
              >
                {loginLoading ? 'Memeriksa…' : 'Masuk dan mulai'}
              </button>

              <p className="mt-3 text-center text-xs text-slate-500">
                Akun siswa diperiksa melalui API DOLAN.
              </p>
            </form>
          </div>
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
            onToggleSound={() =>
              setSoundEnabled((previous) => !previous)
            }
            onToggleMusic={handleToggleMusic}
            onChangeName={setStudentName}
            onChangeAvatar={setAvatarUrl}
            onStartLiveArena={handleStartLiveArena}
            onStartModule={handleStartModule}
            onOpenMiniGames={() => {
              setActiveTab('latihan');
              setScreen('dashboard');
            }}
            onBackToLanding={() => {
              playClickSound(soundEnabled);
              setScreen('landing');
            }}
            activeTab={activeTab}
            onTabChange={setActiveTab}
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
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    Pengaturan
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Atur backsound musik dan efek suara aplikasi DOLAN PTI.
                  </p>
                  <div className="mt-4 space-y-2.5">
                    <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-3 border border-slate-200">
                      <span className="text-xs font-extrabold text-slate-800">
                        Backsound Musik
                      </span>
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
                      <span className="text-xs font-extrabold text-slate-800">
                        Efek Suara Tombol
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSoundEnabled((previous) => !previous)
                        }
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
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    Tentang DOLAN PTI
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    <strong>DOLAN PTI</strong> (Digital Olah Logika Ajar
                    Nusantara) untuk{' '}
                    <strong>SMK Nurul Huda · Kelas XI DKV</strong>, dikembangkan
                    oleh Pendidikan Teknologi Informasi · Universitas Nurul
                    Huda.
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

export default App;