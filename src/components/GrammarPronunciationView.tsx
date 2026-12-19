import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  GRAMMAR_VERBS,
  MINIMAL_PAIRS,
  PRONUNCIATION_WORDS,
  UNIT6_ASSETS,
} from '../data/unit6Data';
import { speakEnglish } from '../utils/audio';
import { SafeImage } from './SafeImage';

export function GrammarPronunciationView() {
  const [speechRate, setSpeechRate] = useState<number>(0.96);
  const [sorterIndex, setSorterIndex] = useState(0);
  const [sorterAnswer, setSorterAnswer] = useState<'to-V' | 'V-ing' | null>(null);
  const [sorterScore, setSorterScore] = useState(0);
  const [sorterDone, setSorterDone] = useState(false);

  const drillVerbs = useMemo(() => {
    // Balanced 8-verb interleaved set for quick classroom warm-up
    const ids = [
      'gv-enjoy',
      'gv-decide',
      'gv-avoid',
      'gv-promise',
      'gv-suggest',
      'gv-plan',
      'gv-mind',
      'gv-learn',
    ];
    return ids
      .map((id) => GRAMMAR_VERBS.find((v) => v.id === id))
      .filter((v): v is (typeof GRAMMAR_VERBS)[number] => Boolean(v));
  }, []);

  const toVVerbs = GRAMMAR_VERBS.filter((v) => v.pattern === 'to-V');
  const vIngVerbs = GRAMMAR_VERBS.filter((v) => v.pattern === 'V-ing');
  const flWords = PRONUNCIATION_WORDS.filter((w) => w.cluster === '/fl/');
  const frWords = PRONUNCIATION_WORDS.filter((w) => w.cluster === '/fr/');

  const currentVerb = drillVerbs[sorterIndex];

  const handleSortChoice = (choice: 'to-V' | 'V-ing') => {
    if (sorterAnswer !== null || !currentVerb) return;
    setSorterAnswer(choice);
    if (choice === currentVerb.pattern) {
      setSorterScore((prev) => prev + 1);
    }
  };

  const handleNextVerb = () => {
    if (sorterIndex + 1 >= drillVerbs.length) {
      setSorterDone(true);
    } else {
      setSorterIndex((prev) => prev + 1);
      setSorterAnswer(null);
    }
  };

  const handleResetDrill = () => {
    setSorterIndex(0);
    setSorterAnswer(null);
    setSorterScore(0);
    setSorterDone(false);
  };

  return (
    <div className="space-y-10 animate-panel-in">
      {/* SECTION 1: GRAMMAR MATRIX + INTERACTIVE VERB SORTER */}
      <section className="space-y-6">
        <div className="max-w-3xl">
          <div className="text-xs font-medium text-amber-800">
            02 · Grammar · Verbs + to-infinitive / V-ing
          </div>
          <h1 className="font-display mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#14213D] [text-wrap:balance]">
            Hệ thống ngữ pháp to-V &amp; V-ing và phòng luyện âm /fl/ – /fr/
          </h1>
          <p className="mt-2 text-sm sm:text-base leading-relaxed text-slate-600">
            Phân loại nhanh động từ để ghi nhớ phản xạ đúng, sau đó luyện nghe và đối chiếu trực tiếp hai cụm phụ âm đầu của Unit 6.
          </p>
        </div>

        {/* Interactive Verb Sorter */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#14213D]">
                Bài tập phân loại nhanh: Theo sau là to-V hay V-ing?
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Chọn đúng cấu trúc cho từng động từ trọng tâm trong Unit 6.
              </p>
            </div>
            <div className="text-sm font-semibold tabular-nums text-amber-800">
              Điểm: {sorterScore}/{drillVerbs.length}
            </div>
          </div>

          {sorterDone ? (
            <div className="py-8 text-center space-y-4">
              <div className="font-display text-2xl font-bold text-[#14213D]">
                Hoàn thành {sorterScore}/{drillVerbs.length} động từ
              </div>
              <p className="text-sm text-slate-600">
                {sorterScore === drillVerbs.length
                  ? 'Tuyệt vời! Bạn đã phân biệt chắc chắn cả hai nhóm động từ.'
                  : 'Xem lại bảng tổng hợp ngay bên dưới rồi thử lại để đạt điểm tối đa.'}
              </p>
              <button
                type="button"
                onClick={handleResetDrill}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#1E3A5F] px-4 py-2 text-sm font-medium text-white hover:bg-[#162d4b]"
              >
                <RotateCcw className="h-4 w-4" />
                Làm lại bài tập
              </button>
            </div>
          ) : (
            <div className="pt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 space-y-2">
                <div className="text-xs font-medium tabular-nums text-slate-500">
                  Câu {sorterIndex + 1}/{drillVerbs.length}
                </div>
                <div className="font-display text-3xl sm:text-4xl font-bold text-[#14213D]">
                  {currentVerb.verb}
                </div>
                <div className="text-sm text-slate-600">
                  Nghĩa: {currentVerb.meaning}
                </div>
              </div>

              <div className="lg:col-span-7 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  {(['to-V', 'V-ing'] as const).map((choice) => {
                    const isPicked = sorterAnswer === choice;
                    const isRight = currentVerb.pattern === choice;
                    let cls =
                      'border-slate-200 bg-slate-50/60 text-[#14213D] hover:bg-slate-100';
                    if (sorterAnswer !== null) {
                      if (isRight) {
                        cls = 'border-emerald-600 bg-emerald-50 text-emerald-950';
                      } else if (isPicked && !isRight) {
                        cls = 'border-rose-500 bg-rose-50 text-rose-950';
                      } else {
                        cls = 'border-slate-200 bg-white text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={choice}
                        type="button"
                        onClick={() => handleSortChoice(choice)}
                        className={`flex min-h-[60px] cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 font-mono text-base font-semibold transition-colors ${cls}`}
                      >
                        <span>+ {choice}</span>
                        {sorterAnswer !== null && isRight && (
                          <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                        )}
                        {sorterAnswer !== null && isPicked && !isRight && (
                          <XCircle className="h-5 w-5 text-rose-600" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {sorterAnswer !== null && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="text-xs leading-relaxed text-slate-700">
                      <span className="font-semibold text-[#14213D]">
                        {sorterAnswer === currentVerb.pattern
                          ? 'Chính xác: '
                          : `Đáp án đúng là ${currentVerb.pattern}: `}
                      </span>
                      <span className="italic">{currentVerb.exampleEn}</span>
                      <div className="text-slate-500 mt-0.5">
                        {currentVerb.exampleVi}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleNextVerb}
                      className="shrink-0 cursor-pointer rounded-lg bg-[#14213D] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E3A5F]"
                    >
                      {sorterIndex + 1 === drillVerbs.length ? 'Xem kết quả' : 'Câu tiếp'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Two-column Reference Matrix */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Verbs + to-V */}
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 bg-amber-50/70 px-5 py-4">
              <div className="font-mono text-xs font-medium text-amber-800">
                S + V + to-infinitive (phủ định: not to-V)
              </div>
              <h2 className="font-display mt-1 text-lg font-bold text-[#14213D]">
                Nhóm động từ đi với to-V
              </h2>
            </div>
            <div className="divide-y divide-slate-100">
              {toVVerbs.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 px-5 py-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="font-semibold text-[#14213D]">
                        {item.verb}
                      </span>
                      <span className="text-xs text-slate-500">{item.meaning}</span>
                    </div>
                    <p className="mt-0.5 text-xs italic text-slate-600">
                      {item.exampleEn}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Nghe ví dụ ${item.verb}`}
                    onClick={() => speakEnglish(item.exampleEn, speechRate)}
                    className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Verbs + V-ing */}
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 bg-teal-50/70 px-5 py-4">
              <div className="font-mono text-xs font-medium text-teal-800">
                S + V + V-ing (phủ định: not V-ing)
              </div>
              <h2 className="font-display mt-1 text-lg font-bold text-[#14213D]">
                Nhóm động từ đi với V-ing
              </h2>
            </div>
            <div className="divide-y divide-slate-100">
              {vIngVerbs.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 px-5 py-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="font-semibold text-[#14213D]">
                        {item.verb}
                      </span>
                      <span className="text-xs text-slate-500">{item.meaning}</span>
                    </div>
                    <p className="mt-0.5 text-xs italic text-slate-600">
                      {item.exampleEn}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Nghe ví dụ ${item.verb}`}
                    onClick={() => speakEnglish(item.exampleEn, speechRate)}
                    className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: PRONUNCIATION /fl/ vs /fr/ LAB */}
      <section className="space-y-6 border-t border-slate-200 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="lg:col-span-7 flex flex-col justify-center p-6 sm:p-8">
            <div className="text-xs font-medium text-blue-800">
              03 · Pronunciation · /fl/ vs /fr/
            </div>
            <h2 className="font-display mt-1.5 text-2xl font-bold text-[#14213D]">
              Phòng luyện phân biệt cụm âm /fl/ và /fr/
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Với <span className="font-mono font-medium text-[#14213D]">/fl/</span>, nâng đầu lưỡi chạm nướu trên ngay sau âm /f/. Với{' '}
              <span className="font-mono font-medium text-[#14213D]">/fr/</span>, hơi tròn môi và cuộn nhẹ lưỡi ra sau, không chạm vòm miệng.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="text-xs font-medium text-slate-600">Tốc độ đọc:</span>
              <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setSpeechRate(0.96)}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium ${
                    speechRate === 0.96
                      ? 'bg-white text-[#14213D] shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  Chuẩn (1.0x)
                </button>
                <button
                  type="button"
                  onClick={() => setSpeechRate(0.72)}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium ${
                    speechRate === 0.72
                      ? 'bg-white text-[#14213D] shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  Chậm (0.72x)
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-50">
            <SafeImage
              src={UNIT6_ASSETS.pronunciationStudio}
              alt="Minh họa sóng âm và các từ khóa luyện phát âm /fl/ và /fr/"
              className="h-full w-full object-cover min-h-[220px] lg:h-full"
              fallbackTitle="/fl/ & /fr/"
              accentHex="#1D4ED8"
            />
          </div>
        </div>

        {/* Minimal Pairs Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {MINIMAL_PAIRS.map((pair) => (
            <div
              key={pair.id}
              className="rounded-xl border border-slate-200 bg-white p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span>Cặp từ đối chiếu</span>
                <button
                  type="button"
                  onClick={() =>
                    speakEnglish(`${pair.flWord}. ${pair.frWord}.`, speechRate)
                  }
                  className="inline-flex cursor-pointer items-center gap-1 font-medium text-blue-700 hover:text-blue-900"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Nghe cả cặp
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => speakEnglish(pair.flWord, speechRate)}
                  className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-left hover:bg-blue-50/60"
                >
                  <div className="font-display text-base font-bold text-[#14213D]">
                    {pair.flWord}
                  </div>
                  <div className="font-mono text-[11px] text-blue-700">
                    {pair.flIpa}
                  </div>
                  <div className="mt-1 text-xs text-slate-600">
                    {pair.flMeaning}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => speakEnglish(pair.frWord, speechRate)}
                  className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-left hover:bg-indigo-50/60"
                >
                  <div className="font-display text-base font-bold text-[#14213D]">
                    {pair.frWord}
                  </div>
                  <div className="font-mono text-[11px] text-indigo-700">
                    {pair.frIpa}
                  </div>
                  <div className="mt-1 text-xs text-slate-600">
                    {pair.frMeaning}
                  </div>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Two columns: /fl/ words vs /fr/ words */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            { title: 'Cụm âm /fl/', subtitle: 'Răng môi → lưỡi chạm lợi trên', words: flWords },
            { title: 'Cụm âm /fr/', subtitle: 'Răng môi → hơi tròn môi, cuộn lưỡi', words: frWords },
          ].map((group) => (
            <div
              key={group.title}
              className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
            >
              <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5">
                <h3 className="font-display text-base font-bold text-[#14213D]">
                  {group.title}
                </h3>
                <p className="text-xs text-slate-500">{group.subtitle}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-slate-100">
                {group.words.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => speakEnglish(item.word, speechRate)}
                    className="flex cursor-pointer items-start justify-between gap-2 bg-white p-4 text-left transition-colors hover:bg-blue-50/40"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-[#14213D]">
                        {item.word}
                      </div>
                      <div className="font-mono text-[11px] text-blue-700">
                        {item.ipa}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-600">
                        {item.meaning}
                      </div>
                    </div>
                    <Volume2 className="h-4 w-4 shrink-0 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
