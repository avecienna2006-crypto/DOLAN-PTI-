import { useMemo, useState } from 'react';
import { ProfilScreen, ProfileBadgeR } from './components/ProfilScreen';

type ScreenType = 'beranda' | 'latihan' | 'peringkat' | 'profil';

interface LeaderboardItem {
  id: string;
  name: string;
  points: number;
  isCurrentUser?: boolean;
}

const BASE_LEADERBOARD: LeaderboardItem[] = [
  { id: '1', name: 'Salwa Avicienna', points: 420 },
  { id: '2', name: 'M. Adi Bintoro', points: 360 },
  { id: '3', name: 'M. Rois Salim', points: 310 },
  { id: '4', name: 'Zidanus Sales', points: 250 },
];

export function App() {
  const [screen, setScreen] = useState<ScreenType>('beranda');
  const [studentName, setStudentName] = useState<string>('Atika Senja Restia');
  const [classLabel] = useState<string>('PTI · Universitas Nurul Huda');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [points, setPoints] = useState<number>(280);
  const [accuracy, setAccuracy] = useState<number>(90);
  const [streakDays] = useState<number>(5);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);

  const leaderboard = useMemo(() => {
    const combined: LeaderboardItem[] = [
      ...BASE_LEADERBOARD,
      { id: 'me', name: studentName, points, isCurrentUser: true },
    ];
    return combined.sort((a, b) => b.points - a.points);
  }, [studentName, points]);

  const rankPosition = useMemo(() => {
    const idx = leaderboard.findIndex((item) => item.isCurrentUser);
    return idx >= 0 ? idx + 1 : leaderboard.length;
  }, [leaderboard]);

  const handleAnswerQuiz = (optionIndex: number) => {
    setSelectedAnswer(optionIndex);
    if (optionIndex === 1) {
      setPoints((prev) => prev + 20);
      setAccuracy(95);
      setQuizFeedback('Jawaban tepat! +20 poin ditambahkan.');
    } else {
      setQuizFeedback('Kurang tepat, coba perhatikan kembali konsep logika dasarnya.');
    }
  };

  const renderTopBar = (title: string, subtitle: string) => (
    <header className="sticky top-0 z-20 flex items-center justify-between bg-white/95 backdrop-blur border-b border-slate-200 px-4 py-3">
      <div className="min-w-0">
        <h1 className="font-display text-base font-extrabold text-slate-900 truncate">{title}</h1>
        <p className="text-[11px] text-slate-500 truncate">{subtitle}</p>
      </div>

      {/* Tombol Logo R selalu mengarah ke menu Profil */}
      <button
        type="button"
        onClick={() => setScreen('profil')}
        title="Buka Menu Profil"
        aria-label="Buka Menu Profil"
        className="flex items-center gap-2 rounded-full bg-blue-50 hover:bg-blue-100 border border-blue-200 pl-1 pr-3 py-1 transition"
      >
        <ProfileBadgeR label="R" avatarUrl={avatarUrl} sizeClass="h-8 w-8 text-xs" />
        <span className="text-xs font-extrabold text-blue-700 max-w-[90px] truncate">
          {studentName}
        </span>
      </button>
    </header>
  );

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center">
      <div className="w-full max-w-md min-h-screen bg-slate-50 shadow-xl flex flex-col justify-between">
        <main className="flex-1">
          {screen === 'beranda' && (
            <div>
              {renderTopBar('Beranda DOLAN PTI', classLabel)}
              <div className="p-4 space-y-4">
                <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 p-5 text-white shadow-sm">
                  <p className="text-xs font-semibold text-blue-100">Selamat datang,</p>
                  <h2 className="font-display text-xl font-extrabold mt-0.5">{studentName}</h2>
                  <p className="text-xs text-blue-100 mt-2">
                    Klik logo <strong>R</strong> di pojok kanan atas untuk membuka menu Profil,
                    mengubah nama, atau mengganti foto profil.
                  </p>
                  <button
                    type="button"
                    onClick={() => setScreen('latihan')}
                    className="mt-4 rounded-xl bg-white text-blue-700 px-4 py-2 text-xs font-extrabold shadow-sm hover:bg-blue-50 transition"
                  >
                    Mulai Latihan
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-2xl bg-white p-3.5 border border-slate-200 text-center">
                    <p className="text-[11px] font-bold text-slate-500">Poin</p>
                    <p className="font-display text-lg font-extrabold text-blue-600 mt-0.5">
                      {points}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white p-3.5 border border-slate-200 text-center">
                    <p className="text-[11px] font-bold text-slate-500">Akurasi</p>
                    <p className="font-display text-lg font-extrabold text-emerald-600 mt-0.5">
                      {accuracy}%
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white p-3.5 border border-slate-200 text-center">
                    <p className="text-[11px] font-bold text-slate-500">Peringkat</p>
                    <p className="font-display text-lg font-extrabold text-amber-500 mt-0.5">
                      #{rankPosition}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {screen === 'latihan' && (
            <div>
              {renderTopBar('Latihan Soal', 'Klik logo R untuk ke Profil')}
              <div className="p-4 space-y-4">
                <div className="rounded-2xl bg-white p-4 border border-slate-200 space-y-3">
                  <span className="inline-block rounded-full bg-blue-50 text-blue-700 px-2.5 py-0.5 text-[11px] font-bold">
                    Logika &amp; Algoritma
                  </span>
                  <h2 className="text-sm font-extrabold text-slate-800 leading-relaxed">
                    Struktur data yang bekerja dengan prinsip LIFO (Last In, First Out) adalah...
                  </h2>

                  <div className="space-y-2 pt-1">
                    {['Queue (Antrean)', 'Stack (Tumpukan)', 'Array (Larik)'].map((option, idx) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => handleAnswerQuiz(idx)}
                        className={`w-full text-left rounded-xl border px-3.5 py-2.5 text-xs font-bold transition ${
                          selectedAnswer === idx
                            ? 'border-blue-600 bg-blue-50 text-blue-800'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>

                  {quizFeedback && (
                    <p className="text-xs font-bold text-blue-700 pt-1">{quizFeedback}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {screen === 'peringkat' && (
            <div>
              {renderTopBar('Peringkat Kelas', 'Klik logo R untuk ke Profil')}
              <div className="p-4 space-y-2.5">
                {leaderboard.map((item, index) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between rounded-2xl border p-3.5 ${
                      item.isCurrentUser
                        ? 'border-blue-500 bg-blue-50/80'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 text-center text-xs font-extrabold text-slate-600">
                        #{index + 1}
                      </span>
                      <ProfileBadgeR
                        label={item.isCurrentUser ? 'R' : item.name}
                        avatarUrl={item.isCurrentUser ? avatarUrl : null}
                        sizeClass="h-9 w-9 text-xs"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-slate-800 truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {item.isCurrentUser ? 'Profil Anda' : 'Peserta Kelas'}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-blue-600 shrink-0">
                      {item.points} pts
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
              onChangeName={setStudentName}
              onChangeAvatar={setAvatarUrl}
              onBack={() => setScreen('beranda')}
            />
          )}
        </main>

        <nav className="sticky bottom-0 z-20 grid grid-cols-4 border-t border-slate-200 bg-white py-2 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setScreen('beranda')}
            className={`py-1 ${screen === 'beranda' ? 'text-blue-600' : 'text-slate-500'}`}
          >
            Beranda
          </button>
          <button
            type="button"
            onClick={() => setScreen('latihan')}
            className={`py-1 ${screen === 'latihan' ? 'text-blue-600' : 'text-slate-500'}`}
          >
            Latihan
          </button>
          <button
            type="button"
            onClick={() => setScreen('peringkat')}
            className={`py-1 ${screen === 'peringkat' ? 'text-blue-600' : 'text-slate-500'}`}
          >
            Peringkat
          </button>
          <button
            type="button"
            onClick={() => setScreen('profil')}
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