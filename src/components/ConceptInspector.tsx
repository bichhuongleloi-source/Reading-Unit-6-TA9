import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  RotateCw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { MindmapBranch, MindmapLeafNode } from '../types';
import { speakEnglish } from '../utils/audio';
import { SafeImage } from './SafeImage';

interface ConceptInspectorProps {
  branch: MindmapBranch;
  node: MindmapLeafNode;
  nodeIndex: number;
  totalNodes: number;
  isMastered: boolean;
  isQuizPassed: boolean;
  onToggleMastered: (nodeId: string) => void;
  onQuizPassed: (nodeId: string) => void;
  onPrevNode: () => void;
  onNextNode: () => void;
}

export function ConceptInspector({
  branch,
  node,
  nodeIndex,
  totalNodes,
  isMastered,
  isQuizPassed,
  onToggleMastered,
  onQuizPassed,
  onPrevNode,
  onNextNode,
}: ConceptInspectorProps) {
  const [flipped, setFlipped] = useState(false);
  const [speakingRate, setSpeakingRate] = useState<number | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  // Reset flip and quiz selection when switching nodes
  useEffect(() => {
    setFlipped(false);
    setSelectedOption(null);
  }, [node.id]);

  const handleSpeak = (text: string, rate: number) => {
    setSpeakingRate(rate);
    speakEnglish(text, rate, () => setSpeakingRate(null));
  };

  const handleSelectQuizOption = (idx: number) => {
    setSelectedOption(idx);
    if (idx === node.miniQuiz.correctIndex) {
      onQuizPassed(node.id);
    }
  };

  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === node.miniQuiz.correctIndex;

  return (
    <aside
      key={node.id}
      aria-label="Thẻ kiến thức và câu hỏi nhanh"
      className="animate-panel-in flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5"
    >
      {/* Header metadata (clean unboxed text with separators) */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
            <span className="font-semibold" style={{ color: branch.accentHex }}>
              {branch.titleEn}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              Thẻ {nodeIndex + 1}/{totalNodes}
            </span>
            {isMastered && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-teal-700">Đã thuộc</span>
              </>
            )}
          </div>
          <h2 className="font-display mt-1 text-lg font-bold leading-snug text-[#14213D]">
            {node.title}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => onToggleMastered(node.id)}
          className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] focus-visible:ring-offset-1 ${
            isMastered
              ? 'border-teal-700 bg-teal-700 text-white hover:bg-teal-800'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Check className="h-3.5 w-3.5" />
          {isMastered ? 'Đã thuộc' : 'Đánh dấu thuộc'}
        </button>
      </div>

      {/* Subtle contextual artwork strip for branches that have custom art */}
      {branch.imagePath && (
        <div className="overflow-hidden rounded-xl border border-slate-100 aspect-[16/7] bg-slate-50">
          <SafeImage
            src={branch.imagePath}
            alt={branch.imageAlt ?? branch.titleVi}
            className="h-full w-full object-cover"
            fallbackTitle={branch.titleEn}
            accentHex={branch.accentHex}
          />
        </div>
      )}

      {/* 3D INTERACTIVE FLIP FLASHCARD */}
      <div className="perspective-1000">
        <div
          role="button"
          tabIndex={0}
          aria-pressed={flipped}
          aria-label="Chạm để lật thẻ flashcard"
          onClick={() => setFlipped((prev) => !prev)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setFlipped((prev) => !prev);
            }
          }}
          className={`grid w-full cursor-pointer preserve-3d transition-transform duration-300 ${
            flipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* Card Front */}
          <div
            style={{ borderColor: `${branch.accentHex}40` }}
            className="backface-hidden [grid-area:1/1] flex min-h-[248px] flex-col justify-between rounded-xl border bg-slate-50/70 p-5"
          >
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
              <span>{node.frontLabel}</span>
              <span className="inline-flex shrink-0 items-center gap-1 font-medium text-slate-600">
                <RotateCw className="h-3.5 w-3.5" />
                Mặt trước
              </span>
            </div>

            <div className="py-4">
              <div className="font-display text-xl font-bold leading-snug text-[#14213D]">
                {node.frontMain}
              </div>
              {node.frontSub && (
                <div className="mt-2 font-mono text-xs leading-relaxed text-slate-600">
                  {node.frontSub}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>Chạm vào thẻ để xem nghĩa &amp; ví dụ</span>
              <div
                className="flex items-center gap-1.5"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => handleSpeak(node.audioText, 0.96)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  {speakingRate === 0.96 ? 'Đang đọc...' : 'Nghe'}
                </button>
                <button
                  type="button"
                  onClick={() => handleSpeak(node.audioText, 0.72)}
                  className="cursor-pointer rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                >
                  {speakingRate === 0.72 ? '...' : 'Chậm'}
                </button>
              </div>
            </div>
          </div>

          {/* Card Back */}
          <div
            style={{
              borderColor: branch.accentHex,
              backgroundColor: `${branch.accentHex}0D`,
            }}
            className="backface-hidden rotate-y-180 [grid-area:1/1] flex min-h-[248px] flex-col justify-between rounded-xl border p-5"
          >
            <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
              <span className="font-semibold" style={{ color: branch.accentHex }}>
                Nghĩa &amp; ghi nhớ
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 font-medium text-slate-600">
                <RotateCw className="h-3.5 w-3.5" />
                Mặt sau
              </span>
            </div>

            <div className="py-3 space-y-2">
              <div className="text-base font-bold leading-snug text-[#14213D]">
                {node.backMeaning}
              </div>
              <p className="text-xs leading-relaxed text-slate-700">
                {node.backDetail}
              </p>
              <div className="pt-1 text-xs leading-relaxed text-slate-800">
                <span className="font-semibold">Ví dụ: </span>
                <span className="italic">{node.exampleEn}</span>
                <div className="text-slate-600 mt-0.5">{node.exampleVi}</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-slate-600">
              <span className="min-w-0 flex-1 leading-snug">
                Mẹo: {node.memoryTip}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSpeak(node.exampleEn, 0.94);
                }}
                className="shrink-0 inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                <Volume2 className="h-3.5 w-3.5" />
                Nghe câu
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Optional Then vs. Now compact comparison */}
      {node.thenVsNow && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs">
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="font-semibold text-slate-700">Then (Ngày xưa)</div>
            <p className="mt-1 leading-relaxed text-slate-600">{node.thenVsNow.then}</p>
          </div>
          <div className="rounded-lg bg-teal-50/60 p-3">
            <div className="font-semibold text-teal-800">Now (Ngày nay)</div>
            <p className="mt-1 leading-relaxed text-slate-700">{node.thenVsNow.now}</p>
          </div>
        </div>
      )}

      {/* EMBEDDED MINI-QUIZ */}
      <div className="border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <h3 className="font-display text-sm font-bold text-[#14213D]">
            Tự kiểm tra nhanh
          </h3>
          {isQuizPassed && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Đã hoàn thành
            </span>
          )}
        </div>

        <p className="text-sm font-medium leading-relaxed text-slate-800">
          {node.miniQuiz.question}
        </p>

        {node.miniQuiz.audioText && (
          <button
            type="button"
            onClick={() => handleSpeak(node.miniQuiz.audioText!, 0.9)}
            className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            <Volume2 className="h-3.5 w-3.5" />
            Nghe gợi ý phát âm
          </button>
        )}

        <div className="mt-3 space-y-2">
          {node.miniQuiz.options.map((opt, idx) => {
            const isChosen = selectedOption === idx;
            const isOptionCorrect = idx === node.miniQuiz.correctIndex;

            let optionClass =
              'border-slate-200 bg-white text-slate-800 hover:bg-slate-50';
            if (isAnswered) {
              if (isOptionCorrect) {
                optionClass =
                  'border-emerald-600 bg-emerald-50 text-emerald-950';
              } else if (isChosen && !isOptionCorrect) {
                optionClass = 'border-rose-500 bg-rose-50 text-rose-950';
              } else {
                optionClass = 'border-slate-200 bg-white text-slate-400';
              }
            }

            return (
              <button
                key={opt}
                type="button"
                onClick={() => handleSelectQuizOption(idx)}
                className={`flex min-h-[42px] w-full cursor-pointer items-center justify-between gap-3 rounded-lg border px-3.5 py-2 text-left text-xs sm:text-sm transition-colors ${optionClass}`}
              >
                <span>{opt}</span>
                {isAnswered && isOptionCorrect && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                )}
                {isAnswered && isChosen && !isOptionCorrect && (
                  <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                )}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div
            className={`mt-3 rounded-lg border p-3 text-xs leading-relaxed ${
              isCorrect
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                : 'border-rose-200 bg-rose-50/70 text-rose-900'
            }`}
          >
            <div className="font-semibold">
              {isCorrect ? 'Chính xác!' : 'Chưa đúng — thử nhớ lại nhé.'}
            </div>
            <p className="mt-1">{node.miniQuiz.explanation}</p>
          </div>
        )}
      </div>

      {/* Prev / Next Navigation Footer */}
      <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={onPrevNode}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Trước
        </button>
        <button
          type="button"
          onClick={onNextNode}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#14213D] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#1E3A5F]"
        >
          Tiếp theo
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </aside>
  );
}
