import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Maximize2,
  Minimize2,
  RotateCcw,
  Search,
} from 'lucide-react';
import { UNIT6_ASSETS } from '../data/unit6Data';
import { BranchId, MindmapBranch, MindmapLeafNode } from '../types';
import { SafeImage } from './SafeImage';

interface MindmapCanvasProps {
  branches: MindmapBranch[];
  selectedBranchId: BranchId;
  selectedNodeId: string;
  expandedBranchIds: BranchId[];
  masteredNodeIds: string[];
  quizPassedNodeIds: string[];
  onSelectBranch: (branchId: BranchId) => void;
  onToggleExpandBranch: (branchId: BranchId) => void;
  onSelectNode: (node: MindmapLeafNode) => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  onResetView: () => void;
}

interface BranchLayoutConfig {
  id: BranchId;
  // Coordinates in 1000 x 620 logical SVG canvas
  cx: number;
  cy: number;
  side: 'left' | 'right';
  leafPositions: { x: number; y: number }[];
}

const DESKTOP_LAYOUT: Record<BranchId, BranchLayoutConfig> = {
  vocabulary: {
    id: 'vocabulary',
    cx: 312,
    cy: 170,
    side: 'left',
    leafPositions: [
      { x: 108, y: 74 },
      { x: 108, y: 140 },
      { x: 108, y: 206 },
      { x: 108, y: 272 },
    ],
  },
  grammar: {
    id: 'grammar',
    cx: 312,
    cy: 452,
    side: 'left',
    leafPositions: [
      { x: 108, y: 354 },
      { x: 108, y: 420 },
      { x: 108, y: 486 },
      { x: 108, y: 552 },
    ],
  },
  pronunciation: {
    id: 'pronunciation',
    cx: 688,
    cy: 170,
    side: 'right',
    leafPositions: [
      { x: 892, y: 74 },
      { x: 892, y: 140 },
      { x: 892, y: 206 },
      { x: 892, y: 272 },
    ],
  },
  promises: {
    id: 'promises',
    cx: 688,
    cy: 452,
    side: 'right',
    leafPositions: [
      { x: 892, y: 354 },
      { x: 892, y: 420 },
      { x: 892, y: 486 },
      { x: 892, y: 552 },
    ],
  },
};

const CENTER_X = 500;
const CENTER_Y = 310;

function curvePath(x1: number, y1: number, x2: number, y2: number): string {
  const dx = (x2 - x1) * 0.52;
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}

export function MindmapCanvas({
  branches,
  selectedBranchId,
  selectedNodeId,
  expandedBranchIds,
  masteredNodeIds,
  quizPassedNodeIds,
  onSelectBranch,
  onToggleExpandBranch,
  onSelectNode,
  onExpandAll,
  onCollapseAll,
  onResetView,
}: MindmapCanvasProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesSearch = useMemo(() => {
    return (node: MindmapLeafNode) => {
      if (!normalizedQuery) return true;
      return (
        node.title.toLowerCase().includes(normalizedQuery) ||
        node.shortTitle.toLowerCase().includes(normalizedQuery) ||
        node.frontMain.toLowerCase().includes(normalizedQuery) ||
        node.backMeaning.toLowerCase().includes(normalizedQuery)
      );
    };
  }, [normalizedQuery]);

  const handleBranchClick = (branch: MindmapBranch) => {
    onSelectBranch(branch.id);
    if (!expandedBranchIds.includes(branch.id)) {
      onToggleExpandBranch(branch.id);
    } else if (branch.id === selectedBranchId) {
      onToggleExpandBranch(branch.id);
    }
  };

  return (
    <section
      aria-label="Bản đồ tư duy tương tác Unit 6"
      className="flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden"
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-4 py-3 sm:px-5">
        <div className="relative min-w-[200px] flex-1 max-w-xs">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm từ vựng, /fl/, promise..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-1.5 pl-9 pr-3 text-sm text-[#14213D] placeholder:text-slate-400 focus:border-[#1E3A5F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onExpandAll}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            Mở rộng tất cả
          </button>
          <button
            type="button"
            onClick={onCollapseAll}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            Thu gọn
          </button>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              onResetView();
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Đặt lại
          </button>
        </div>
      </div>

      {/* DESKTOP RADIAL SVG MINDMAP STAGE (xl+) */}
      <div className="hidden xl:block relative atlas-dot-grid w-full aspect-[1000/620] min-h-[540px] max-h-[680px]">
        {/* Crisp Curved SVG Connectors */}
        <svg
          viewBox="0 0 1000 620"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {branches.map((branch) => {
            const layout = DESKTOP_LAYOUT[branch.id];
            const isBranchExpanded =
              expandedBranchIds.includes(branch.id) || normalizedQuery.length > 0;
            const isBranchSelected = selectedBranchId === branch.id;

            const centerAnchorX = layout.side === 'left' ? CENTER_X - 88 : CENTER_X + 88;
            const branchAnchorX = layout.side === 'left' ? layout.cx + 76 : layout.cx - 76;
            const leafEdgeAnchorX = layout.side === 'left' ? layout.cx - 76 : layout.cx + 76;

            return (
              <g key={branch.id}>
                {/* Base curve: Center -> Branch */}
                <path
                  d={curvePath(centerAnchorX, CENTER_Y, branchAnchorX, layout.cy)}
                  fill="none"
                  stroke={isBranchSelected ? branch.accentHex : '#CBD5E1'}
                  strokeWidth={isBranchSelected ? 3 : 2}
                  strokeOpacity={isBranchSelected ? 0.9 : 0.75}
                />
                {/* Subtle animated flow dash on active branch */}
                {isBranchSelected && (
                  <path
                    d={curvePath(centerAnchorX, CENTER_Y, branchAnchorX, layout.cy)}
                    fill="none"
                    stroke={branch.accentHex}
                    strokeWidth={3}
                    strokeDasharray="6 8"
                    strokeOpacity={0.45}
                    className="animate-dash-flow"
                  />
                )}

                {/* Curves: Branch -> Leaf Nodes */}
                {isBranchExpanded &&
                  branch.nodes.map((node, idx) => {
                    const leafPos = layout.leafPositions[idx];
                    const isNodeActive = selectedNodeId === node.id;
                    const matched = matchesSearch(node);
                    const leafTargetX =
                      layout.side === 'left' ? leafPos.x + 82 : leafPos.x - 82;

                    return (
                      <path
                        key={node.id}
                        d={curvePath(leafEdgeAnchorX, layout.cy, leafTargetX, leafPos.y)}
                        fill="none"
                        stroke={
                          isNodeActive
                            ? branch.accentHex
                            : matched
                            ? `${branch.accentHex}66`
                            : '#E2E8F0'
                        }
                        strokeWidth={isNodeActive ? 2.5 : 1.75}
                        strokeDasharray={isNodeActive ? undefined : '4 4'}
                      />
                    );
                  })}
              </g>
            );
          })}
        </svg>

        {/* CENTER HUB NODE */}
        <div
          style={{
            left: `${(CENTER_X / 1000) * 100}%`,
            top: `${(CENTER_Y / 620) * 100}%`,
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2 w-[17.6%] max-w-[172px] rounded-2xl border-2 border-[#1E3A5F] bg-white p-2 shadow-sm"
        >
          <div className="overflow-hidden rounded-lg aspect-[16/10] bg-slate-100">
            <SafeImage
              src={UNIT6_ASSETS.heroThenNow}
              alt="Việt Nam xưa và nay — Unit 6 Tiếng Anh 9"
              className="h-full w-full object-cover"
              fallbackTitle="Unit 6"
            />
          </div>
          <div className="pt-2 pb-1 text-center">
            <div className="text-[11px] font-medium text-slate-500">
              Unit 6 · Global Success 9
            </div>
            <div className="font-display text-sm font-bold leading-snug text-[#14213D]">
              Vietnamese Lifestyle
            </div>
            <div className="text-[11px] text-slate-600">Then &amp; Now</div>
          </div>
        </div>

        {/* 4 PRIMARY BRANCH NODES + EXPANDED LEAVES */}
        {branches.map((branch) => {
          const layout = DESKTOP_LAYOUT[branch.id];
          const isExpanded =
            expandedBranchIds.includes(branch.id) || normalizedQuery.length > 0;
          const isSelected = selectedBranchId === branch.id;
          const masteredCount = branch.nodes.filter((n) =>
            masteredNodeIds.includes(n.id)
          ).length;

          return (
            <div key={branch.id}>
              {/* Primary Branch Button */}
              <button
                type="button"
                onClick={() => handleBranchClick(branch)}
                style={{
                  left: `${(layout.cx / 1000) * 100}%`,
                  top: `${(layout.cy / 620) * 100}%`,
                  borderColor: isSelected ? branch.accentHex : undefined,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-[15.2%] max-w-[152px] cursor-pointer rounded-xl border bg-white px-3 py-2.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                  isSelected
                    ? 'border-2 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-[11px] font-semibold tabular-nums"
                    style={{ color: branch.accentHex }}
                  >
                    {branch.orderLabel}
                  </span>
                  <span className="text-[11px] font-medium tabular-nums text-slate-500">
                    {masteredCount}/{branch.nodes.length}
                  </span>
                </div>
                <div className="font-display mt-0.5 text-[13px] font-bold leading-tight text-[#14213D]">
                  {branch.titleEn}
                </div>
                <div className="mt-0.5 flex items-center justify-between text-[11px] text-slate-600">
                  <span className="truncate">{branch.titleVi}</span>
                  {isExpanded ? (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  )}
                </div>
              </button>

              {/* Child Leaf Concept Nodes */}
              {isExpanded &&
                branch.nodes.map((node, idx) => {
                  const pos = layout.leafPositions[idx];
                  const isActive = selectedNodeId === node.id;
                  const isMastered = masteredNodeIds.includes(node.id);
                  const isPassed = quizPassedNodeIds.includes(node.id);
                  const matched = matchesSearch(node);

                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => onSelectNode(node)}
                      style={{
                        left: `${(pos.x / 1000) * 100}%`,
                        top: `${(pos.y / 620) * 100}%`,
                        borderColor: isActive ? branch.accentHex : undefined,
                        backgroundColor: isActive ? `${branch.accentHex}0D` : undefined,
                      }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 w-[18.4%] max-w-[174px] cursor-pointer rounded-lg border px-2.5 py-2 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${
                        isActive
                          ? 'bg-white shadow-sm'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      } ${matched ? 'opacity-100' : 'opacity-30'}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-[#14213D]">
                          {node.shortTitle}
                        </span>
                        {(isMastered || isPassed) && (
                          <CheckCircle2
                            aria-label={isMastered ? 'Đã thuộc' : 'Đã làm đúng quiz'}
                            className="h-3.5 w-3.5 shrink-0"
                            style={{ color: isMastered ? branch.accentHex : '#64748B' }}
                          />
                        )}
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-slate-500">
                        {isMastered
                          ? 'Đã thuộc'
                          : isPassed
                          ? 'Đã qua câu hỏi nhanh'
                          : 'Chạm để mở thẻ'}
                      </div>
                    </button>
                  );
                })}
            </div>
          );
        })}
      </div>

      {/* MOBILE, TABLET & COMPACT LAPTOP TREE LAYOUT (< xl) */}
      <div className="xl:hidden atlas-dot-grid p-4 space-y-3">
        <div className="flex items-center gap-3 rounded-xl border border-[#1E3A5F]/25 bg-white p-3">
          <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
            <SafeImage
              src={UNIT6_ASSETS.heroThenNow}
              alt="Unit 6: Vietnamese Lifestyle Then and Now"
              className="h-full w-full object-cover"
              fallbackTitle="Unit 6"
            />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-slate-500">
              Unit 6 · Global Success 9
            </div>
            <div className="font-display text-sm font-bold text-[#14213D] truncate">
              Vietnamese Lifestyle: Then &amp; Now
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          {branches.map((branch) => {
            const isExpanded =
              expandedBranchIds.includes(branch.id) || normalizedQuery.length > 0;
            const visibleNodes = branch.nodes.filter(matchesSearch);
            const masteredCount = branch.nodes.filter((n) =>
              masteredNodeIds.includes(n.id)
            ).length;

            if (normalizedQuery && visibleNodes.length === 0) return null;

            return (
              <div
                key={branch.id}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => handleBranchClick(branch)}
                  className="flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span
                        className="font-semibold tabular-nums"
                        style={{ color: branch.accentHex }}
                      >
                        {branch.orderLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{branch.titleVi}</span>
                    </div>
                    <div className="font-display text-sm font-bold text-[#14213D]">
                      {branch.titleEn}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-medium tabular-nums text-slate-500">
                      {masteredCount}/{branch.nodes.length}
                    </span>
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4 text-slate-400" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-slate-400" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 border-t border-slate-100 bg-slate-50/50 p-3">
                    {visibleNodes.map((node) => {
                      const isActive = selectedNodeId === node.id;
                      const isMastered = masteredNodeIds.includes(node.id);
                      return (
                        <button
                          key={node.id}
                          type="button"
                          onClick={() => onSelectNode(node)}
                          style={{
                            borderColor: isActive ? branch.accentHex : undefined,
                          }}
                          className={`flex min-h-[44px] cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors ${
                            isActive ? 'bg-white shadow-sm' : 'bg-white border-slate-200'
                          }`}
                        >
                          <span className="text-xs font-semibold text-[#14213D] truncate">
                            {node.shortTitle}
                          </span>
                          {isMastered && (
                            <CheckCircle2
                              aria-label="Đã thuộc"
                              className="h-4 w-4 shrink-0"
                              style={{ color: branch.accentHex }}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Concise canvas legend / guide */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/50 px-4 py-2.5 text-xs text-slate-600 sm:px-5">
        <span>Chọn một nhánh để mở rộng, sau đó chọn nút kiến thức để lật thẻ &amp; tự kiểm tra.</span>
        <span className="tabular-nums font-medium text-slate-700">
          {masteredNodeIds.length}/16 nút đã thuộc
        </span>
      </div>
    </section>
  );
}
