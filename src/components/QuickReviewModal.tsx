import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { BRANCH_META_MAP, REVIEW_QUESTION_BANK } from '../data/unit6Data';
import { BranchId, QuickReviewBest, ReviewQuestion } from '../types';
import { speakEnglish, stopSpeaking } from '../utils/audio';

interface QuickReviewModalProps {
  isOpen: boolean;
  bestScore: QuickReviewBest | null;
  onClose: () => void;
  onComplete: (score: number, total: number, secondsUsed: number) => void;
}

const TOTAL_SECONDS = 180; // 3 minutes
const SESSION_SIZE = 12;

function pickBalancedSession(): ReviewQuestion[] {
  const byBranch: Record<BranchId, ReviewQuestion[]> = {
    vocabulary: [],
    pronunciation: [],
    grammar: [],
    promises: [],
  };
  REVIEW_QUESTION_BANK.forEach((q) => {
    byBranch[q.branchId].push(q);
  });

  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  // Pick 3 questions from each of the 4 branches = 12 balanced questions
  const picked = [
    ...shuffle(byBranch.vocabulary).slice(0, 3),
    ...shuffle(byBranch.pronunciation).slice(0, 3),
    ...shuffle(byBranch.grammar).slice(0, 3),
    ...shuffle(byBranch.promises).slice(0, 3),
  ];

  return shuffle(picked).slice(0, SESSION_SIZE);
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function QuickReviewModal({
  isOpen,
  bestScore,
  onClose,
  onComplete,
}: QuickReviewModalProps) {
  const [questions, setQuestions] = useState<ReviewQuestion[]>(() =>
    pickBalancedSession()
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);
  const [paused, setPaused] = useState(false);
  const [finished, setFinished] = useState(false);
  const [hasSavedScore, setHasSavedScore] = useState(false);

  const startFreshSession = useCallback((subset?: ReviewQuestion[]) => {
    stopSpeaking();
    setQuestions(subset && subset.length > 0 ? subset : pickBalancedSession());
    setCurrentIdx(0);
    setAnswers({});
    setSecondsLeft(TOTAL_SECONDS);
    setPaused(false);
    setFinished(false);
    setHasSavedScore(false);
  }, []);

  // Re-initialize cleanly every time modal opens
  useEffect(() => {
    if (isOpen) {
      startFreshSession();
    } else {
      stopSpeaking();
    }
  }, [isOpen, startFreshSession]);

  // Countdown timer
  useEffect(() => {
    if (!isOpen || paused || finished) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, paused, finished]);

  // Compute summary stats
  const score = useMemo(() => {
    return questions.reduce((acc, q) => {
      return acc + (answers[q.id] === q.correctIndex ? 1 : 0);
    }, 0);
  }, [questions, answers]);

  const wrongQuestions = useMemo(() => {
    return questions.filter((q) => answers[q.id] !== q.correctIndex);
  }, [questions, answers]);

  const branchBreakdown = useMemo(() => {
    const map: Record<BranchId, { total: number; correct: number }> = {
      vocabulary: { total: 0, correct: 0 },
      pronunciation: { total: 0, correct: 0 },
      grammar: { total: 0, correct: 0 },
      promises: { total: 0, correct: 0 },
    };
    questions.forEach((q) => {
      map[q.branchId].total += 1;
      if (answers[q.id] === q.correctIndex) {
        map[q.branchId].correct += 1;
      }
    });
    return map;
  }, [questions, answers]);

  // Persist best score once per completed full session
  useEffect(() => {
    if (finished && !hasSavedScore && questions.length === SESSION_SIZE) {
      setHasSavedScore(true);
      onComplete(score, questions.length, TOTAL_SECONDS - secondsLeft);
    }
  }, [finished, hasSavedScore, questions.length, score, secondsLeft, onComplete]);

  if (!isOpen) return null;

  const currentQuestion = questions[currentIdx];
  const chosenOption = currentQuestion ? answers[currentQuestion.id] : undefined;
  const isAnswered = chosenOption !== undefined;
  const isCorrect =
    currentQuestion !== undefined && chosenOption === currentQuestion.correctIndex;

  const handleSelectOption = (idx: number) => {
    if (!currentQuestion || isAnswered) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: idx }));
  };

  const handleNext = () => {
    if (currentIdx + 1 >= questions.length) {
      setFinished(true);
    } else {
      setCurrentIdx((prev) => prev + 1);
    }
  };

  const handleRetryWrong = () => {
    startFreshSession(wrongQuestions);
  };

  const timerUrgent = secondsLeft <= 30 && !finished;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Chế độ ôn tập nhanh 3 phút Unit 6"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213D]/60 p-4 backdrop-blur-[2px]"
    >
      <div className="animate-panel-in flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-display text-lg font-bold text-[#14213D]">
              Ôn tập nhanh 3 phút
            </h2>
            <div className="text-xs text-slate-500">
              Trộn đều cả 4 nhánh Unit 6
              {bestScore && (
                <>
                  {' '}
                  · Kỷ lục:{' '}
                  <span className="tabular-nums font-medium text-slate-700">
                    {bestScore.score}/{bestScore.total}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-sm font-medium tabular-nums ${
                timerUrgent
                  ? 'border-rose-300 bg-rose-50 text-rose-800'
                  : 'border-slate-200 bg-slate-50 text-[#14213D]'
              }`}
            >
              <Clock className="h-4 w-4" />
              {formatTime(secondsLeft)}
            </div>

            {!finished && (
              <button
                type="button"
                aria-label={paused ? 'Tiếp tục đếm giờ' : 'Tạm dừng'}
                onClick={() => setPaused((p) => !p)}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                {paused ? (
                  <Play className="h-4 w-4" />
                ) : (
                  <Pause className="h-4 w-4" />
                )}
              </button>
            )}

            <button
              type="button"
              aria-label="Đóng cửa sổ ôn tập"
              onClick={onClose}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Progress hairline */}
        <div className="h-1 w-full bg-slate-100">
          <div
            className="h-full bg-[#1E3A5F] transition-all duration-200"
            style={{
              width: `${
                finished
                  ? 100
                  : ((currentIdx + (isAnswered ? 1 : 0)) / Math.max(1, questions.length)) *
                    100
              }%`,
            }}
          />
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto px-5 py-6 sm:px-6">
          {finished ? (
            <div className="space-y-6">
              <div className="text-center">
                <div className="text-xs font-medium text-slate-500">
                  {secondsLeft === 0 ? 'Đã hết giờ làm bài' : 'Hoàn thành bài ôn tập'}
                </div>
                <div className="font-display mt-1 text-4xl font-bold tabular-nums text-[#14213D]">
                  {score}/{questions.length}
                </div>
                <p className="mt-2 text-sm text-slate-600">
                  Thời gian sử dụng:{' '}
                  <span className="font-mono tabular-nums font-medium text-[#14213D]">
                    {formatTime(TOTAL_SECONDS - secondsLeft)}
                  </span>
                </p>
              </div>

              {/* Branch Breakdown */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(['vocabulary', 'pronunciation', 'grammar', 'promises'] as BranchId[]).map(
                  (branchId) => {
                    const stat = branchBreakdown[branchId];
                    if (stat.total === 0) return null;
                    const meta = BRANCH_META_MAP[branchId];
                    return (
                      <div
                        key={branchId}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-center"
                      >
                        <div
                          className="text-xs font-semibold"
                          style={{ color: meta.color }}
                        >
                          {meta.label}
                        </div>
                        <div className="font-display mt-1 text-xl font-bold tabular-nums text-[#14213D]">
                          {stat.correct}/{stat.total}
                        </div>
                      </div>
                    );
                  }
                )}
              </div>

              {/* Quick Answer Recap */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {wrongQuestions.length > 0 && (
                  <button
                    type="button"
                    onClick={handleRetryWrong}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-900 hover:bg-rose-100"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Ôn lại {wrongQuestions.length} câu sai
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => startFreshSession()}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#1E3A5F] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#162d4b]"
                >
                  Đề mới ngẫu nhiên
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Về bản đồ
                </button>
              </div>
            </div>
          ) : (
            currentQuestion && (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <div>
                    <span
                      className="font-semibold"
                      style={{
                        color:
                          BRANCH_META_MAP[currentQuestion.branchId]?.color ?? '#1E3A5F',
                      }}
                    >
                      {currentQuestion.branchLabel}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span>{currentQuestion.tag}</span>
                  </div>
                  <span className="font-medium tabular-nums">
                    Câu {currentIdx + 1}/{questions.length}
                  </span>
                </div>

                {paused ? (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 py-12 text-center space-y-3">
                    <p className="font-display text-lg font-bold text-[#14213D]">
                      Đang tạm dừng
                    </p>
                    <button
                      type="button"
                      onClick={() => setPaused(false)}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#1E3A5F] px-4 py-2 text-sm font-medium text-white hover:bg-[#162d4b]"
                    >
                      <Play className="h-4 w-4" />
                      Tiếp tục làm bài
                    </button>
                  </div>
                ) : (
                  <>
                    <h3 className="text-base sm:text-lg font-semibold leading-relaxed text-[#14213D]">
                      {currentQuestion.question}
                    </h3>

                    {currentQuestion.audioText && (
                      <button
                        type="button"
                        onClick={() =>
                          speakEnglish(currentQuestion.audioText!, 0.9)
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <Volume2 className="h-4 w-4" />
                        Nghe âm thanh gợi ý
                      </button>
                    )}

                    <div className="space-y-2.5">
                      {currentQuestion.options.map((opt, idx) => {
                        const chosen = chosenOption === idx;
                        const right = idx === currentQuestion.correctIndex;
                        let cls =
                          'border-slate-200 bg-white text-slate-800 hover:bg-slate-50';
                        if (isAnswered) {
                          if (right) {
                            cls =
                              'border-emerald-600 bg-emerald-50 text-emerald-950';
                          } else if (chosen && !right) {
                            cls = 'border-rose-500 bg-rose-50 text-rose-950';
                          } else {
                            cls = 'border-slate-200 bg-white text-slate-400';
                          }
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handleSelectOption(idx)}
                            className={`flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left text-sm transition-colors ${cls}`}
                          >
                            <span>{opt}</span>
                            {isAnswered && right && (
                              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
                            )}
                            {isAnswered && chosen && !right && (
                              <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && (
                      <div
                        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border p-4 ${
                          isCorrect
                            ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                            : 'border-rose-200 bg-rose-50/70 text-rose-950'
                        }`}
                      >
                        <div className="text-xs leading-relaxed">
                          <div className="font-semibold">
                            {isCorrect ? 'Chính xác!' : 'Chưa đúng.'}
                          </div>
                          <p className="mt-0.5">{currentQuestion.explanation}</p>
                        </div>

                        <button
                          type="button"
                          onClick={handleNext}
                          className="shrink-0 cursor-pointer rounded-lg bg-[#14213D] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E3A5F]"
                        >
                          {currentIdx + 1 === questions.length
                            ? 'Xem kết quả'
                            : 'Câu tiếp theo'}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
