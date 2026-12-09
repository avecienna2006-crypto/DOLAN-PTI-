import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import {
  CognitiveLevel,
  PRACTICE_MODULES,
  PracticeModule,
  QuizQuestion,
} from '../data/questions';
import { playClickSound, playCorrectSound, playWrongSound } from '../utils/sound';

type ConfidenceLevel = 'ragu' | 'cukup' | 'yakin';

interface AnswerRecord {
  questionId: string;
  selectedIndex: number;
  isCorrect: boolean;
  confidence: ConfidenceLevel | null;
}

interface PracticeFlowScreenProps {
  studentName: string;
  initialModule?: PracticeModule | null;
  moduleProgress: Record<string, number>;
  bestScores: Record<string, number>;
  soundEnabled: boolean;
  onSaveProgress: (
    moduleId: string,
    answeredCount: number,
    correctCount: number,
    earnedPoints: number,
    scorePercent: number
  ) => void;
  onGoToLeaderboard: () => void;
  onExitToDashboard: () => void;
}

const FILTER_SUBJECTS = ['Semua', 'Matematika', 'Desain Grafis', 'Informatika', 'Biologi', 'Sejarah'] as const;

export const PracticeFlowScreen: React.FC<PracticeFlowScreenProps> = ({
  studentName,
  initialModule = null,
  moduleProgress,
  bestScores,
  soundEnabled,
  onSaveProgress,
  onGoToLeaderboard,
  onExitToDashboard,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<string>('Semua');
  const [lastModuleId, setLastModuleId] = useState<string>(
    initialModule?.id ?? PRACTICE_MODULES[0].id
  );

  // Active quiz state
  const [activeModule, setActiveModule] = useState<PracticeModule | null>(initialModule);
  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>(
    initialModule?.questions ?? []
  );
  const [isRetryMode, setIsRetryMode] = useState(false);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [confidence, setConfidence] = useState<ConfidenceLevel | null>(null);
  const [isChecked, setIsChecked] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [showSummary, setShowSummary] = useState(false);
  const [showReviewList, setShowReviewList] = useState(false);

  useEffect(() => {
    if (initialModule) {
      openModuleSession(initialModule, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialModule]);

  const openModuleSession = (mod: PracticeModule, continueFromSaved = true) => {
    playClickSound(soundEnabled);
    setActiveModule(mod);
    setLastModuleId(mod.id);
    setActiveQuestions(mod.questions);
    setIsRetryMode(false);

    const savedCount = moduleProgress[mod.id] ?? 0;
    const startIdx =
      continueFromSaved && savedCount > 0 && savedCount < mod.questions.length ? savedCount : 0;

    setCurrentIdx(startIdx);
    setSelectedOption(null);
    setConfidence(null);
    setIsChecked(false);
    setShowHint(false);
    setAnswers([]);
    setShowSummary(false);
    setShowReviewList(false);
  };

  const filteredModules = useMemo(() => {
    if (selectedSubject === 'Semua') return PRACTICE_MODULES;
    return PRACTICE_MODULES.filter((m) => m.subject === selectedSubject);
  }, [selectedSubject]);

  const lastModule = useMemo(
    () => PRACTICE_MODULES.find((m) => m.id === lastModuleId) ?? PRACTICE_MODULES[0],
    [lastModuleId]
  );

  // --- 1. TAMPILAN MENU LATIHAN (SESUAI SCREENSHOT 1) ---
  if (!activeModule) {
    const lastProgressCount = moduleProgress[lastModule.id] ?? 0;

    return (
      <div className="flex flex-col min-h-[760px] bg-slate-50 text-slate-900 p-4 space-y-3.5 overflow-y-auto no-scrollbar">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">Latihan</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Belajar mandiri tanpa batas waktu. Nilainya tidak masuk rapor.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              onExitToDashboard();
            }}
            className="rounded-xl bg-white border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            Beranda
          </button>
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          {FILTER_SUBJECTS.map((subj) => {
            const active = selectedSubject === subj;
            return (
              <button
                key={subj}
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setSelectedSubject(subj);
                }}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                  active
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
                }`}
              >
                {subj}
              </button>
            );
          })}
        </div>

        {/* Kartu Lanjutkan Latihan Terakhir */}
        <div className="rounded-3xl bg-gradient-to-br from-blue-600 to-blue-700 p-4 text-white shadow-md">
          <p className="text-[11px] font-semibold text-blue-100">Lanjutkan latihan terakhir</p>
          <h3 className="font-display text-xl font-bold mt-0.5">
            {lastModule.title} · {lastModule.chapter}
          </h3>

          <div className="mt-3 flex items-center gap-2.5">
            <div className="flex-1 h-2 rounded-full bg-white/25 overflow-hidden">
              <div
                className="h-full rounded-full bg-white transition-all duration-300"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round((lastProgressCount / lastModule.questionCount) * 100)
                  )}%`,
                }}
              />
            </div>
            <span className="text-xs font-extrabold text-blue-50">
              {lastProgressCount}/{lastModule.questionCount}
            </span>
          </div>

          <button
            type="button"
            onClick={() => openModuleSession(lastModule, true)}
            className="mt-3.5 w-full rounded-2xl bg-white text-blue-700 font-extrabold text-sm py-2.5 shadow hover:bg-blue-50 transition"
          >
            Lanjutkan
          </button>
        </div>

        {/* Daftar Semua Latihan */}
        <div className="space-y-2.5 pt-1">
          <h4 className="text-sm font-extrabold text-slate-900">Semua latihan</h4>

          {filteredModules.map((mod) => {
            const done = moduleProgress[mod.id] ?? 0;
            const best = bestScores[mod.id];

            let badgeText = 'Baru';
            let badgeStyle = 'bg-slate-100 text-slate-600';

            if (done >= mod.questionCount || typeof best === 'number') {
              badgeText = typeof best === 'number' ? `Nilai terbaik ${best}` : 'Selesai';
              badgeStyle = 'bg-emerald-100 text-emerald-700';
            } else if (done > 0) {
              badgeText = 'Sedang';
              badgeStyle = 'bg-amber-100 text-amber-800';
            }

            return (
              <div
                key={mod.id}
                onClick={() => openModuleSession(mod, true)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') openModuleSession(mod, true);
                }}
                className="rounded-2xl bg-white border border-slate-200 p-3.5 flex items-center justify-between gap-3 hover:border-blue-300 transition cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-xl shrink-0 flex items-center justify-center font-extrabold text-xs ${
                      mod.badgeColor === 'orange'
                        ? 'bg-orange-100 text-orange-700'
                        : mod.badgeColor === 'emerald'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-sky-100 text-sky-700'
                    }`}
                  >
                    {mod.chapter}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-slate-900 truncate">{mod.title}</p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {mod.subject} · {mod.questionCount} soal · C1–C4
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${badgeStyle}`}
                >
                  {badgeText}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // --- 3. TAMPILAN HASIL LATIHAN (SESUAI SCREENSHOT 3) ---
  if (showSummary) {
    const correctTotal = answers.filter((a) => a.isCorrect).length;
    const totalCount = activeQuestions.length;
    const scorePercent = totalCount > 0 ? Math.round((correctTotal / totalCount) * 100) : 0;
    const earnedPoints = correctTotal * 20;

    const levels: CognitiveLevel[] = ['C1-C2', 'C3', 'C4'];
    const levelStats = levels.map((lvl) => {
      const items = activeQuestions
        .map((q, idx) => ({ q, ans: answers[idx] }))
        .filter((pair) => (pair.q.level ?? 'C3') === lvl && pair.ans);
      const ok = items.filter((pair) => pair.ans.isCorrect).length;
      const pct = items.length > 0 ? Math.round((ok / items.length) * 100) : 100;
      return { lvl, pct };
    });

    const confidentWrongIndices = answers
      .map((a, idx) => ({ a, idx }))
      .filter(({ a }) => !a.isCorrect && a.confidence === 'yakin')
      .map(({ idx }) => idx + 1);

    const wrongQuestions = activeQuestions.filter((_, idx) => !answers[idx]?.isCorrect);

    return (
      <div className="flex flex-col justify-between min-h-[760px] bg-slate-50 text-slate-900 p-4 overflow-y-auto no-scrollbar">
        <div className="space-y-3.5">
          {/* Top Header */}
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-slate-900">Hasil latihan</h2>
            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setActiveModule(null);
              }}
              className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100"
              aria-label="Tutup hasil"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Blue Score Banner */}
          <div className="rounded-3xl bg-gradient-to-br from-blue-600 to-blue-700 p-4 text-white flex items-center gap-3.5 shadow-md">
            <div className="w-16 h-16 rounded-full bg-white/15 border-2 border-white/40 flex items-center justify-center font-display text-2xl font-bold shrink-0">
              {scorePercent}
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-lg font-bold">
                {scorePercent >= 70 ? `Bagus, ${studentName}!` : `Terus Latih, ${studentName}!`}
              </h3>
              <p className="text-xs text-blue-100 truncate">
                {activeModule.title} · {correctTotal} dari {totalCount} benar
              </p>
              <p className="text-xs font-extrabold text-amber-200 mt-1">
                +{earnedPoints} poin latihan
              </p>
            </div>
          </div>

          {/* Per Level Berpikir */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2.5">
            <h4 className="text-xs font-extrabold text-slate-900">Per level berpikir</h4>
            {levelStats.map((item, idx) => (
              <div key={item.lvl} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-600">{item.lvl}</span>
                  <span className="text-slate-900">{item.pct}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      idx === 0
                        ? 'bg-emerald-500'
                        : idx === 1
                        ? 'bg-blue-600'
                        : 'bg-orange-500'
                    }`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Catatan Yakin Tapi Salah */}
          {confidentWrongIndices.length > 0 && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5">
              <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-950 leading-relaxed">
                Kamu <strong>yakin</strong> di {confidentWrongIndices.length} soal yang ternyata
                salah. Coba bahas ulang soal nomor{' '}
                <strong>{confidentWrongIndices.join(' dan ')}</strong> sebelum lanjut.
              </p>
            </div>
          )}

          {/* Grid Nomor Soal (Jawabanmu) */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4">
            <h4 className="text-xs font-extrabold text-slate-900 mb-2.5">Jawabanmu</h4>
            <div className="grid grid-cols-5 gap-2">
              {activeQuestions.map((q, idx) => {
                const ans = answers[idx];
                const isOk = ans?.isCorrect;
                return (
                  <div
                    key={q.id}
                    className={`h-9 rounded-xl flex items-center justify-center text-xs font-extrabold border ${
                      isOk
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-rose-50 border-rose-200 text-rose-700'
                    }`}
                  >
                    {idx + 1}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Daftar Pembahasan Jika Dibuka */}
          {showReviewList && (
            <div className="rounded-2xl bg-white border border-slate-200 p-3.5 space-y-2.5 animate-popIn">
              <p className="text-xs font-extrabold text-slate-900 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                Pembahasan Setiap Soal
              </p>
              {activeQuestions.map((q, idx) => (
                <div key={q.id} className="rounded-xl bg-slate-50 p-2.5 border border-slate-100">
                  <p className="text-[11px] font-extrabold text-slate-800">
                    {idx + 1}. {q.question}
                  </p>
                  <p className="text-[11px] font-bold text-emerald-700 mt-0.5">
                    Jawaban benar: {String.fromCharCode(65 + q.correctIndex)}.{' '}
                    {q.options[q.correctIndex]}
                  </p>
                  <p className="text-[11px] text-slate-600 mt-0.5">{q.explanation}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Action Buttons */}
        <div className="pt-3 space-y-2">
          {wrongQuestions.length > 0 && (
            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setActiveQuestions(wrongQuestions);
                setIsRetryMode(true);
                setCurrentIdx(0);
                setSelectedOption(null);
                setConfidence(null);
                setIsChecked(false);
                setShowHint(false);
                setAnswers([]);
                setShowSummary(false);
                setShowReviewList(false);
              }}
              className="w-full rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs py-3 shadow transition"
            >
              Ulangi {wrongQuestions.length} soal yang salah
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setShowReviewList((prev) => !prev);
              }}
              className="rounded-2xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 font-extrabold text-xs py-2.5 transition"
            >
              {showReviewList ? 'Sembunyikan bahasan' : 'Lihat pembahasan'}
            </button>

            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                onGoToLeaderboard();
              }}
              className="rounded-2xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 font-extrabold text-xs py-2.5 inline-flex items-center justify-center gap-1 transition"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              <span>Peringkat</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- 2. TAMPILAN PENGERJAAN SOAL (SESUAI SCREENSHOT 2) ---
  const currentQuestion = activeQuestions[currentIdx];
  if (!currentQuestion) return null;

  const handleCheckAnswer = () => {
    if (selectedOption === null || isChecked) return;
    const isCorrect = selectedOption === currentQuestion.correctIndex;
    if (isCorrect) {
      playCorrectSound(soundEnabled);
    } else {
      playWrongSound(soundEnabled);
    }

    const nextAnswers: AnswerRecord[] = [
      ...answers,
      {
        questionId: currentQuestion.id,
        selectedIndex: selectedOption,
        isCorrect,
        confidence,
      },
    ];
    setAnswers(nextAnswers);
    setIsChecked(true);
  };

  const handleNextQuestion = () => {
    playClickSound(soundEnabled);
    if (currentIdx + 1 < activeQuestions.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
      setConfidence(null);
      setIsChecked(false);
      setShowHint(false);
    } else {
      const correctTotal = answers.filter((a) => a.isCorrect).length;
      const totalCount = activeQuestions.length;
      const scorePercent = totalCount > 0 ? Math.round((correctTotal / totalCount) * 100) : 0;
      const earnedPoints = correctTotal * 20;

      if (!isRetryMode) {
        onSaveProgress(activeModule.id, totalCount, correctTotal, earnedPoints, scorePercent);
      } else if (earnedPoints > 0) {
        onSaveProgress(activeModule.id, activeModule.questionCount, correctTotal, earnedPoints, scorePercent);
      }
      setShowSummary(true);
    }
  };

  return (
    <div className="flex flex-col justify-between min-h-[760px] bg-slate-50 text-slate-900 p-4 overflow-y-auto no-scrollbar">
      <div>
        {/* Top Bar */}
        <div className="flex items-center gap-2.5 mb-2.5">
          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              setActiveModule(null);
            }}
            className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 shrink-0"
            aria-label="Kembali ke daftar latihan"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h3 className="text-sm font-extrabold text-slate-900 truncate">
              {isRetryMode ? `Ulangi Soal Salah · ${activeModule.title}` : activeModule.title}
            </h3>
            <p className="text-[11px] text-slate-500">
              Soal {currentIdx + 1} dari {activeQuestions.length} · Level{' '}
              {currentQuestion.level ?? 'C3'}
            </p>
          </div>
        </div>

        {/* Segmented Progress Bar */}
        <div className="grid grid-cols-10 gap-1 mb-3.5">
          {activeQuestions.map((q, idx) => {
            const ans = answers[idx];
            let segColor = 'bg-slate-200';
            if (ans) {
              segColor = ans.isCorrect ? 'bg-emerald-500' : 'bg-rose-400';
            } else if (idx === currentIdx) {
              segColor = 'bg-blue-600';
            }
            return <div key={q.id} className={`h-1.5 rounded-full ${segColor}`} />;
          })}
        </div>

        {/* Question Card */}
        <div className="rounded-2xl bg-white border border-slate-200 p-4 mb-3 shadow-2xs">
          <p className="text-base font-extrabold text-slate-900 leading-snug">
            {currentQuestion.question}
          </p>

          {showHint && (
            <div className="mt-2.5 rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-xs text-amber-900 animate-popIn">
              <strong>Petunjuk:</strong>{' '}
              {currentQuestion.hint ?? 'Perhatikan konsep inti dan hitung dengan teliti.'}
            </div>
          )}
        </div>

        {/* Options A, B, C, D */}
        <div className="space-y-2 mb-3.5">
          {currentQuestion.options.map((opt, idx) => {
            const letter = String.fromCharCode(65 + idx);
            const isSelected = selectedOption === idx;
            const isRight = idx === currentQuestion.correctIndex;

            let cardClass = 'bg-white border-slate-200 text-slate-800 hover:border-blue-300';
            let badgeClass = 'bg-slate-100 text-slate-700';

            if (!isChecked && isSelected) {
              cardClass = 'bg-blue-50 border-blue-600 text-blue-950';
              badgeClass = 'bg-blue-600 text-white';
            } else if (isChecked) {
              if (isRight) {
                cardClass = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                badgeClass = 'bg-emerald-600 text-white';
              } else if (isSelected) {
                cardClass = 'bg-rose-50 border-rose-500 text-rose-950';
                badgeClass = 'bg-rose-600 text-white';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={isChecked}
                onClick={() => {
                  playClickSound(soundEnabled);
                  setSelectedOption(idx);
                }}
                className={`w-full rounded-2xl border p-3 text-left flex items-center justify-between gap-2.5 transition ${cardClass}`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 ${badgeClass}`}
                  >
                    {letter}
                  </span>
                  <span className="text-sm font-bold truncate">{opt}</span>
                </div>

                {isChecked && isRight && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                )}
                {isChecked && isSelected && !isRight && (
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Confidence Selector */}
        {!isChecked && (
          <div className="mb-2">
            <p className="text-[11px] font-bold text-slate-500 mb-1.5">
              Seberapa yakin dengan jawabanmu?
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'ragu', label: 'Ragu' },
                  { id: 'cukup', label: 'Cukup yakin' },
                  { id: 'yakin', label: 'Yakin' },
                ] as const
              ).map((item) => {
                const active = confidence === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      setConfidence(item.id);
                    }}
                    className={`rounded-xl py-2 text-xs font-extrabold border transition ${
                      active
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Inline Explanation After Check */}
        {isChecked && (
          <div className="rounded-2xl bg-white border border-slate-200 p-3.5 animate-popIn">
            <p className="text-xs font-extrabold text-blue-700 mb-1">Pembahasan</p>
            <p className="text-xs text-slate-700 leading-relaxed">{currentQuestion.explanation}</p>
          </div>
        )}
      </div>

      {/* Bottom Bar: Petunjuk & Periksa Jawaban / Lanjut */}
      <div className="pt-3 flex items-center gap-2.5">
        {!isChecked ? (
          <>
            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setShowHint((h) => !h);
              }}
              className="rounded-2xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-extrabold text-xs px-3.5 py-3 shrink-0"
            >
              Petunjuk
            </button>

            <button
              type="button"
              disabled={selectedOption === null}
              onClick={handleCheckAnswer}
              className={`flex-1 rounded-2xl font-extrabold text-xs py-3 transition ${
                selectedOption === null
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow'
              }`}
            >
              Periksa jawaban
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={handleNextQuestion}
            className="w-full rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs py-3 shadow"
          >
            {currentIdx + 1 < activeQuestions.length ? 'Soal berikutnya' : 'Lihat hasil latihan'}
          </button>
        )}
      </div>
    </div>
  );
};