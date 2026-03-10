import { useState, useCallback } from 'react';
import type { VisualData, ChartItem, KpiItem, VisualsStructure } from '../types/augment-ai';

export function useHubInsight() {
  const [hubInsightResponse, setHubInsightResponse] = useState<string>('');
  const [hubInsightThinking, setHubInsightThinking] = useState<string>('');
  const [hubInsightVisualData, setHubInsightVisualData] = useState<VisualData | null>(null);
  const [pendingHubQuestion, setPendingHubQuestion] = useState<string | null>(null);
  const [chartChatTarget, setChartChatTarget] = useState<ChartItem | null>(null);

  const getCleanThinkingText = useCallback((thinkingContent: string): string => {
    if (!thinkingContent) return '';
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = thinkingContent;
    const textContent = tempDiv.textContent || tempDiv.innerText || '';
    return textContent
      .replace(/View Thinking Process/g, '')
      .replace(/▶/g, '')
      .replace(/►/g, '')
      .trim();
  }, []);

  /**
   * Parse script tag content from Performance Inbox (or Insight) chat-details response.
   * Backend may send invalid JSON (e.g. malformed key "class=\"thinking-content\":") so we try
   * JSON.parse first, then strip that key and retry, then return { kpis, charts } for DynamicGraphs.
   */
  const parseVisualScriptContent = useCallback((scriptContent: string): VisualsStructure | null => {
    if (!scriptContent || typeof scriptContent !== 'string') return null;
    const trimmed = scriptContent.trim();
    if (!trimmed) return null;
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && (parsed.kpis || parsed.charts)) return { kpis: parsed.kpis || [], charts: parsed.charts || [] };
      return null;
    } catch {
      // Backend sometimes sends malformed JSON (e.g. key "class=\"thinking-content\":") - strip that key and retry
      try {
        // Match key "class=\"thinking-content\":" and its string value; try 1 or 2 backslashes before quotes
        let fixed = trimmed.replace(
          /"class=\\"thinking-content\\":\s*"(?:[^"\\]|\\.)*"\s*,\s*/,
          ''
        );
        if (fixed === trimmed) {
          fixed = trimmed.replace(
            /"class=\\\\"thinking-content\\\\":\s*"(?:[^"\\]|\\.)*"\s*,\s*/,
            ''
          );
        }
        const parsed = JSON.parse(fixed);
        if (parsed && (parsed.kpis || parsed.charts)) return { kpis: parsed.kpis || [], charts: parsed.charts || [] };
        return null;
      } catch {
        return null;
      }
    }
  }, []);

  // Extract visuals structure from visualData (same as reference code)
  const extractVisualsStructure = useCallback((visualData: VisualData): VisualsStructure => {
    // Extract structure without numeric values while preserving the exact shape.
    // Dashboards are always reloaded in Pro+ mode (direct visualization),
    // but the structure (keys, nesting, layout, legend, etc.) must remain identical.
    if (!visualData) {
      return { kpis: [], charts: [] };
    }

    // Deep clone so we never mutate the live visuals object
    const structure = JSON.parse(JSON.stringify(visualData));

    // For KPIs: keep the entire KPI object as-is (including value).
    // The remapping agent will overwrite the value at execution time.
    if (structure.kpis) {
      structure.kpis = structure.kpis.map((kpi: KpiItem) => ({ ...(kpi || {}) }));
    }

    // For charts: keep the full chart object, but clear primary data arrays if present.
    // We do NOT change titles, types, axes, layout, legend, or any extra fields.
    if (structure.charts) {
      structure.charts = structure.charts.map((chart: ChartItem) => {
        if (!chart || !chart.data) return chart;

        const cloned = { ...chart };
        const data = { ...(cloned.data as Record<string, unknown>) };

        // Common case: { data: { x: [...], y: [...] } }
        if (Array.isArray(data.x) && Array.isArray(data.y)) {
          data.x = [];
          data.y = [];
        }

        cloned.data = data;
        return cloned;
      });
    }

    return structure;
  }, []);

  const resetHubInsight = useCallback(() => {
    setHubInsightResponse('');
    setHubInsightThinking('');
    setHubInsightVisualData(null);
    setPendingHubQuestion(null);
  }, []);

  return {
    hubInsightResponse, setHubInsightResponse,
    hubInsightThinking, setHubInsightThinking,
    hubInsightVisualData, setHubInsightVisualData,
    pendingHubQuestion, setPendingHubQuestion,
    chartChatTarget, setChartChatTarget,
    getCleanThinkingText,
    parseVisualScriptContent,
    extractVisualsStructure,
    resetHubInsight,
  };
}
