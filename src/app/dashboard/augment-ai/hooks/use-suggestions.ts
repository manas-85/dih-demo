import { useMemo } from 'react';
import {
  faGear,
  faStar,
  faDatabase,
} from '@fortawesome/pro-regular-svg-icons';
import {
  faListCheck,
  faLocationDot,
  faFile,
  faFilter,
  faCircleNodes,
  faInbox,
} from '@fortawesome/pro-light-svg-icons';

interface UseSuggestionsParams {
  toggleOption: string;
  searchInput: string;
  shouldShowAIAgents: boolean | '' | undefined;
  isCsvAnalyzerUser: boolean;
  hasExecutiveAccess: boolean;
  isDihDomain: boolean;
  paletteMode: 'light' | 'dark';
}

export function useSuggestions(params: UseSuggestionsParams) {
  const {
    toggleOption,
    searchInput,
    shouldShowAIAgents,
    isCsvAnalyzerUser,
    hasExecutiveAccess,
    isDihDomain,
    paletteMode,
  } = params;

  const quickActions = [
    { key: 'tasks', label: 'My Tasks', icon: faListCheck },
    { key: 'locations', label: 'Open Locations', icon: faLocationDot },
    { key: 'overdue', label: 'Overdue', icon: faFile },
    { key: 'tickets', label: 'Tickets Status', icon: faFilter },
  ] as const;

  // All AI Agents
  const allAiAgents = useMemo(
    () => [
      {
        name: 'Portfolio Compass',
        icon: faGear,
        avatar: '/assets/ai-images/agent-1.png',
        iconColor: paletteMode === 'dark' ? '#ffffff' : '#1a1a1a',
        iconBgColor:
          paletteMode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#f5f5f5',
      },
      {
        name: 'Resource Intelligence',
        icon: faCircleNodes,
        avatar: '/assets/ai-images/agent-2.png',
        iconColor: '#3b82f6',
        iconBgColor:
          paletteMode === 'dark'
            ? 'rgba(59, 130, 246, 0.2)'
            : 'rgba(59, 130, 246, 0.1)',
      },
      {
        name: 'Market Pulse',
        icon: faStar,
        avatar: '/assets/ai-images/agent-3.png',
        iconColor: paletteMode === 'dark' ? '#ffffff' : '#1a1a1a',
        iconBgColor:
          paletteMode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#f5f5f5',
      },
      {
        name: 'Mesec - CDD',
        icon: faDatabase,
        avatar: '/assets/ai-images/agent-4.png',
        iconColor: '#10b981',
        iconBgColor:
          paletteMode === 'dark'
            ? 'rgba(16, 185, 129, 0.2)'
            : 'rgba(16, 185, 129, 0.1)',
      },
      {
        name: 'Performance Inbox',
        icon: faInbox,
        avatar: '/assets/ai-images/agent-4.png',
        iconColor: '#8b5cf6',
        iconBgColor:
          paletteMode === 'dark'
            ? 'rgba(139, 92, 246, 0.2)'
            : 'rgba(139, 92, 246, 0.1)',
      },
    ],
    [paletteMode]
  );

  // Filter AI Agents: by domain; hide Performance Inbox unless hasExecutiveAccess
  const aiAgents = useMemo(() => {
    let list = isDihDomain
      ? allAiAgents.filter((agent) => agent.name === 'Mesec - CDD')
      : allAiAgents;
    if (!hasExecutiveAccess)
      list = list.filter((agent) => agent.name !== 'Performance Inbox');
    return list;
  }, [allAiAgents, isDihDomain, hasExecutiveAccess]);

  const allSuggestions = useMemo(() => {
    if (toggleOption === 'Hub') {
      return [
        'How do I configure asset categories within the platform?',
        'How do I add part definitions to asset records?',
        'What are the steps to manage and configure asset statuses, including transitions and access permissions?',
        'How can I create and assign tasks in the Task Management system?',
        'How do I track task statuses, approvals, and manage task details and comments?',
        'What are the steps to create a new work order in the Work Order Listing Page?',
      ];
    } else if (toggleOption === 'Resource Intelligence') {
      return [
        "What are INA's main business segments and their performance?",
        'How is INA addressing environmental challenges in its operations?',
        "How did INA's E&P, Refining & Marketing, and Retail segments perform from 2022–2024, and which is most vulnerable to margin erosion vs best positioned for EBITDA growth in the next two years?",
        "Which of INA's major CAPEX projects (Rijeka upgrade, solar, geothermal, hydrogen, biomethane) are likely to become cash-positive within five years, and which are strategic but lower-return?",
        'How have EU regulations (windfall tax, carbon costs, CSRD, fuel caps) affected INA since 2022, and which risk-mitigation strategies would best protect profitability under different regulatory scenarios?',
      ];
    } else if (toggleOption === 'Market Pulse') {
      return [
        'What are our major credit and market risk exposures?',
        'How effective have our hedging strategies been in mitigating financial risks?',
        'What market share trends can we observe from our financial data?',
        'How has our net income margin evolved over the past three years?',
        'Which Podravka segment has led profitability in the past 2–3 years, and which offers the most margin-upside ahead?',
        "Which packaging and raw materials have driven Podravka's gross-margin pressure over the last eight quarters, and how can costs be stabilized next year?",
      ];
    } else if (toggleOption === 'Mesec - CDD') {
      return [
        'What are the key compliance requirements for customer due diligence?',
        'How can we improve our KYC processes?',
        'What are the latest regulatory updates affecting our CDD procedures?',
        'Which customer segments require enhanced due diligence?',
        'What are the common red flags in customer transactions?',
        'How can we streamline our customer onboarding while maintaining compliance?',
      ];
    } else if (toggleOption === 'Performance Inbox') {
      return [
        'What are my top performance priorities this week?',
        'Summarize key metrics and any alerts I should act on.',
        'What tasks or items need my attention?',
        'Show me overdue or at-risk items.',
      ];
    } else if (toggleOption === 'Portfolio Compass') {
      return [
        'How sustainable is the dividend policy of €1.20 per share given the financial performance?',
        'How concerning is the increase in net debt from €150.7 million to €193.4 million?',
        "How does the current ratio decline from 1.4 to 1.2 impact the company's liquidity position?",
        'How have rising coffee and cocoa prices affected our gross margins and which product lines were hit hardest over the past two years?',
        'What strategies (hedging, reformulation, pricing) could best offset rising coffee and cocoa costs based on our financial data?',
        'How does our exposure to coffee and cocoa price volatility compare with industry peers, and what do our financials reveal about relative impact?',
        'If coffee and cocoa prices rise another 15% next year, how would this affect profitability and which business units need contingency plans?',
      ];
    } else {
      // Default to Insight questions
      return [
        'Which assets are likely to fail in the next six months?',
        'Generate a comprehensive performance report for each installation vendor by year.',
        'Provide comprehensive report on assets for year 2022-2023.',
        'Which teams have installed assets with the highest installer experience across all regions?',
        'Which assets require our attention based on their status and fault date?',
        'Identify installers with the highest number of asset failures',
        'How many assets are currently marked as Inventory, Faulty, RMA, In Transit, Scrap, Consumable?',
      ];
    }
  }, [toggleOption]);

  const filteredSuggestions = useMemo(() => {
    if (!searchInput.trim()) {
      return [];
    }
    const query = searchInput.toLowerCase().trim();
    return allSuggestions.filter((suggestion) =>
      suggestion.toLowerCase().includes(query)
    );
  }, [searchInput, allSuggestions]);

  const suggestions = filteredSuggestions;

  return {
    quickActions,
    allAiAgents,
    aiAgents,
    allSuggestions,
    filteredSuggestions,
    suggestions,
  };
}
