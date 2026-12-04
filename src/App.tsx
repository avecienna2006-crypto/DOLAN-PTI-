import { useMemo, useState } from 'react';
import { ProfilScreen, ProfileBadgeR } from './components/ProfilScreen';
import { MascotFrog } from './components/MascotFrog';
import { playClickSound } from './utils/sound';

type ScreenType = 'landing' | 'beranda' | 'latihan' | 'peringkat' | 'profil';

interface LeaderboardRow {
  id: string;
  name: string;
  points: number;
  isCurrentUser?: boolean;
}

const DEFAULT_LEADERBOARD: LeaderboardRow[] = [
  { id: '1', name: 'Salwa Avicienna', points: 420 },
  { id: '2', name: 'M. Adi Bintoro', points: 360 },
  { id: '3', name: 'M. Rois Salim', points: 310 },
  { id: '4', name: 'Zidanus Sales', points: 250 },
];

const MODULES = [
  { id: 'logika', title: 'Logika & Algoritma Dasar', desc: 'Urutan langkah, percabangan, dan perulangan' },
  { id: 'jaringan', title: 'Jaringan & Internet', desc: 'IP address, protokol, dan keamanan dasar' },
  { id: 'multimedia', title: 'Desain & Multimedia', desc: 'Komposisi visual, warna, dan aset digital' },
];

export function App() {
  const [screen, setScreen] = useState<ScreenType>('beranda');
  const [studentName, setStudentName] = useState<string>('RASA');
  const [classLabel] = useState<string>('XI DKV · SMK Nurul Huda');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [points, setPoints] = useState<number>(0);
  const [accuracy, setAccuracy] = useState<number>(0);
  const [streakDays] = useState<number>(0);
  const [moduleProgress] = useState<Record<string, number>>({
    logika: 60,
    jaringan: 35,
    multimedia: 20,
  });
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(false);
  const [activeModuleId, setActiveModuleId] = useState<string>('logika');
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizMessage, setQuizMessage] = useState<string | null>(null);

  const leaderboard = useMemo(() => {
    const combined: LeaderboardRow[] = [
      ...DEFAULT_LEADERBOARD,
      { id: 'current-user', name: studentName, points, isCurrentUser: true },
    ];
    return combined.sort((a, b) => b.points - a.points);
  }, [studentName, points]);

  const rankPosition = useMemo(() => {
    const idx = leaderboard.findIndex((row) => row.isCurrentUser);
    return idx >= 0 ? idx + 1 : leaderboard.length;
  }, [leaderboard]);

  const navigateTo = (target: ScreenType) => {
    playClickSound(soundEnabled);
    setScreen(target);
  };

  const handleOpenProfile = () => {
    playClickSound(soundEnabled);
    setScreen('profil');
  };

  const handleAnswer = (optionIdx: number) => {
    playClickSound(soundEnabled);
    setSelectedAnswer(optionIdx);
    if (optionIdx === 1) {
      setPoints((prev) => prev + 25);
      setAccuracy((prev) => (prev === 0 ? 100 : Math.min(100, prev + 5)));
      setQuizMessage('Jawaban benar! +25 poin.');
    } else {
      setAccuracy((prev) => (prev === 0 ? 50 : Math.max(0, prev - 5)));
      setQuizMessage('Belum tepat, coba periksa kembali pilihannya.');
    }
  };

  const renderHeader = (pageTitle: string, pageSubtitle: string) => (
    <header className="sticky top-0 z-20 flex items-center justify-between bg-white/95 backdrop-blur border-b border-slate-200 px-4 py-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="h-9 w-9 rounded-xl bg-blue-50 border border-blue-100 p-1 flex items-center justify-center shrink-0">
          <MascotFrog className="w-full h-full" />
        </div>
        <div className="min-w-0">
          <h1 className="font-display text-sm font-extrabold text-slate-900 truncate">
            {pageTitle}
          </h1>
          <p className="text-[11px] text-slate-500 truncate">{pageSubtitle}</p>
        </div>
      </div>

      {/* Tombol/Logo R di Beranda, Latihan, dan Peringkat mengarah langsung ke menu Profil */}
      <button
        type="button"
        onClick={handleOpenProfile}
        aria-label="Buka Menu Profil"
        title="Buka Menu Profil"
        className="flex items-center gap-2 rounded-full bg-blue-50 hover:bg-blue-100 border border-blue-200 pl-1 pr-3 py-1 transition shrink-0"
      >
        <ProfileBadgeR label="R" avatarUrl={avatarUrl} sizeClass="h-8 w-8 text-xs" />
        <span className="text-xs font-extrabold text-blue-700 max-w-[92px] truncate">
          {studentName}
        </span>
      </button>
    </header>
  );

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center">
      <div className="w-full max-w-md min-h-screen bg-slate-50 shadow-xl flex flex-col justify-between">
        <main className="flex-1">
          {screen === 'landing' && (
            <div className="min-h-screen bg-gradient-to-b from-blue-600 to-blue-700 text-white p-6 flex flex-col justify-between">
              <div className="pt-8 text-center space-y-4">
                <div className="mx-auto h-24 w-24 rounded-3xl bg-white p-2 shadow-lg flex items-center justify-center">
                  <MascotFrog className="w-full h-full" />
                </div>
                <h1 className="font-display text-2xl font-extrabold">DOLAN PTI</h1>
                <p className="text-xs text-blue-100 max-w-xs mx-auto leading-relaxed">
                  Media pembelajaran interaktif Pendidikan Teknologi Informasi · Universitas Nurul Huda.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('beranda')}
                className="w-full rounded-2xl bg-white text-blue-700 py-3 text-sm font-extrabold shadow-md hover:bg-blue-50 transition"
              >
                Masuk ke Beranda
              </button>
            </div>
          )}

          {screen === 'beranda' && (
            <div>
              {renderHeader('DOLAN PTI', classLabel)}
              <div className="p-4 space-y-4">
                <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 p-5 text-white shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-blue-100">Selamat datang,</p>
                      <h2 className="font-display text-xl font-extrabold mt-0.5">{studentName}</h2>
                      <p className="text-xs text-blue-100 mt-1">{classLabel}</p>
                    </div>
                    <div className="h-16 w-16 rounded-2xl bg-white/95 p-1.5 shadow-sm shrink-0">
                      <MascotFrog className="w-full h-full" />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigateTo('latihan')}
                      className="rounded-xl bg-white text-blue-700 px-4 py-2 text-xs font-extrabold hover:bg-blue-50 transition"
                    >
                      Mulai Latihan
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playClickSound(soundEnabled);
                        setSoundEnabled((prev) => !prev);
                      }}
                      className="rounded-xl bg-white/15 hover:bg-white/25 px-3 py-2 text-xs font-bold text-white transition"
                    >
                      SFX: {soundEnabled ? 'Aktif' : 'Mati'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playClickSound(soundEnabled);
                        setMusicEnabled((prev) => !prev);
                      }}
                      className="rounded-xl bg-white/15 hover:bg-white/25 px-3 py-2 text-xs font-bold text-white transition"
                    >
                      Musik: {musicEnabled ? 'Aktif' : 'Mati'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 text-center">
                    <p className="text-[11px] font-bold text-slate-500">Poin</p>
                    <p className="font-display text-lg font-extrabold text-blue-600 mt-0.5">
                      {points}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 text-center">
                    <p className="text-[11px] font-bold text-slate-500">Akurasi</p>
                    <p className="font-display text-lg font-extrabold text-emerald-600 mt-0.5">
                      {accuracy}%
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 text-center">
                    <p className="text-[11px] font-bold text-slate-500">Peringkat</p>
                    <p className="font-display text-lg font-extrabold text-amber-500 mt-0.5">
                      #{rankPosition}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-white p-4 border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-extrabold text-slate-800">Modul Pembelajaran</h3>
                    <span className="text-[11px] text-slate-400">Progres</span>
                  </div>
                  {MODULES.map((mod) => {
                    const prog = moduleProgress[mod.id] ?? 0;
                    return (
                      <div key={mod.id} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-800">{mod.title}</span>
                          <span className="font-extrabold text-blue-600">{prog}%</span>
                        </div>
                        <p className="text-[11px] text-slate-500">{mod.desc}</p>
                        <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-blue-600 transition-all"
                            style={{ width: `${prog}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {screen === 'latihan' && (
            <div>
              {renderHeader('Latihan Interaktif', 'Ketuk R untuk buka Profil')}
              <div className="p-4 space-y-4">
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {MODULES.map((mod) => (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => {
                        playClickSound(soundEnabled);
                        setActiveModuleId(mod.id);
                        setSelectedAnswer(null);
                        setQuizMessage(null);
                      }}
                      className={`rounded-xl px-3 py-1.5 text-xs font-extrabold whitespace-nowrap transition ${
                        activeModuleId === mod.id
                          ? 'bg-blue-600 text-white'
                          : 'bg-white border border-slate-200 text-slate-700'
                      }`}
                    >
                      {mod.title}
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl bg-white p-4 border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-blue-50 text-blue-700 px-2.5 py-0.5 text-[11px] font-bold">
                      {MODULES.find((m) => m.id === activeModuleId)?.title}
                    </span>
                    <span className="text-xs font-extrabold text-blue-600">{points} pts</span>
                  </div>

                  <p className="text-sm font-extrabold text-slate-800 leading-relaxed">
                    Manakah komponen berikut yang termasuk bagian dari sistem komputer?
                  </p>

                  <div className="space-y-2">
                    {['Kertas HVS', 'CPU & Memori', 'Papan Tulis Kapur'].map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleAnswer(idx)}
                        className={`w-full text-left rounded-xl border px-3.5 py-2.5 text-xs font-bold transition ${
                          selectedAnswer === idx
                            ? 'border-blue-600 bg-blue-50 text-blue-800'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>

                  {quizMessage && (
                    <p className="text-xs font-bold text-blue-700 pt-1">{quizMessage}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {screen === 'peringkat' && (
            <div>
              {renderHeader('Peringkat Kelas', 'Ketuk R untuk buka Profil')}
              <div className="p-4 space-y-2.5">
                {leaderboard.map((row, idx) => (
                  <div
                    key={row.id}
                    className={`flex items-center justify-between rounded-2xl border p-3.5 ${
                      row.isCurrentUser
                        ? 'border-blue-500 bg-blue-50/80'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 text-center text-xs font-extrabold text-slate-600">
                        #{idx + 1}
                      </span>
                      <ProfileBadgeR
                        label={row.isCurrentUser ? 'R' : row.name}
                        avatarUrl={row.isCurrentUser ? avatarUrl : null}
                        sizeClass="h-9 w-9 text-xs"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-slate-800 truncate">
                          {row.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {row.isCurrentUser ? 'Profil Anda' : 'Siswa'}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-blue-600 shrink-0">
                      {row.points} pts
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {screen === 'profil' && (
            <ProfilScreen
              studentName={studentName}
              classLabel={classLabel}
              avatarUrl={avatarUrl}
              points={points}
              accuracy={accuracy}
              streakDays={streakDays}
              rankPosition={rankPosition}
              soundEnabled={soundEnabled}
              onChangeName={setStudentName}
              onChangeAvatar={setAvatarUrl}
              onBack={() => navigateTo('beranda')}
            />
          )}
        </main>

        <nav className="sticky bottom-0 z-20 grid grid-cols-4 border-t border-slate-200 bg-white py-2 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => navigateTo('beranda')}
            className={`py-1 ${screen === 'beranda' ? 'text-blue-600' : 'text-slate-500'}`}
          >
            Beranda
          </button>
          <button
            type="button"
            onClick={() => navigateTo('latihan')}
            className={`py-1 ${screen === 'latihan' ? 'text-blue-600' : 'text-slate-500'}`}
          >
            Latihan
          </button>
          <button
            type="button"
            onClick={() => navigateTo('peringkat')}
            className={`py-1 ${screen === 'peringkat' ? 'text-blue-600' : 'text-slate-500'}`}
          >
            Peringkat
          </button>
          <button
            type="button"
            onClick={handleOpenProfile}
            className={`py-1 ${screen === 'profil' ? 'text-blue-600' : 'text-slate-500'}`}
          >
            Profil
          </button>
        </nav>
      </div>
    </div>
  );
}

export default App;