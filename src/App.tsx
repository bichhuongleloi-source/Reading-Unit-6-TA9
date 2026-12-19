import { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { ConceptInspector } from './components/ConceptInspector';
import { GrammarPronunciationView } from './components/GrammarPronunciationView';
import { MindmapCanvas } from './components/MindmapCanvas';
import { PromisesView } from './components/PromisesView';
import { QuickReviewModal } from './components/QuickReviewModal';
import { TopBar } from './components/TopBar';
import { VocabView } from './components/VocabView';
import {
  ALL_MINDMAP_NODES,
  MINDMAP_BRANCHES,
  VOCAB_ITEMS,
} from './data/unit6Data';
import { useProgress } from './hooks/useProgress';
import { AppView, BranchId, MindmapLeafNode } from './types';

export default function App() {
  const {
    progress,
    toggleMasteredNode,
    markQuizPassed,
    toggleMasteredVocab,
    saveQuickReviewScore,
    resetProgress,
  } = useProgress();

  const [activeView, setActiveView] = useState<AppView>('mindmap');
  const [selectedBranchId, setSelectedBranchId] =
    useState<BranchId>('vocabulary');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('vocab-family');
  // Start with vocabulary & grammar expanded for clean instant orientation
  const [expandedBranchIds, setExpandedBranchIds] = useState<BranchId[]>([
    'vocabulary',
    'pronunciation',
    'grammar',
    'promises',
  ]);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const selectedNodeIndex = useMemo(() => {
    const idx = ALL_MINDMAP_NODES.findIndex((n) => n.id === selectedNodeId);
    return idx >= 0 ? idx : 0;
  }, [selectedNodeId]);

  const selectedNode = ALL_MINDMAP_NODES[selectedNodeIndex];
  const selectedBranch = useMemo(() => {
    return (
      MINDMAP_BRANCHES.find((b) => b.id === selectedNode.branchId) ??
      MINDMAP_BRANCHES[0]
    );
  }, [selectedNode]);

  const overallPercent = Math.round(
    (progress.masteredNodeIds.length / ALL_MINDMAP_NODES.length) * 100
  );

  const handleToggleExpandBranch = (branchId: BranchId) => {
    setExpandedBranchIds((prev) =>
      prev.includes(branchId)
        ? prev.filter((id) => id !== branchId)
        : [...prev, branchId]
    );
  };

  const handleSelectBranch = (branchId: BranchId) => {
    setSelectedBranchId(branchId);
    const branch = MINDMAP_BRANCHES.find((b) => b.id === branchId);
    if (branch && branch.nodes[0]) {
      setSelectedNodeId(branch.nodes[0].id);
    }
  };

  const handleSelectNode = (node: MindmapLeafNode) => {
    setSelectedBranchId(node.branchId);
    setSelectedNodeId(node.id);
    setExpandedBranchIds((prev) =>
      prev.includes(node.branchId) ? prev : [...prev, node.branchId]
    );
  };

  const handlePrevNode = () => {
    const nextIdx =
      (selectedNodeIndex - 1 + ALL_MINDMAP_NODES.length) %
      ALL_MINDMAP_NODES.length;
    handleSelectNode(ALL_MINDMAP_NODES[nextIdx]);
  };

  const handleNextNode = () => {
    const nextIdx = (selectedNodeIndex + 1) % ALL_MINDMAP_NODES.length;
    handleSelectNode(ALL_MINDMAP_NODES[nextIdx]);
  };

  const handleExpandAll = () => {
    setExpandedBranchIds(MINDMAP_BRANCHES.map((b) => b.id));
  };

  const handleCollapseAll = () => {
    setExpandedBranchIds([]);
  };

  const handleResetView = () => {
    setExpandedBranchIds(['vocabulary', 'pronunciation', 'grammar', 'promises']);
    setSelectedBranchId('vocabulary');
    setSelectedNodeId('vocab-family');
  };

  const handleOpenBranchStudio = (branchId: BranchId) => {
    if (branchId === 'vocabulary') {
      setActiveView('vocabulary');
    } else if (branchId === 'grammar' || branchId === 'pronunciation') {
      setActiveView('grammar');
    } else {
      setActiveView('promises');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-[#14213D]">
      <TopBar
        activeView={activeView}
        onSelectView={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onStartQuickReview={() => setReviewOpen(true)}
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {activeView === 'mindmap' && (
          <div className="space-y-8">
            {/* Compact editorial title + live study progress summary */}
            <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <div className="text-xs font-medium text-slate-500">
                  Tiếng Anh 9 · Global Success · Unit 6
                </div>
                <h1 className="font-display mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#14213D] [text-wrap:balance]">
                  Bản đồ tư duy sống: Vietnamese Lifestyle: Then and Now
                </h1>
              </div>

              <div className="w-full lg:w-[320px] shrink-0 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>Tiến độ bản đồ</span>
                  <span className="font-mono font-medium tabular-nums text-[#14213D]">
                    {progress.masteredNodeIds.length}/{ALL_MINDMAP_NODES.length}{' '}
                    nút ({overallPercent}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
                  <div
                    className="h-full rounded-full bg-[#1E3A5F] transition-all duration-300"
                    style={{ width: `${overallPercent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="tabular-nums">
                    Từ vựng: {progress.masteredVocabIds.length}/{VOCAB_ITEMS.length}
                  </span>
                  {progress.quickReviewBest ? (
                    <span className="tabular-nums">
                      Kỷ lục 3 phút: {progress.quickReviewBest.score}/
                      {progress.quickReviewBest.total}
                    </span>
                  ) : (
                    <span>Chưa có điểm ôn tập 3 phút</span>
                  )}
                </div>
              </div>
            </section>

            {/* PRIMARY TWO-ZONE SANDBOX: Mindmap Stage + Study/Quiz Inspector */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 xl:col-span-8">
                <MindmapCanvas
                  branches={MINDMAP_BRANCHES}
                  selectedBranchId={selectedBranchId}
                  selectedNodeId={selectedNodeId}
                  expandedBranchIds={expandedBranchIds}
                  masteredNodeIds={progress.masteredNodeIds}
                  quizPassedNodeIds={progress.quizPassedNodeIds}
                  onSelectBranch={handleSelectBranch}
                  onToggleExpandBranch={handleToggleExpandBranch}
                  onSelectNode={handleSelectNode}
                  onExpandAll={handleExpandAll}
                  onCollapseAll={handleCollapseAll}
                  onResetView={handleResetView}
                />
              </div>

              <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-[84px]">
                <ConceptInspector
                  branch={selectedBranch}
                  node={selectedNode}
                  nodeIndex={selectedNodeIndex}
                  totalNodes={ALL_MINDMAP_NODES.length}
                  isMastered={progress.masteredNodeIds.includes(selectedNode.id)}
                  isQuizPassed={progress.quizPassedNodeIds.includes(
                    selectedNode.id
                  )}
                  onToggleMastered={toggleMasteredNode}
                  onQuizPassed={markQuizPassed}
                  onPrevNode={handlePrevNode}
                  onNextNode={handleNextNode}
                />
              </div>
            </div>

            {/* 4-Column Branch Quick Directory below the Mindmap */}
            <section
              aria-label="Khám phá sâu từng nhánh kiến thức"
              className="border-t border-slate-200 pt-8"
            >
              <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#14213D]">
                    Luyện tập sâu theo từng nhánh
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Mở trang chuyên sâu để tra cứu toàn bộ từ vựng, nghe đối chiếu /fl/ – /fr/, phân loại động từ và đóng vai lời hứa.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReviewOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#1E3A5F] hover:underline"
                >
                  Bắt đầu ôn tập nhanh 3 phút
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {MINDMAP_BRANCHES.map((branch) => {
                  const masteredCount = branch.nodes.filter((n) =>
                    progress.masteredNodeIds.includes(n.id)
                  ).length;

                  return (
                    <article
                      key={branch.id}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span
                            className="font-semibold tabular-nums"
                            style={{ color: branch.accentHex }}
                          >
                            {branch.orderLabel}. {branch.titleEn}
                          </span>
                          <span className="tabular-nums">
                            {masteredCount}/{branch.nodes.length}
                          </span>
                        </div>
                        <h3 className="font-display mt-2 text-base font-bold text-[#14213D]">
                          {branch.titleVi}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          {branch.summary}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                        <button
                          type="button"
                          onClick={() => {
                            handleSelectBranch(branch.id);
                            if (!expandedBranchIds.includes(branch.id)) {
                              handleToggleExpandBranch(branch.id);
                            }
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="cursor-pointer text-xs font-medium text-slate-600 hover:text-[#14213D]"
                        >
                          Xem trên bản đồ
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenBranchStudio(branch.id)}
                          className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold hover:underline"
                          style={{ color: branch.accentHex }}
                        >
                          Mở mục
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {activeView === 'vocabulary' && (
          <VocabView
            masteredVocabIds={progress.masteredVocabIds}
            onToggleMasteredVocab={toggleMasteredVocab}
          />
        )}

        {activeView === 'grammar' && <GrammarPronunciationView />}

        {activeView === 'promises' && <PromisesView />}
      </main>

      {/* Clean, quiet footer */}
      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8 text-xs text-slate-500">
          <div>
            Unit 6 Atlas · Hệ thống hóa kiến thức Tiếng Anh 9 (Global Success)
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setReviewOpen(true)}
              className="cursor-pointer font-medium text-[#1E3A5F] hover:underline"
            >
              Ôn tập 3 phút
            </button>

            {confirmReset ? (
              <div className="inline-flex items-center gap-2">
                <span className="text-slate-700">Xóa toàn bộ tiến độ?</span>
                <button
                  type="button"
                  onClick={() => {
                    resetProgress();
                    setConfirmReset(false);
                  }}
                  className="cursor-pointer font-semibold text-rose-700 hover:underline"
                >
                  Xác nhận
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="cursor-pointer text-slate-600 hover:underline"
                >
                  Hủy
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex cursor-pointer items-center gap-1 text-slate-500 hover:text-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Đặt lại tiến độ
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* 3-Minute Quick Review Overlay */}
      <QuickReviewModal
        isOpen={reviewOpen}
        bestScore={progress.quickReviewBest}
        onClose={() => setReviewOpen(false)}
        onComplete={saveQuickReviewScore}
      />
    </div>
  );
}
