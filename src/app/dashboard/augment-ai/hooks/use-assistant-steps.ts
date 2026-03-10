import { useState, useRef, useCallback } from 'react';

export function useAssistantSteps() {
  const [assistantStepsDone, setAssistantStepsDone] = useState(false);
  const [assistantStepsExpanded, setAssistantStepsExpanded] = useState(false);
  const [assistantStepsDelayComplete, setAssistantStepsDelayComplete] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const assistantCompletedRef = useRef(false);
  const progressBarStartTimeRef = useRef<number | null>(null);

  const resetAssistantSteps = useCallback(() => {
    setAssistantStepsDone(false);
    setAssistantStepsExpanded(false);
    setAssistantStepsDelayComplete(false);
    setLoadingProgress(0);
    assistantCompletedRef.current = false;
    progressBarStartTimeRef.current = null;
  }, []);

  return {
    assistantStepsDone, setAssistantStepsDone,
    assistantStepsExpanded, setAssistantStepsExpanded,
    assistantStepsDelayComplete, setAssistantStepsDelayComplete,
    loadingProgress, setLoadingProgress,
    assistantCompletedRef,
    progressBarStartTimeRef,
    resetAssistantSteps,
  };
}
