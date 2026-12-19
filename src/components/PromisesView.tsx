import { useState } from 'react';
import { CheckCircle2, Volume2, XCircle } from 'lucide-react';
import { PROMISE_SCENARIOS, UNIT6_ASSETS } from '../data/unit6Data';
import { speakEnglish } from '../utils/audio';
import { SafeImage } from './SafeImage';

export function PromisesView() {
  const [answers, setAnswers] = useState<Record<string, number>>({});

  return (
    <div className="space-y-8 animate-panel-in">
      {/* Editorial Header Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="lg:col-span-7 flex flex-col justify-center p-6 sm:p-8">
          <div className="text-xs font-medium text-rose-800">
            04 · Everyday English · Making Promises
          </div>
          <h1 className="font-display mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#14213D] [text-wrap:balance]">
            Đưa ra và đáp lại lời hứa trong giao tiếp hàng ngày
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-slate-600">
            Thực hành chọn câu hứa chân thành, đúng cấu trúc trong các tình huống gần gũi giữa bạn bè, bố mẹ và nhà trường.
          </p>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <div className="font-mono font-semibold text-rose-800">
                I promise to + V
              </div>
              <div className="mt-1 text-slate-600">Hứa làm một việc cụ thể.</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <div className="font-mono font-semibold text-rose-800">
                I promise not to + V
              </div>
              <div className="mt-1 text-slate-600">Hứa không lặp lại lỗi.</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <div className="font-mono font-semibold text-[#1E3A5F]">
                Great! I appreciate it.
              </div>
              <div className="mt-1 text-slate-600">Cách đáp lại lịch sự.</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-slate-50">
          <SafeImage
            src={UNIT6_ASSETS.makingPromises}
            alt="Học sinh Việt Nam trò chuyện thân thiện và hứa hẹn với bố mẹ trước khi ra ngoài"
            className="h-full w-full object-cover min-h-[220px] lg:h-full"
            fallbackTitle="Making Promises"
            accentHex="#BE123C"
          />
        </div>
      </section>

      {/* Interactive Scenario Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {PROMISE_SCENARIOS.map((scenario, idx) => {
          const pickedIdx = answers[scenario.id];
          const isAnswered = pickedIdx !== undefined;
          const pickedOption = isAnswered ? scenario.options[pickedIdx] : null;

          return (
            <article
              key={scenario.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-rose-800 tabular-nums">
                    Tình huống 0{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakEnglish(scenario.promptLine.replace(/^[^:]+:\s*"/, '').replace(/"$/, ''), 0.94)}
                    className="inline-flex cursor-pointer items-center gap-1 font-medium text-slate-600 hover:text-[#14213D]"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Nghe lời thoại
                  </button>
                </div>

                <h2 className="font-display mt-1.5 text-lg font-bold text-[#14213D]">
                  {scenario.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {scenario.context}
                </p>

                <div className="mt-3 rounded-xl bg-slate-50 px-4 py-3 text-sm italic text-slate-800">
                  {scenario.promptLine}
                </div>

                <div className="mt-4 space-y-2">
                  {scenario.options.map((opt, optIdx) => {
                    const chosen = pickedIdx === optIdx;
                    let cls =
                      'border-slate-200 bg-white text-slate-800 hover:bg-slate-50';
                    if (isAnswered) {
                      if (opt.isCorrect) {
                        cls = 'border-emerald-600 bg-emerald-50 text-emerald-950';
                      } else if (chosen && !opt.isCorrect) {
                        cls = 'border-rose-500 bg-rose-50 text-rose-950';
                      } else {
                        cls = 'border-slate-200 bg-white text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={opt.text}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [scenario.id]: optIdx,
                          }))
                        }
                        className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 rounded-lg border px-3.5 py-2 text-left text-xs sm:text-sm transition-colors ${cls}`}
                      >
                        <span>{opt.text}</span>
                        {isAnswered && opt.isCorrect && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                        )}
                        {isAnswered && chosen && !opt.isCorrect && (
                          <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {isAnswered && pickedOption && (
                <div
                  className={`rounded-xl border p-4 text-xs leading-relaxed ${
                    pickedOption.isCorrect
                      ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                      : 'border-rose-200 bg-rose-50/70 text-rose-950'
                  }`}
                >
                  <div className="font-semibold">
                    {pickedOption.isCorrect ? 'Lựa chọn chuẩn xác!' : 'Chưa phù hợp.'}
                  </div>
                  <p className="mt-1">{pickedOption.feedback}</p>

                  {pickedOption.isCorrect && (
                    <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-emerald-200/80 pt-2.5">
                      <div>
                        <div className="font-medium text-emerald-900">
                          Đáp lại: &ldquo;{scenario.naturalResponse}&rdquo;
                        </div>
                        <div className="text-emerald-800/80">
                          {scenario.responseVi}
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label="Nghe câu đáp lại"
                        onClick={() => speakEnglish(scenario.naturalResponse, 0.94)}
                        className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-white border border-emerald-200 text-emerald-800 hover:bg-emerald-100"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
