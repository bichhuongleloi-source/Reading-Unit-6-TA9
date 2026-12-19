import { useCallback, useEffect, useState } from 'react';
import { ProgressState, QuickReviewBest } from '../types';

const STORAGE_KEY = 'unit6_atlas_progress_v1';

const EMPTY_PROGRESS: ProgressState = {
  masteredNodeIds: [],
  quizPassedNodeIds: [],
  masteredVocabIds: [],
  quickReviewBest: null,
};

function loadProgress(): ProgressState {
  if (typeof window === 'undefined') return EMPTY_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      masteredNodeIds: Array.isArray(parsed.masteredNodeIds) ? parsed.masteredNodeIds : [],
      quizPassedNodeIds: Array.isArray(parsed.quizPassedNodeIds) ? parsed.quizPassedNodeIds : [],
      masteredVocabIds: Array.isArray(parsed.masteredVocabIds) ? parsed.masteredVocabIds : [],
      quickReviewBest: parsed.quickReviewBest ?? null,
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<ProgressState>(loadProgress);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors in restricted preview browsers
    }
  }, [progress]);

  const toggleMasteredNode = useCallback((nodeId: string) => {
    setProgress((prev) => {
      const exists = prev.masteredNodeIds.includes(nodeId);
      return {
        ...prev,
        masteredNodeIds: exists
          ? prev.masteredNodeIds.filter((id) => id !== nodeId)
          : [...prev.masteredNodeIds, nodeId],
      };
    });
  }, []);

  const markQuizPassed = useCallback((nodeId: string) => {
    setProgress((prev) => {
      if (prev.quizPassedNodeIds.includes(nodeId)) return prev;
      return {
        ...prev,
        quizPassedNodeIds: [...prev.quizPassedNodeIds, nodeId],
      };
    });
  }, []);

  const toggleMasteredVocab = useCallback((vocabId: string) => {
    setProgress((prev) => {
      const exists = prev.masteredVocabIds.includes(vocabId);
      return {
        ...prev,
        masteredVocabIds: exists
          ? prev.masteredVocabIds.filter((id) => id !== vocabId)
          : [...prev.masteredVocabIds, vocabId],
      };
    });
  }, []);

  const saveQuickReviewScore = useCallback(
    (score: number, total: number, secondsUsed: number) => {
      setProgress((prev) => {
        const next: QuickReviewBest = {
          score,
          total,
          secondsUsed,
          completedAt: new Date().toLocaleDateString('vi-VN'),
        };
        if (!prev.quickReviewBest) {
          return { ...prev, quickReviewBest: next };
        }
        const prevRatio = prev.quickReviewBest.score / Math.max(1, prev.quickReviewBest.total);
        const nextRatio = score / Math.max(1, total);
        const isBetter =
          nextRatio > prevRatio ||
          (nextRatio === prevRatio && secondsUsed < prev.quickReviewBest.secondsUsed);
        return isBetter ? { ...prev, quickReviewBest: next } : prev;
      });
    },
    []
  );

  const resetProgress = useCallback(() => {
    setProgress(EMPTY_PROGRESS);
  }, []);

  return {
    progress,
    toggleMasteredNode,
    markQuizPassed,
    toggleMasteredVocab,
    saveQuickReviewScore,
    resetProgress,
  };
}
