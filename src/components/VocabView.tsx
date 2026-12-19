import { useMemo, useState } from 'react';
import { Check, Eye, EyeOff, Search, Volume2 } from 'lucide-react';
import { UNIT6_ASSETS, VOCAB_ITEMS } from '../data/unit6Data';
import { VocabCategory } from '../types';
import { speakEnglish } from '../utils/audio';
import { SafeImage } from './SafeImage';

interface VocabViewProps {
  masteredVocabIds: string[];
  onToggleMasteredVocab: (vocabId: string) => void;
}

type FilterMode = 'all' | VocabCategory | 'unmastered';

const FILTER_TABS: { id: FilterMode; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'family', label: 'Gia đình' },
  { id: 'learning', label: 'Học tập' },
  { id: 'lifestyle', label: 'Lối sống' },
  { id: 'unmastered', label: 'Chưa thuộc' },
];

export function VocabView({
  masteredVocabIds,
  onToggleMasteredVocab,
}: VocabViewProps) {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [query, setQuery] = useState('');
  const [hideMeaningMode, setHideMeaningMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VOCAB_ITEMS.filter((item) => {
      if (filter === 'unmastered' && masteredVocabIds.includes(item.id)) {
        return false;
      }
      if (
        filter !== 'all' &&
        filter !== 'unmastered' &&
        item.category !== filter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.word.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.exampleEn.toLowerCase().includes(q)
      );
    });
  }, [filter, query, masteredVocabIds]);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-8 animate-panel-in">
      {/* Editorial 2-column intro */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="lg:col-span-7 flex flex-col justify-center p-6 sm:p-8">
          <div className="text-xs font-medium text-teal-800">
            01 · Vocabulary · {masteredVocabIds.length}/{VOCAB_ITEMS.length} từ đã thuộc
          </div>
          <h1 className="font-display mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#14213D] [text-wrap:balance]">
            Kho từ vựng Unit 6: Lối sống Việt Nam xưa và nay
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-slate-600">
            Nghe phát âm chuẩn, bật chế độ ẩn nghĩa để tự nhẩm nhớ trước khi mở đáp án, và đánh dấu các từ bạn đã nắm vững.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setHideMeaningMode((prev) => !prev);
                setRevealedIds([]);
              }}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-xs sm:text-sm font-medium transition-colors ${
                hideMeaningMode
                  ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                  : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              {hideMeaningMode ? (
                <Eye className="h-4 w-4" />
              ) : (
                <EyeOff className="h-4 w-4" />
              )}
              {hideMeaningMode ? 'Đang ẩn nghĩa (bấm để hiện)' : 'Ẩn nghĩa để tự ôn'}
            </button>
            <span className="text-xs text-slate-500">
              Tiến độ tự động lưu trên thiết bị này.
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 bg-slate-50">
          <SafeImage
            src={UNIT6_ASSETS.vocabFamily}
            alt="Minh họa đại gia đình truyền thống Việt Nam và gia đình hạt nhân hiện đại"
            className="h-full w-full object-cover min-h-[220px] lg:h-full"
            fallbackTitle="Vocabulary"
            accentHex="#0F766E"
          />
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Lọc nhóm từ vựng"
          className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-200/60 p-1"
        >
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-white text-[#14213D] shadow-sm'
                    : 'text-slate-600 hover:text-[#14213D]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm từ tiếng Anh hoặc nghĩa..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-[#14213D] placeholder:text-slate-400 focus:border-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15"
          />
        </div>
      </div>

      {/* Vocabulary Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm text-slate-600">
            {filter === 'unmastered'
              ? 'Bạn đã đánh dấu thuộc toàn bộ từ vựng Unit 6.'
              : 'Không tìm thấy từ vựng phù hợp với từ khóa hiện tại.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => {
            const isMastered = masteredVocabIds.includes(item.id);
            const isMeaningVisible =
              !hideMeaningMode || revealedIds.includes(item.id);

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs text-slate-500">
                      <span>{item.categoryLabel}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{item.type}</span>
                      <span aria-hidden="true"> · </span>
                      <span>
                        {item.eraTag === 'Then'
                          ? 'Xưa'
                          : item.eraTag === 'Now'
                          ? 'Nay'
                          : 'Xưa & Nay'}
                      </span>
                    </div>

                    <button
                      type="button"
                      aria-label={`Nghe phát âm ${item.word}`}
                      onClick={() => speakEnglish(item.word, 0.94)}
                      className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-[#14213D]"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>

                  <h2 className="font-display mt-2 text-lg font-bold text-[#14213D]">
                    {item.word}
                  </h2>
                  <div className="font-mono text-xs text-slate-500">{item.ipa}</div>

                  {isMeaningVisible ? (
                    <div className="mt-3 space-y-2">
                      <p className="text-sm font-semibold text-teal-800">
                        {item.meaning}
                      </p>
                      <p className="text-xs leading-relaxed text-slate-700 italic">
                        {item.exampleEn}
                      </p>
                      <p className="text-xs leading-relaxed text-slate-500">
                        {item.exampleVi}
                      </p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleReveal(item.id)}
                      className="mt-3 w-full cursor-pointer rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-center text-xs font-medium text-slate-600 hover:bg-slate-100"
                    >
                      Chạm để xem nghĩa và ví dụ
                    </button>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => speakEnglish(item.exampleEn, 0.94)}
                    className="cursor-pointer text-xs font-medium text-slate-600 hover:text-[#14213D]"
                  >
                    Nghe câu ví dụ
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleMasteredVocab(item.id)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                      isMastered
                        ? 'border-teal-700 bg-teal-700 text-white'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    {isMastered ? 'Đã thuộc' : 'Chưa thuộc'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
