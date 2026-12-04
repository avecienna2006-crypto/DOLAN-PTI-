import { useEffect, useState } from 'react';
import { LandingScreen } from './components/LandingScreen';
import { StudentDashboard } from './components/StudentDashboard';
import { ArenaQuizScreen } from './components/ArenaQuizScreen';
import { ProfilScreen } from './components/ProfilScreen';
import {
  INITIAL_LEADERBOARD,
  LeaderboardEntry,
  PRACTICE_MODULES,
  PracticeModule,
} from './data/questions';
import { playClickSound, startBgm, stopBgm } from './utils/sound';

type ScreenMode = 'landing' | 'dashboard' | 'arena' | 'profile';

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
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(INITIAL_LEADERBOARD);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(true);

  const [activeModule, setActiveModule] = useState<PracticeModule>(PRACTICE_MODULES[0]);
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
    setActiveModule(mod);
    setScreen('arena');
  };

  const handleFinishSession = (
    moduleId: string,
    finalPoints: number,
    answeredCount: number,
    correctCount: number
  ) => {
    setPoints(finalPoints);
    if (answeredCount > 0) {
      const sessionAcc = Math.round((correctCount / answeredCount) * 100);
      setAccuracy((prev) => (prev === 0 ? sessionAcc : Math.round((prev + sessionAcc) / 2)));
      setStreakDays(1);
    }
    setModuleProgress((prev) => ({
      ...prev,
      [moduleId]: Math.max(prev[moduleId] ?? 0, answeredCount),
    }));

    setLeaderboard((prev) => {
      const updated = prev.map((entry) =>
        entry.isCurrentUser
          ? {
              ...entry,
              name: `${studentName} (Kamu)`,
              points: finalPoints,
              accuracy: `${
                answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : accuracy
              }%`,
            }
          : entry
      );
      return [...updated].sort((a, b) => b.points - a.points);
    });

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
            classLabel={classLabel}
            points={points}
            accuracy={accuracy}
            streakDays={streakDays}
            rankPosition={rankPosition}
            leaderboard={leaderboard}
            moduleProgress={moduleProgress}
            soundEnabled={soundEnabled}
            musicEnabled={musicEnabled}
            onToggleSound={() => setSoundEnabled((prev) => !prev)}
            onToggleMusic={handleToggleMusic}
            onChangeName={setStudentName}
            onStartLiveArena={handleStartLiveArena}
            onStartModule={handleStartModule}
            onBackToLanding={() => {
              playClickSound(soundEnabled);
              setScreen('landing');
            }}
            activeTab={activeTab}
            onTabChange={(tab) => {
              playClickSound(soundEnabled);
              if (tab === 'profil') {
                setActiveTab('profil');
                setScreen('profile');
              } else {
                setActiveTab(tab);
              }
            }}
          />
        )}

        {screen === 'profile' && (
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
            onBack={() => {
              playClickSound(soundEnabled);
              setActiveTab('beranda');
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

export default App;