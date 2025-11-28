// 'use client';

// import { useEffect, useState, useRef, useMemo } from 'react';
// import { useMounted } from 'src/hooks/use-mounted';
// import { useUI } from 'src/hooks/use-ui';
// import { UiContextType } from 'src/contexts/ui';
// import {
//   Box,
//   Typography,
//   Stack,
//   OutlinedInput,
//   InputAdornment,
//   Button,
//   IconButton,
//   Paper,
//   Avatar,
//   Badge,
//   Tabs,
//   Tab,
//   Chip,
//   Divider,
//   Tooltip,
//   TextField,
//   ListItem,
//   ListItemIcon,
//   ListItemText,
//   SvgIcon,
//   Collapse,
//   Menu,
//   MenuItem,
//   Slide,
//   Grow,
//   Switch,
// } from '@mui/material';
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
// import {
//   faArrowUp,
//   faBars,
//   faCirclePlus,
//   faBell,
//   faInfoCircle,
//   faMicrophone,
//   faEllipsisVertical,
//   faCopy,
//   faPencil,
//   faComment,
//   faXmark,
//   faPenToSquare,
//   faGear,
//   faStar,
//   faMessage,
//   faClock,
//   faArrowUpRightFromSquare,
//   faCalendarDay,
//   faImage,
//   faDatabase,
//   faBrain,
//   faHardHat,
// } from '@fortawesome/pro-regular-svg-icons';
// import {
//   faListCheck,
//   faLocationDot,
//   faFile,
//   faFilter,
//   faArrowRightToBracket,
//   faWaveformLines,
//   faChevronDown,
//   faCircleNodes,
//   faAnglesUpDown,
//   faBookmark,
//   faMicrochip,
//   faGlobe,
//   faBoxOpen,
//   faGraduationCap,
//   faFileInvoiceDollar,
//   faTowerObservation,
//   faBoxesStacked,
//   faCubes,
//   faBolt,
// } from '@fortawesome/pro-light-svg-icons';
// import { faMagnifyingGlass } from '@fortawesome/pro-regular-svg-icons';
// import { useDropzone } from 'react-dropzone';
// import { useTheme } from '@mui/material/styles';
// import { FileDropzone, type File } from './components/file-dropzone';
// import NavInfo from 'src/sections/dashboard/augment-ai/nav-info';
// import Source from './components/source';
// import Assistant from './components/assistant';
// import Response from './components/response';
// import AssetsResponse from './components/asset-response';
// import SafetyResponse from './components/safety-response';
// import { Scrollbar } from 'src/components/scrollbar';
// import { LiPanelLeft } from 'src/icons/li-icons';
// import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
// import { paths } from 'src/paths';
// import { useRouter } from 'src/hooks/use-router';

// const Page = () => {
//   const router = useRouter();
//   const isMounted = useMounted();
//   const { setComponent } = useUI<UiContextType>();
//   const theme = useTheme();
//   const [searchInput, setSearchInput] = useState<string>('');
//   const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
//   const [bannerVisible, setBannerVisible] = useState(true);
//   const [files, setFiles] = useState<File[]>([]);
//   const quickActions = [
//     { key: 'tasks', label: 'My Tasks', icon: faListCheck },
//     { key: 'locations', label: 'Open Locations', icon: faLocationDot },
//     { key: 'overdue', label: 'Overdue', icon: faFile },
//     { key: 'tickets', label: 'Tickets Status', icon: faFilter },
//   ] as const;

//   // const carouselTexts = ['Your Intelligence', 'Your Advantage', 'Your Enterprise'];
//   const carouselTexts = ['intelligence', 'advantage', 'enterprise'];

//   const aiAgents = [
//     {
//       name: 'Outage Intelligence',
//       icon: faGear,
//       avatar: '/assets/ai-images/agent-1.png',
//       iconColor: theme.palette.mode === 'dark' ? '#ffffff' : '#1a1a1a',
//       iconBgColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#f5f5f5',
//     },
//     {
//       name: 'Lease Intelligence',
//       icon: faCircleNodes,
//       avatar: '/assets/ai-images/agent-2.png',
//       iconColor: '#3b82f6',
//       iconBgColor:
//         theme.palette.mode === 'dark' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(59, 130, 246, 0.1)',
//     },
//     {
//       name: 'SOP Assistant',
//       icon: faStar,
//       avatar: '/assets/ai-images/agent-3.png',
//       iconColor: theme.palette.mode === 'dark' ? '#ffffff' : '#1a1a1a',
//       iconBgColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#f5f5f5',
//     },
//     {
//       name: 'Bot GPT 5.0',
//       icon: faMessage,
//       avatar: '/assets/ai-images/agent-4.png',
//       iconColor: '#3b82f6',
//       iconBgColor:
//         theme.palette.mode === 'dark' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(59, 130, 246, 0.1)',
//     },
//   ];
//   const [viewMode, setViewMode] = useState<'prompt' | 'results'>('prompt');
//   const [activeTab, setActiveTab] = useState<'response' | 'sources' | 'steps'>('response');
//   const [submittedQuery, setSubmittedQuery] = useState<string>('');
//   const [fullResponse, setFullResponse] = useState<string>('');
//   const [shouldStartStreaming, setShouldStartStreaming] = useState<boolean>(false);
//   const [conversationHistory, setConversationHistory] = useState<
//     Array<{
//       id: string;
//       query: string;
//       response: string;
//       activeTab: 'response' | 'sources' | 'steps';
//       shouldStart: boolean;
//       assistantStepsExpanded?: boolean;
//       questionExpanded?: boolean;
//       showQuestionMore?: boolean;
//     }>
//   >([]);
//   const [hideHistory, setHideHistory] = useState<boolean>(false);
//   const [bottomInput, setBottomInput] = useState<string>('');
//   const [isBottomInputMultiLine, setIsBottomInputMultiLine] = useState<boolean>(false);
//   const conversationRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
//   const historyQuestionTextRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
//   const firstResponseRef = useRef<HTMLDivElement | null>(null);
//   const conversationHistoryRef = useRef(conversationHistory);
//   const shouldStartStreamingRef = useRef(shouldStartStreaming);
//   const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
//   const questionHeadingRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
//   const [searchDialogOpen, setSearchDialogOpen] = useState<boolean>(false);
//   const bottomInputBoxRef = useRef<HTMLDivElement | null>(null);
//   const [bottomInputBoxHeight, setBottomInputBoxHeight] = useState<number>(88);
//   const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
//   const bottomInputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
//   const inputContainerRef = useRef<HTMLDivElement | null>(null);
//   const [assistantStepsDone, setAssistantStepsDone] = useState<boolean>(false);
//   const [assistantStepsExpanded, setAssistantStepsExpanded] = useState<boolean>(false);
//   const [assistantStepsDelayComplete, setAssistantStepsDelayComplete] = useState<boolean>(false);
//   const [loadingProgress, setLoadingProgress] = useState<number>(0);
//   const [questionExpanded, setQuestionExpanded] = useState<boolean>(false);
//   const [showQuestionMore, setShowQuestionMore] = useState<boolean>(false);
//   const [questionHasMultipleLines, setQuestionHasMultipleLines] = useState<boolean>(false);
//   const questionTextRef = useRef<HTMLDivElement | null>(null);
//   const carouselTrackRef = useRef<HTMLDivElement | null>(null);
//   const [carouselIndex, setCarouselIndex] = useState<number>(0);
//   const [toggleOption, setToggleOption] = useState<string>('Insight');
//   const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
//   const menuOpen = Boolean(menuAnchorEl);
//   const [augmentMenuAnchorEl, setAugmentMenuAnchorEl] = useState<null | HTMLElement>(null);
//   const augmentMenuOpen = Boolean(augmentMenuAnchorEl);
//   const [selectedAugmentOption, setSelectedAugmentOption] = useState<string>('Augment: Insight');
//   const [insightToggle, setInsightToggle] = useState<boolean>(true);
//   const [globeMenuAnchorEl, setGlobeMenuAnchorEl] = useState<null | HTMLElement>(null);
//   const globeMenuOpen = Boolean(globeMenuAnchorEl);
//   const [microchipMenuAnchorEl, setMicrochipMenuAnchorEl] = useState<null | HTMLElement>(null);
//   const microchipMenuOpen = Boolean(microchipMenuAnchorEl);
//   const [selectedMode, setSelectedMode] = useState<string>('Auto');
//   const [searchSources, setSearchSources] = useState({
//     location: false,
//     project: false,
//     ticket: false,
//     asset: false,
//   });

//   /* Start Search Dialog */
//   const [searchQuery, setSearchQuery] = useState('');

//   type ChatItem = {
//     title: string;
//     description: string;
//     date: Date;
//   };

//   type ChatHistorySection = {
//     period: string;
//     chats: ChatItem[];
//   };

//   const chatHistory: ChatHistorySection[] = [
//     {
//       period: 'Previous 30 Days',
//       chats: [
//         {
//           title: 'Profile',
//           description:
//             "Here's a shorter, conversational version — perfect for saying during your meeting with Mike...",
//           date: new Date('2024-10-30'),
//         },
//       ],
//     },
//     {
//       period: 'August',
//       chats: [
//         {
//           title: 'Fieldforce',
//           description:
//             "Excellent — you're in a classic migration scenario, moving Angular frontend to React while retainin...",
//           date: new Date('2024-08-15'),
//         },
//         {
//           title: 'Business proposals',
//           description:
//             'Got it ✅ Thanks for sharing the structure. Below is a full draft proposal for Energia Oils Solution...',
//           date: new Date('2024-08-20'),
//         },
//         {
//           title: '@&A',
//           description:
//             '...pull UI/UX design inspiration and references from multiple sources (Dribbble, Behance, Mobbin, et...',
//           date: new Date('2024-08-10'),
//         },
//         {
//           title: 'Message and Email Style',
//           description:
//             'appriciate irfan shan on his career and look forward to see him grow, here is the caption of his video p...',
//           date: new Date('2024-08-05'),
//         },
//         {
//           title: 'Social Media',
//           description: 'Social media content and strategy discussions...',
//           date: new Date('2024-08-01'),
//         },
//       ],
//     },
//     {
//       period: 'July',
//       chats: [
//         {
//           title: 'Social Media',
//           description: 'Social media content and strategy discussions...',
//           date: new Date('2024-07-25'),
//         },
//         {
//           title: 'Social Media',
//           description: 'Social media content and strategy discussions...',
//           date: new Date('2024-07-20'),
//         },
//         {
//           title: 'Social Media',
//           description: 'Social media content and strategy discussions...',
//           date: new Date('2024-07-15'),
//         },
//         {
//           title: 'Social Media',
//           description: 'Social media content and strategy discussions...',
//           date: new Date('2024-07-10'),
//         },
//         {
//           title: 'Social Media',
//           description: 'Social media content and strategy discussions...',
//           date: new Date('2024-07-05'),
//         },
//       ],
//     },
//     {
//       period: 'June',
//       chats: [
//         {
//           title: 'Social Media',
//           description: 'Social media content and strategy discussions...',
//           date: new Date('2024-06-25'),
//         },
//         {
//           title: 'Social Media',
//           description: 'Social media content and strategy discussions...',
//           date: new Date('2024-06-20'),
//         },
//         {
//           title: 'Social Media',
//           description: 'Social media content and strategy discussions...',
//           date: new Date('2024-06-15'),
//         },
//         {
//           title: 'Social Media',
//           description: 'Social media content and strategy discussions...',
//           date: new Date('2024-06-10'),
//         },
//         {
//           title: 'Social Media',
//           description: 'Social media content and strategy discussions...',
//           date: new Date('2024-06-05'),
//         },
//       ],
//     },
//   ];

//   // Format date to "DD MMM" format (e.g., "30 Oct")
//   const formatDate = (date: Date): string => {
//     const day = date.getDate();
//     const monthNames = [
//       'Jan',
//       'Feb',
//       'Mar',
//       'Apr',
//       'May',
//       'Jun',
//       'Jul',
//       'Aug',
//       'Sep',
//       'Oct',
//       'Nov',
//       'Dec',
//     ];
//     const month = monthNames[date.getMonth()];
//     return `${day} ${month}`;
//   };

//   // Filter chat history based on search query
//   const filteredChatHistory = searchQuery.trim()
//     ? chatHistory
//         .map((section) => {
//           const filteredChats = section.chats.filter(
//             (chat) =>
//               chat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
//               chat.description.toLowerCase().includes(searchQuery.toLowerCase())
//           );
//           return {
//             ...section,
//             chats: filteredChats,
//           };
//         })
//         .filter((section) => section.chats.length > 0)
//     : chatHistory;

//   const handleNewChatClick = () => {
//     // Navigate to the augment-ai page to reset to default view
//     // Using replace to avoid adding to history, and adding a timestamp to force navigation
//     router.replace(`${paths.dashboard.augmentAi.index}?new=${Date.now()}`);

//     // Dispatch custom event to reset state immediately (in case we're already on the page)
//     if (typeof window !== 'undefined') {
//       window.dispatchEvent(new CustomEvent('augmentAiNewChat'));
//     }
//   };

//   /* End Search Dialog */

//   /* Start Bookmark Dialog */
//   const [bookmarkDialogOpen, setBookmarkDialogOpen] = useState<boolean>(false);
//   const [bookmarkSearchQuery, setBookmarkSearchQuery] = useState<string>('');
//   const bookmarkChatHistory: ChatHistorySection[] = [
//     {
//       period: 'Previous 30 Days',
//       chats: [
//         {
//           title:
//             'we have develop our web application in MUI react, now would like to develop our mobile application in React native, recommend me development framework and componant library',
//           description:
//             'For developing your mobile application in React Native after using MUI in your web app, the recommended development framework and component libraries are as follows....',
//           date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
//         },
//       ],
//     },
//     {
//       period: 'September',
//       chats: [
//         {
//           title:
//             'I would like to design a ux design system for Figma for our organisation ibex, I would like to set some principles for this design system, please suggest me 4 slides contents ideally main principles n',
//           description:
//             'Below are suggested contents for four slide principles to guide your UX design system. Each slide includes the principle name, a tagline, a brief description, and a list of core values....',
//           date: new Date(Date.now() - 3 * 30 * 24 * 60 * 60 * 1000), // 3 months ago
//         },
//       ],
//     },
//     {
//       period: 'August',
//       chats: [
//         {
//           title:
//             "i would like to create a chat to rephrase and rewrite email and chat messages with my team and clients, and internal stakeholders. My name is Tahir Ahmad, and I'm working in ibex as a product designer",
//           description:
//             "Certainly, Tahir! Creating a chat-based tool or workflow to help you rephrase and rewrite emails and messages in a natural, human, and soft tone is a great idea. Below, I'll outline a practical approach and some tips to achieve this, along with an exampl...",
//           date: new Date(Date.now() - 4 * 30 * 24 * 60 * 60 * 1000), // 4 months ago
//         },
//       ],
//     },
//   ];

//   // Filter bookmark chat history by search query
//   const filteredBookmarkChatHistory = useMemo(() => {
//     if (!bookmarkSearchQuery.trim()) {
//       return bookmarkChatHistory;
//     }

//     const query = bookmarkSearchQuery.toLowerCase();
//     return bookmarkChatHistory
//       .map((section) => ({
//         period: section.period,
//         chats: section.chats.filter(
//           (chat: ChatItem) =>
//             chat.title.toLowerCase().includes(query) ||
//             chat.description.toLowerCase().includes(query)
//         ),
//       }))
//       .filter((section) => section.chats.length > 0);
//   }, [bookmarkSearchQuery]);

//   /* End Bookmark Dialog */

//   // Check if this is the first question (no conversation history)
//   const isFirstQuestion = conversationHistory.length === 0 && submittedQuery !== '';

//   // Get the active question text
//   const getActiveQuestionText = (): string => {
//     // If no active question detected, default to first question if available
//     const questionId = activeQuestionId || (submittedQuery ? 'first' : null);

//     if (!questionId) return '';
//     if (questionId === 'first') {
//       return submittedQuery || '';
//     }
//     const activeItem = conversationHistory.find((item) => item.id === questionId);
//     return activeItem?.query || submittedQuery || '';
//   };

//   // Helper function to find the scrollable element
//   const getScrollableElement = (): HTMLElement | null => {
//     // Try to find the scrollable container from the first response element
//     if (firstResponseRef.current) {
//       const scrollElement = firstResponseRef.current.closest(
//         '.simplebar-content-wrapper'
//       ) as HTMLElement;
//       if (scrollElement) return scrollElement;
//     }
//     // Fallback: find any scrollable container in the results view
//     const scrollElement = document.querySelector('.simplebar-content-wrapper') as HTMLElement;
//     return scrollElement;
//   };

//   // Sample suggestions - you can customize these
//   const suggestions = [
//     'What are the key elements that make a video explanation effective and engaging?',
//     'Why is it important to consider your target audience when creating a video explanation?',
//     'What tools or software can be used to create high-quality video explanations?',
//     'What are the key elements that make a video explanation effective and engaging?',
//     'Why is it important to consider your target audience when creating a video explanation?',
//     'What tools or software can be used to create high-quality video explanations?',
//   ];
//   const fullDemoResponse =
//     'Fault Forecast by Asset Category\n' +
//     'Based on the provided data, we can forecast the following trends for asset faults in the upcoming months:\n' +
//     '• Rectifiers are likely to experience the highest number of faults, with a significant lead of 1,122 recorded faults.\n' +
//     '• Remote Radio Heads (RRH) are the second most prone to faults, with 127 incidents.\n' +
//     '• Baseband Unit Processors show a moderate fault rate with 34 occurrences.\n' +
//     '• Routers and NCUs tie for the lowest fault rate among the top 5, each with 11 faults.\n\n' +
//     'Given the substantial difference in fault counts, we can predict with high confidence that Rectifiers will continue to be the asset category most likely to experience faults in the upcoming months.\n\n' +
//     'Predictive Equation\n' +
//     'While a more complex predictive model would require additional data points over time, we can provide a simple ranking equation based on the current data:\n' +
//     'Fault Likelihood Score = (Fault Count / Total Faults) * 100\n\n' +
//     'Using this equation, Rectifiers have a Fault Likelihood Score of approximately 86%, indicating they are significantly more likely to experience faults compared to other asset categories.';

//   // Get sidebar state from localStorage
//   const [sidebarExpanded, setSidebarExpanded] = useState(() => {
//     if (typeof window !== 'undefined') {
//       const stored = localStorage.getItem('augmentAiSidebarExpanded');
//       return stored ? JSON.parse(stored) : true;
//     }
//     return true;
//   });

//   // Listen for sidebar state changes from layout
//   useEffect(() => {
//     const handleSidebarChange = (event: Event) => {
//       const customEvent = event as CustomEvent<{ expanded: boolean }>;
//       setSidebarExpanded(customEvent.detail.expanded);
//     };
//     window.addEventListener('augmentAiSidebarToggle', handleSidebarChange);
//     return () => {
//       window.removeEventListener('augmentAiSidebarToggle', handleSidebarChange);
//     };
//   }, []);

//   // Update refs when state changes
//   useEffect(() => {
//     conversationHistoryRef.current = conversationHistory;
//   }, [conversationHistory]);

//   useEffect(() => {
//     shouldStartStreamingRef.current = shouldStartStreaming;
//   }, [shouldStartStreaming]);

//   // Handle clicks outside input container to close suggestions
//   useEffect(() => {
//     const handleClickOutside = (event: MouseEvent) => {
//       if (
//         inputContainerRef.current &&
//         !inputContainerRef.current.contains(event.target as Node) &&
//         showSuggestions
//       ) {
//         setShowSuggestions(false);
//       }
//     };

//     document.addEventListener('mousedown', handleClickOutside);
//     return () => {
//       document.removeEventListener('mousedown', handleClickOutside);
//     };
//   }, [showSuggestions]);

//   // Text carousel animation
//   useEffect(() => {
//     const holdTime = 3000; // 3 seconds
//     const animationDuration = 800; // 0.8 seconds

//     const moveCarousel = () => {
//       if (!carouselTrackRef.current) return;

//       setCarouselIndex((prevIndex) => {
//         const nextIndex = prevIndex + 1;

//         // Loop seamlessly: when we reach the duplicate items, instantly reset to start
//         if (nextIndex >= carouselTexts.length) {
//           // Show the duplicate item first (index 3, which is same as index 0)
//           // Then after animation completes, instantly jump back to start without transition
//           setTimeout(() => {
//             if (carouselTrackRef.current) {
//               // Disable transition for instant reset
//               carouselTrackRef.current.style.transition = 'none';
//               carouselTrackRef.current.style.transform = 'translateY(0)';

//               // Re-enable transition after reset
//               setTimeout(() => {
//                 if (carouselTrackRef.current) {
//                   carouselTrackRef.current.style.transition = `transform ${animationDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`;
//                 }
//                 // Reset state after DOM manipulation
//                 setCarouselIndex(0);
//               }, 50);
//             }
//           }, animationDuration);
//           // Return the duplicate index to continue the animation seamlessly
//           return carouselTexts.length;
//         }

//         return nextIndex;
//       });
//     };

//     const interval = setInterval(moveCarousel, holdTime);
//     return () => clearInterval(interval);
//   }, [carouselTexts.length]);

//   // Update carousel transform when index changes
//   useEffect(() => {
//     if (!carouselTrackRef.current) return;
//     const itemHeight = 60; // Height of each text item (matches Box height)
//     const animationDuration = 600; // 0.6 seconds

//     // Ensure transition is set
//     if (
//       !carouselTrackRef.current.style.transition ||
//       carouselTrackRef.current.style.transition === 'none'
//     ) {
//       carouselTrackRef.current.style.transition = `transform ${animationDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`;
//     }

//     carouselTrackRef.current.style.transform = `translateY(-${carouselIndex * itemHeight}px)`;
//   }, [carouselIndex]);

//   // Measure bottom input box height
//   useEffect(() => {
//     if (!bottomInputBoxRef.current) return;

//     const resizeObserver = new ResizeObserver((entries) => {
//       for (const entry of entries) {
//         setBottomInputBoxHeight(entry.contentRect.height);
//       }
//     });

//     resizeObserver.observe(bottomInputBoxRef.current);

//     return () => {
//       resizeObserver.disconnect();
//     };
//   }, [bottomInput]);

//   // Auto-scroll to new conversation items - continuously while typing
//   // Track only typing state, not UI state changes like assistantStepsExpanded
//   const typingItemsString = useMemo(
//     () =>
//       JSON.stringify(
//         conversationHistory
//           .filter((item) => item.shouldStart)
//           .map((item) => ({ id: item.id, shouldStart: item.shouldStart }))
//       ),
//     [
//       // Only recalculate when conversationHistory length or typing state changes
//       conversationHistory.map((item) => `${item.id}:${item.shouldStart}`).join(','),
//     ]
//   );

//   useEffect(() => {
//     let scrollInterval: NodeJS.Timeout | null = null;
//     let targetRef: HTMLDivElement | null = null;
//     let estimatedDuration = 0;
//     let startTime = 0;
//     let targetId: string | null = null;

//     // Priority: Check conversation history items first (most recent), then first response
//     // Use ref to get current value to avoid dependency on full conversationHistory
//     const typingItems = conversationHistoryRef.current.filter((item) => item.shouldStart);

//     if (typingItems.length > 0) {
//       // Scroll to the last (most recent) typing item
//       const lastTypingItem = typingItems[typingItems.length - 1];
//       targetRef = conversationRefs.current[lastTypingItem.id];
//       targetId = lastTypingItem.id;

//       if (targetRef) {
//         estimatedDuration = (lastTypingItem.response.length / 2) * 12;
//         startTime = Date.now();

//         // Initial scroll
//         setTimeout(() => {
//           if (targetRef) {
//             targetRef.scrollIntoView({ behavior: 'smooth', block: 'start' });
//           }
//         }, 100);

//         // Continuous scrolling while typing
//         scrollInterval = setInterval(() => {
//           const elapsed = Date.now() - startTime;

//           // Stop scrolling if estimated typing time has passed
//           if (elapsed >= estimatedDuration) {
//             if (scrollInterval) {
//               clearInterval(scrollInterval);
//               scrollInterval = null;
//             }
//             // Scroll to the end of the page when typing stops
//             setTimeout(() => {
//               const scrollElement = getScrollableElement();
//               if (scrollElement) {
//                 scrollElement.scrollTo({
//                   top: scrollElement.scrollHeight,
//                   behavior: 'smooth',
//                 });
//               }
//             }, 100);
//             return;
//           }

//           // Check if item is still in conversation history and shouldStart is still true
//           // Use ref to get current value
//           const currentItem = conversationHistoryRef.current.find((item) => item.id === targetId);
//           if (!currentItem || !currentItem.shouldStart || !targetRef) {
//             if (scrollInterval) {
//               clearInterval(scrollInterval);
//               scrollInterval = null;
//             }
//             // Scroll to the end of the page when typing stops
//             setTimeout(() => {
//               const scrollElement = getScrollableElement();
//               if (scrollElement) {
//                 scrollElement.scrollTo({
//                   top: scrollElement.scrollHeight,
//                   behavior: 'smooth',
//                 });
//               }
//             }, 100);
//             return;
//           }

//           // Continuously scroll to keep up with typing
//           if (targetRef) {
//             targetRef.scrollIntoView({ behavior: 'smooth', block: 'start' });
//           }
//         }, 100); // Scroll every 100ms while typing
//       }
//     } else if (shouldStartStreaming && fullResponse && firstResponseRef.current) {
//       // Fallback to first response if no conversation items are typing
//       targetRef = firstResponseRef.current;
//       estimatedDuration = (fullResponse.length / 2) * 12;
//       startTime = Date.now();

//       // Initial scroll
//       setTimeout(() => {
//         if (targetRef) {
//           targetRef.scrollIntoView({ behavior: 'smooth', block: 'start' });
//         }
//       }, 100);

//       // Continuous scrolling while typing
//       scrollInterval = setInterval(() => {
//         const elapsed = Date.now() - startTime;

//         // Stop scrolling if estimated typing time has passed
//         if (elapsed >= estimatedDuration) {
//           if (scrollInterval) {
//             clearInterval(scrollInterval);
//             scrollInterval = null;
//           }
//           // Scroll to the end of the page when typing stops
//           setTimeout(() => {
//             const scrollElement = getScrollableElement();
//             if (scrollElement) {
//               scrollElement.scrollTo({
//                 top: scrollElement.scrollHeight,
//                 behavior: 'smooth',
//               });
//             }
//           }, 100);
//           return;
//         }

//         // Check if first response is still typing - use ref to get current value
//         if (!shouldStartStreamingRef.current || !targetRef) {
//           if (scrollInterval) {
//             clearInterval(scrollInterval);
//             scrollInterval = null;
//           }
//           // Scroll to the end of the page when typing stops
//           setTimeout(() => {
//             const scrollElement = getScrollableElement();
//             if (scrollElement) {
//               scrollElement.scrollTo({
//                 top: scrollElement.scrollHeight,
//                 behavior: 'smooth',
//               });
//             }
//           }, 100);
//           return;
//         }

//         // Continuously scroll to keep up with typing
//         if (targetRef) {
//           targetRef.scrollIntoView({ behavior: 'smooth', block: 'start' });
//         }
//       }, 100); // Scroll every 100ms while typing
//     }

//     return () => {
//       if (scrollInterval) {
//         clearInterval(scrollInterval);
//       }
//     };
//   }, [typingItemsString, submittedQuery, shouldStartStreaming, fullResponse]);

//   // Check if question text exceeds 3 lines and has multiple lines
//   useEffect(() => {
//     if (questionTextRef.current && submittedQuery) {
//       // Use setTimeout to ensure the element is rendered
//       const timeoutId = setTimeout(() => {
//         const element = questionTextRef.current;
//         if (!element) return;

//         // Create a temporary clone to measure full height
//         const clone = element.cloneNode(true) as HTMLElement;
//         clone.style.position = 'absolute';
//         clone.style.visibility = 'hidden';
//         clone.style.height = 'auto';
//         clone.style.width = element.offsetWidth + 'px';
//         clone.style.webkitLineClamp = 'unset';
//         clone.style.overflow = 'visible';
//         clone.style.display = '-webkit-box';
//         clone.style.webkitBoxOrient = 'vertical';
//         clone.style.whiteSpace = 'normal';
//         document.body.appendChild(clone);

//         const fullHeight = clone.scrollHeight;

//         // Measure single line height
//         clone.style.webkitLineClamp = '1';
//         clone.style.overflow = 'hidden';
//         const singleLineHeight = clone.scrollHeight;

//         // Measure clamped height (3 lines)
//         clone.style.webkitLineClamp = '3';
//         const clampedHeight = clone.scrollHeight;

//         document.body.removeChild(clone);

//         // Check if text has more than 1 line
//         setQuestionHasMultipleLines(fullHeight > singleLineHeight + 2);

//         // Show "show more" if full height is greater than clamped height (with small threshold)
//         if (!questionExpanded) {
//           setShowQuestionMore(fullHeight > clampedHeight + 2);
//         }
//       }, 100);

//       return () => clearTimeout(timeoutId);
//     } else if (!submittedQuery) {
//       setShowQuestionMore(false);
//       setQuestionHasMultipleLines(false);
//     }
//   }, [submittedQuery, questionExpanded]);

//   // Check if history question texts exceed 3 lines
//   useEffect(() => {
//     const timeoutIds: NodeJS.Timeout[] = [];

//     conversationHistory.forEach((item) => {
//       const element = historyQuestionTextRefs.current[item.id];
//       if (element && item.query) {
//         // Use setTimeout to ensure the element is rendered
//         const timeoutId = setTimeout(() => {
//           const currentElement = historyQuestionTextRefs.current[item.id];
//           if (!currentElement) return;

//           // Create a temporary clone to measure full height
//           const clone = currentElement.cloneNode(true) as HTMLElement;
//           clone.style.position = 'absolute';
//           clone.style.visibility = 'hidden';
//           clone.style.height = 'auto';
//           clone.style.width = currentElement.offsetWidth + 'px';
//           clone.style.webkitLineClamp = 'unset';
//           clone.style.overflow = 'visible';
//           clone.style.display = '-webkit-box';
//           clone.style.webkitBoxOrient = 'vertical';
//           clone.style.whiteSpace = 'normal';
//           document.body.appendChild(clone);

//           const fullHeight = clone.scrollHeight;

//           // Measure clamped height (3 lines)
//           clone.style.webkitLineClamp = '3';
//           const clampedHeight = clone.scrollHeight;

//           document.body.removeChild(clone);

//           // Show "show more" if full height is greater than clamped height (with small threshold)
//           const shouldShowMore = fullHeight > clampedHeight + 2;

//           // Only update if the value has changed
//           setConversationHistory((prev) =>
//             prev.map((prevItem) =>
//               prevItem.id === item.id && prevItem.showQuestionMore !== shouldShowMore
//                 ? {
//                     ...prevItem,
//                     showQuestionMore: shouldShowMore,
//                   }
//                 : prevItem
//             )
//           );
//         }, 100);

//         timeoutIds.push(timeoutId);
//       }
//     });

//     return () => {
//       timeoutIds.forEach((id) => clearTimeout(id));
//     };
//   }, [
//     conversationHistory
//       .map((item) => `${item.id}:${item.query}:${item.questionExpanded}`)
//       .join(','),
//   ]);

//   // Start loading bar when any question is submitted
//   useEffect(() => {
//     if (!assistantStepsDelayComplete && submittedQuery) {
//       // Start 10-second delay with loading bar
//       const delayDuration = 5000; // 10 seconds
//       const intervalDuration = 50; // Update every 50ms for smooth animation
//       const totalSteps = delayDuration / intervalDuration;
//       let currentStep = 0;

//       // Reset progress
//       setLoadingProgress(0);

//       const progressInterval = setInterval(() => {
//         currentStep++;
//         const progress = (currentStep / totalSteps) * 100;
//         setLoadingProgress(Math.min(progress, 100));

//         if (currentStep >= totalSteps) {
//           clearInterval(progressInterval);
//           setAssistantStepsDelayComplete(true);
//           setLoadingProgress(100);
//         }
//       }, intervalDuration);

//       return () => {
//         clearInterval(progressInterval);
//       };
//     }
//   }, [submittedQuery, assistantStepsDelayComplete]);

//   // Listen for new chat event to reset to empty results view
//   useEffect(() => {
//     const handleNewChat = () => {
//       // Reset all states to default values
//       setViewMode('results');
//       setSearchInput('');
//       setShowSuggestions(false);
//       setBannerVisible(false);
//       setFiles([]);
//       setActiveTab('response');
//       setSubmittedQuery('');
//       setFullResponse('');
//       setShouldStartStreaming(false);
//       setConversationHistory([]);
//       setHideHistory(true);
//       setBottomInput('');
//       setIsBottomInputMultiLine(false);
//       setActiveQuestionId(null);
//       setSearchDialogOpen(false);
//       setEditingQuestionId(null);
//       setAssistantStepsDone(false);
//       setAssistantStepsExpanded(false);
//       setAssistantStepsDelayComplete(false);
//       setLoadingProgress(0);
//       setQuestionExpanded(false);
//       setShowQuestionMore(false);
//       setQuestionHasMultipleLines(false);
//       setCarouselIndex(0);
//       setToggleOption('Insight');
//       setMenuAnchorEl(null);
//       setAugmentMenuAnchorEl(null);
//       setSelectedAugmentOption('Augment: Insight');
//       setInsightToggle(true);
//       setSearchQuery('');
//       setBookmarkDialogOpen(false);
//       setBookmarkSearchQuery('');
//     };
//     window.addEventListener('augmentAiNewChat', handleNewChat);
//     return () => {
//       window.removeEventListener('augmentAiNewChat', handleNewChat);
//     };
//   }, []);

//   // Listen for agents click event to reset to default prompt view
//   useEffect(() => {
//     const handleAgentsClick = () => {
//       // Reset all states to default values
//       setViewMode('prompt');
//       setSearchInput('');
//       setShowSuggestions(false);
//       setBannerVisible(true);
//       setFiles([]);
//       setActiveTab('response');
//       setSubmittedQuery('');
//       setFullResponse('');
//       setShouldStartStreaming(false);
//       setConversationHistory([]);
//       setHideHistory(false);
//       setBottomInput('');
//       setIsBottomInputMultiLine(false);
//       setActiveQuestionId(null);
//       setSearchDialogOpen(false);
//       setEditingQuestionId(null);
//       setAssistantStepsDone(false);
//       setAssistantStepsExpanded(false);
//       setAssistantStepsDelayComplete(false);
//       setLoadingProgress(0);
//       setQuestionExpanded(false);
//       setShowQuestionMore(false);
//       setQuestionHasMultipleLines(false);
//       setCarouselIndex(0);
//       setToggleOption('Insight');
//       setMenuAnchorEl(null);
//       setAugmentMenuAnchorEl(null);
//       setSelectedAugmentOption('Augment: Insight');
//       setInsightToggle(true);
//       setSearchQuery('');
//       setBookmarkDialogOpen(false);
//       setBookmarkSearchQuery('');
//     };
//     window.addEventListener('augmentAiAgentsClick', handleAgentsClick);
//     return () => {
//       window.removeEventListener('augmentAiAgentsClick', handleAgentsClick);
//     };
//   }, []);

//   // Listen for search dialog event to open the dialog
//   useEffect(() => {
//     const handleSearchDialog = () => {
//       setSearchDialogOpen(true);
//     };
//     window.addEventListener('augmentAiSearchDialog', handleSearchDialog);
//     return () => {
//       window.removeEventListener('augmentAiSearchDialog', handleSearchDialog);
//     };
//   }, []);

//   // Toggle sidebar function
//   const handleSidebarToggle = () => {
//     const newState = !sidebarExpanded;
//     setSidebarExpanded(newState);
//     localStorage.setItem('augmentAiSidebarExpanded', JSON.stringify(newState));
//     if (typeof window !== 'undefined') {
//       window.dispatchEvent(
//         new CustomEvent('augmentAiSidebarToggle', {
//           detail: { expanded: newState },
//         })
//       );
//     }
//   };

//   // Menu handlers
//   const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
//     setMenuAnchorEl(event.currentTarget);
//   };

//   const handleMenuClose = () => {
//     setMenuAnchorEl(null);
//   };

//   const handleMenuItemClick = (option: string) => {
//     handleMenuClose();
//     // Handle menu item selection here
//     console.log('Selected:', option);
//   };

//   // Augment menu handlers
//   const handleAugmentMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
//     event.preventDefault();
//     event.stopPropagation();
//     console.log('Augment menu button clicked', event.currentTarget);
//     setAugmentMenuAnchorEl(event.currentTarget);
//   };

//   const handleAugmentMenuClose = () => {
//     console.log('Closing augment menu');
//     setAugmentMenuAnchorEl(null);
//   };

//   const handleAugmentMenuItemClick = (option: string) => {
//     setSelectedAugmentOption(option);
//     handleAugmentMenuClose();
//     // Handle menu item selection here
//     console.log('Selected:', option);
//   };

//   // Globe menu handlers
//   const handleGlobeMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
//     event.preventDefault();
//     event.stopPropagation();
//     setGlobeMenuAnchorEl(event.currentTarget);
//   };

//   const handleGlobeMenuClose = () => {
//     setGlobeMenuAnchorEl(null);
//   };

//   // Microchip menu handlers
//   const handleMicrochipMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
//     event.preventDefault();
//     event.stopPropagation();
//     setMicrochipMenuAnchorEl(event.currentTarget);
//   };

//   const handleMicrochipMenuClose = () => {
//     setMicrochipMenuAnchorEl(null);
//   };

//   // Microchip menu items
//   const microchipMenuItems = [
//     {
//       key: 'Auto',
//       icon: faStar,
//       title: 'Auto',
//       description: 'Chooses Fast or Expert',
//     },
//     {
//       key: 'Fast',
//       icon: faBolt,
//       title: 'Fast',
//       description: 'Quick responses',
//     },
//     {
//       key: 'Expert',
//       icon: faBrain,
//       title: 'Expert',
//       description: 'Thinks hard',
//     },
//     {
//       key: 'Augment 4 Fast',
//       icon: faCircleNodes,
//       title: 'Augment 4 Fast',
//       description: 'Beta',
//     },
//     {
//       key: 'Heavy',
//       icon: faDatabase,
//       title: 'Heavy',
//       description: 'Team of experts',
//     },
//   ];

//   // Globe menu items
//   const globeMenuItems = [
//     {
//       key: 'location',
//       icon: faLocationDot,
//       title: 'Locations',
//       description: 'Search for locations',
//     },
//     {
//       key: 'project',
//       icon: faTowerObservation,
//       title: 'Projects',
//       description: 'Search for projects',
//     },
//     {
//       key: 'ticket',
//       icon: faListCheck,
//       title: 'Tickets',
//       description: 'Search for tickets',
//     },
//     {
//       key: 'asset',
//       icon: faBoxesStacked,
//       title: 'Assets',
//       description: 'Search for assets',
//     },
//   ];

//   const handleSearchSourceToggle = (source: 'location' | 'project' | 'ticket' | 'asset') => {
//     setSearchSources((prev) => ({
//       ...prev,
//       [source]: !prev[source],
//     }));
//   };

//   // Get the icon(s) to display based on selected options
//   const getSelectedIcons = () => {
//     const selectedIcons: Array<{ icon: any; key: string }> = [];

//     /* if (searchSources.location) {
//       selectedIcons.push({ icon: faLocationDot, key: 'location' });
//     }
//     if (searchSources.project) {
//       selectedIcons.push({ icon: faTowerObservation, key: 'project' });
//     }
//     if (searchSources.ticket) {
//       selectedIcons.push({ icon: faListCheck, key: 'ticket' });
//     }
//     if (searchSources.asset) {
//       selectedIcons.push({ icon: faBoxesStacked, key: 'asset' });
//     } */

//     // If no options selected, show default (all icons or first icon)
//     if (selectedIcons.length === 0) {
//       return [{ icon: faCubes, key: 'default' }];
//     }

//     return selectedIcons;
//   };

//   // Handle agent card click - switch to New Chat view with selected agent
//   const handleAgentCardClick = (agentName: string) => {
//     // Set the selected agent in the top nav
//     setSelectedAugmentOption(agentName);
//     // Reset to empty results view with bottom input visible (New Chat view)
//     setViewMode('results');
//     setSearchInput('');
//     setBottomInput('');
//     setFiles([]);
//     setSubmittedQuery('');
//     setFullResponse('');
//     setShouldStartStreaming(false);
//     setActiveTab('response');
//     setBannerVisible(false);
//     setConversationHistory([]);
//     setHideHistory(true);
//     setAssistantStepsDone(false);
//     setAssistantStepsExpanded(false);
//     setAssistantStepsDelayComplete(false);
//     setLoadingProgress(0);
//     setQuestionExpanded(false);
//     setShowQuestionMore(false);
//     setEditingQuestionId(null);
//   };

//   const { getRootProps, getInputProps } = useDropzone({
//     onDrop: (acceptedFiles) => {
//       setFiles(acceptedFiles);
//       // If Safety or Assets is selected and files are uploaded, show response screen
//       if ((toggleOption === 'Safety' || toggleOption === 'Assets') && acceptedFiles.length > 0) {
//         // Move current question to history if it exists
//         if (submittedQuery && fullResponse) {
//           const newId = `conv-${Date.now()}-${Math.random()}`;
//           setConversationHistory((prev) => [
//             {
//               id: newId,
//               query: submittedQuery,
//               response: fullResponse,
//               activeTab: activeTab,
//               shouldStart: false,
//               assistantStepsExpanded: false,
//               questionExpanded: false,
//               showQuestionMore: false,
//             },
//             ...prev,
//           ]);
//         }
//         // Hide history and reset streaming state
//         setHideHistory(true);
//         setShouldStartStreaming(false);
//         setFullResponse('');
//         setAssistantStepsDone(false);
//         setAssistantStepsExpanded(true);
//         setAssistantStepsDelayComplete(false);
//         setLoadingProgress(0);
//         setQuestionExpanded(false);
//         // Reset state first, then set new question
//         setTimeout(() => {
//           setSelectedAugmentOption(toggleOption);
//           setSubmittedQuery(
//             toggleOption === 'Safety'
//               ? 'Safety Equipment Detection'
//               : toggleOption === 'Assets'
//               ? 'Intelligent Asset Analysis'
//               : `File upload: ${acceptedFiles.map((f) => f.name).join(', ')}`
//           );
//           setViewMode('results');
//           setActiveTab('response');
//           setFullResponse(fullDemoResponse);
//           // Scroll to top
//           setTimeout(() => {
//             const scrollElement = getScrollableElement();
//             if (scrollElement) {
//               scrollElement.scrollTo({
//                 top: 0,
//                 behavior: 'smooth',
//               });
//             }
//           }, 50);
//         }, 50);
//       }
//     },
//     noClick: true,
//     noKeyboard: true,
//   });

//   useEffect(() => {
//     if (isMounted()) {
//       setComponent(
//         <NavInfo
//           title={
//             <Stack
//               direction="row"
//               alignItems="center"
//               gap={1}
//               justifyContent="space-between"
//             >
//               <IconButton
//                 onClick={handleSidebarToggle}
//                 sx={{
//                   color: theme.palette.mode === 'dark' ? 'common.white' : theme.palette.grey[400],
//                   // transform: sidebarExpanded ? 'rotate(0deg)' : 'rotate(180deg)',
//                 }}
//                 size="small"
//               >
//                 <LiPanelLeft
//                   color={theme.palette.mode === 'dark' ? '#FFFFFF' : theme.palette.grey[400]}
//                   width={24}
//                   height={24}
//                 />
//               </IconButton>
//               {viewMode === 'results' && (
//                 <>
//                   <Button
//                     type="button"
//                     onClick={handleAugmentMenuClick}
//                     endIcon={
//                       <SvgIcon sx={{ fontSize: '14px !important', color: 'text.secondary' }}>
//                         <FontAwesomeIcon icon={faAnglesUpDown} />
//                       </SvgIcon>
//                     }
//                     variant="text"
//                     color="inherit"
//                     sx={{
//                       fontSize: '16px',
//                       fontWeight: 400,
//                       padding: '4px 8px',
//                       color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
//                     }}
//                   >
//                     {selectedAugmentOption === 'Assets'
//                       ? 'Augment: Intelligent Asset Analysis'
//                       : selectedAugmentOption === 'Safety'
//                       ? 'Augment: Safety Detection'
//                       : selectedAugmentOption}
//                   </Button>
//                   <Menu
//                     anchorEl={augmentMenuAnchorEl}
//                     open={augmentMenuOpen}
//                     onClose={handleAugmentMenuClose}
//                     anchorOrigin={{
//                       vertical: 'bottom',
//                       horizontal: 'left',
//                     }}
//                     transformOrigin={{
//                       vertical: 'top',
//                       horizontal: 'left',
//                     }}
//                     PaperProps={{
//                       sx: {
//                         borderRadius: '10px',
//                         minWidth: '240px',
//                         mt: 0.5,
//                       },
//                     }}
//                   >
//                     {/* Insight Header with Toggle */}
//                     <Box
//                       sx={{
//                         px: 2.5,
//                         py: 1.5,
//                         display: 'flex',
//                         alignItems: 'center',
//                         justifyContent: 'space-between',
//                       }}
//                     >
//                       <Stack
//                         direction="row"
//                         spacing={1.5}
//                         alignItems="center"
//                       >
//                         <SvgIcon
//                           sx={{
//                             fontSize: '18px',
//                             color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
//                           }}
//                         >
//                           <FontAwesomeIcon icon={faDatabase} />
//                         </SvgIcon>
//                         <Typography
//                           variant="body2"
//                           sx={{
//                             fontSize: '16px',
//                             fontWeight: 500,
//                             color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
//                           }}
//                         >
//                           Insight
//                         </Typography>
//                       </Stack>
//                       <Stack
//                         direction="row"
//                         spacing={1}
//                         alignItems="center"
//                       >
//                         <Switch
//                           size="small"
//                           color="primary"
//                         />
//                         <Typography
//                           variant="caption"
//                           color="primary"
//                           sx={{
//                             marginLeft: '0 !important',
//                             fontWeight: 500,
//                             fontSize: '14px',
//                           }}
//                         >
//                           Pro+
//                         </Typography>
//                       </Stack>
//                     </Box>

//                     {/* Hub Menu Item */}
//                     <MenuItem
//                       onClick={() => handleAugmentMenuItemClick('Augment: Hub')}
//                       sx={{
//                         px: 2,
//                         py: 1.5,
//                       }}
//                     >
//                       <Stack
//                         direction="row"
//                         spacing={1.5}
//                         alignItems="center"
//                       >
//                         <SvgIcon
//                           sx={{
//                             fontSize: '18px',
//                             color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
//                           }}
//                         >
//                           <FontAwesomeIcon icon={faBrain} />
//                         </SvgIcon>
//                         <Typography
//                           variant="body2"
//                           sx={{
//                             fontSize: '16px',
//                             color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
//                           }}
//                         >
//                           Hub
//                         </Typography>
//                       </Stack>
//                     </MenuItem>

//                     <Divider
//                       sx={{
//                         borderColor:
//                           theme.palette.mode === 'dark'
//                             ? 'rgba(255, 255, 255, 0.1)'
//                             : 'rgba(0, 0, 0, 0.1)',
//                       }}
//                     />

//                     {/* AUGMENT VISION Separator */}
//                     <Box
//                       sx={{
//                         px: 2,
//                         py: 1,
//                       }}
//                     >
//                       <Typography
//                         variant="caption"
//                         sx={{
//                           color:
//                             theme.palette.mode === 'dark'
//                               ? 'rgba(255, 255, 255, 0.6)'
//                               : 'rgba(0, 0, 0, 0.6)',
//                           fontWeight: 500,
//                           fontSize: '14px',
//                           textTransform: 'uppercase',
//                           letterSpacing: '0.5px',
//                         }}
//                       >
//                         VISION
//                       </Typography>
//                     </Box>

//                     {/* Safety Detection Menu Item */}
//                     <MenuItem
//                       onClick={() => handleAugmentMenuItemClick('Safety')}
//                       sx={{
//                         px: 2,
//                         py: 1.5,
//                       }}
//                     >
//                       <Stack
//                         direction="row"
//                         spacing={1.5}
//                         alignItems="center"
//                       >
//                         <SvgIcon
//                           sx={{
//                             fontSize: '18px',
//                             color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
//                           }}
//                         >
//                           <FontAwesomeIcon icon={faHardHat} />
//                         </SvgIcon>
//                         <Typography
//                           variant="body2"
//                           sx={{
//                             color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
//                             fontSize: '16px',
//                           }}
//                         >
//                           Safety
//                         </Typography>
//                       </Stack>
//                     </MenuItem>

//                     {/* Asset Detection Menu Item */}
//                     <MenuItem
//                       onClick={() => handleAugmentMenuItemClick('Assets')}
//                       sx={{
//                         px: 2,
//                         py: 1.5,
//                       }}
//                     >
//                       <Stack
//                         direction="row"
//                         spacing={1.5}
//                         alignItems="center"
//                       >
//                         <SvgIcon
//                           sx={{
//                             fontSize: '18px',
//                             color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
//                           }}
//                         >
//                           <FontAwesomeIcon icon={faBoxOpen} />
//                         </SvgIcon>
//                         <Typography
//                           variant="body2"
//                           sx={{
//                             color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
//                             fontSize: '16px',
//                           }}
//                         >
//                           Asset
//                         </Typography>
//                       </Stack>
//                     </MenuItem>

//                     <Divider
//                       sx={{
//                         borderColor:
//                           theme.palette.mode === 'dark'
//                             ? 'rgba(255, 255, 255, 0.1)'
//                             : 'rgba(0, 0, 0, 0.1)',
//                       }}
//                     />

//                     {/* AUGMENT Agents Separator */}
//                     <Box
//                       sx={{
//                         px: 2,
//                         py: 1,
//                       }}
//                     >
//                       <Typography
//                         variant="caption"
//                         sx={{
//                           color:
//                             theme.palette.mode === 'dark'
//                               ? 'rgba(255, 255, 255, 0.6)'
//                               : 'rgba(0, 0, 0, 0.6)',
//                           fontWeight: 500,
//                           fontSize: '14px',
//                           textTransform: 'uppercase',
//                           letterSpacing: '0.5px',
//                         }}
//                       >
//                         Agents
//                       </Typography>
//                     </Box>

//                     <MenuItem
//                       onClick={() => handleAugmentMenuItemClick('Outage Intelligence')}
//                       sx={{
//                         px: 2,
//                         py: 1.5,
//                       }}
//                     >
//                       <Stack
//                         direction="row"
//                         spacing={1.5}
//                         alignItems="center"
//                       >
//                         <Avatar
//                           sx={{
//                             width: 20,
//                             height: 20,
//                             minHeight: 'auto',
//                             minWidth: 'auto',
//                           }}
//                           src="/assets/ai-images/agent-1.png"
//                           alt="Outage Intelligence"
//                         />
//                         <Typography
//                           variant="body2"
//                           sx={{
//                             color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
//                             fontSize: '16px',
//                           }}
//                         >
//                           Outage Intelligence
//                         </Typography>
//                       </Stack>
//                     </MenuItem>

//                     <MenuItem
//                       onClick={() => handleAugmentMenuItemClick('Lease Intelligence')}
//                       sx={{
//                         px: 2,
//                         py: 1.5,
//                       }}
//                     >
//                       <Stack
//                         direction="row"
//                         spacing={1.5}
//                         alignItems="center"
//                       >
//                         <Avatar
//                           sx={{
//                             width: 20,
//                             height: 20,
//                             minHeight: 'auto',
//                             minWidth: 'auto',
//                           }}
//                           src="/assets/ai-images/agent-2.png"
//                           alt="Lease Intelligence"
//                         />
//                         <Typography
//                           variant="body2"
//                           sx={{
//                             color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
//                             fontSize: '16px',
//                           }}
//                         >
//                           Lease Intelligence
//                         </Typography>
//                       </Stack>
//                     </MenuItem>

//                     <MenuItem
//                       onClick={() => handleAugmentMenuItemClick('SOP Assistant')}
//                       sx={{
//                         px: 2,
//                         py: 1.5,
//                       }}
//                     >
//                       <Stack
//                         direction="row"
//                         spacing={1.5}
//                         alignItems="center"
//                       >
//                         <Avatar
//                           sx={{
//                             width: 20,
//                             height: 20,
//                             minHeight: 'auto',
//                             minWidth: 'auto',
//                           }}
//                           src="/assets/ai-images/agent-3.png"
//                           alt="SOP Assistant"
//                         />
//                         <Typography
//                           variant="body2"
//                           sx={{
//                             color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
//                             fontSize: '16px',
//                           }}
//                         >
//                           SOP Assistant
//                         </Typography>
//                       </Stack>
//                     </MenuItem>

//                     <MenuItem
//                       onClick={() => handleAugmentMenuItemClick('Bot GPT 5.0')}
//                       sx={{
//                         px: 2,
//                         py: 1.5,
//                       }}
//                     >
//                       <Stack
//                         direction="row"
//                         spacing={1.5}
//                         alignItems="center"
//                       >
//                         <Avatar
//                           sx={{
//                             width: 20,
//                             height: 20,
//                             minHeight: 'auto',
//                             minWidth: 'auto',
//                           }}
//                           src="/assets/ai-images/agent-4.png"
//                           alt="Bot GPT 5.0"
//                         />
//                         <Typography
//                           variant="body2"
//                           sx={{
//                             color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
//                             fontSize: '16px',
//                           }}
//                         >
//                           Bot GPT 5.0
//                         </Typography>
//                       </Stack>
//                     </MenuItem>
//                   </Menu>
//                 </>
//               )}
//               {viewMode !== 'results' && bannerVisible && (
//                 <Paper
//                   sx={{
//                     position: 'absolute',
//                     left: '50%',
//                     transform: 'translateX(-50%)',
//                     backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
//                     borderRadius: '8px',
//                     px: 2,
//                     py: 1,
//                     display: 'flex',
//                     alignItems: 'center',
//                     gap: 2,
//                     maxWidth: '600px',
//                   }}
//                 >
//                   <Stack
//                     direction="row"
//                     alignItems="center"
//                     spacing={2}
//                   >
//                     <Chip
//                       label="NEW"
//                       size="small"
//                       sx={{
//                         height: '22px',
//                         fontSize: '16px',
//                         fontWeight: 400,
//                         backgroundColor:
//                           theme.palette.mode === 'dark' ? 'neutral.900' : 'transparent',
//                         color: theme.palette.mode === 'dark' ? 'common.white' : '#3490DC',
//                         border: `1px solid ${
//                           theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#3490DC'
//                         }`,
//                         borderRadius: '6px',
//                       }}
//                     />
//                     <Typography
//                       variant="body2"
//                       sx={{
//                         color: theme.palette.mode === 'dark' ? 'info.light' : '#4664F0',
//                         fontSize: '16px',
//                       }}
//                     >
//                       Generate Video Explanations. Click to learn more.
//                     </Typography>
//                   </Stack>
//                   <IconButton
//                     size="small"
//                     onClick={() => setBannerVisible(false)}
//                     sx={{ ml: 'auto' }}
//                   >
//                     <FontAwesomeIcon
//                       icon={faXmark}
//                       style={{
//                         fontSize: '14px',
//                         color:
//                           theme.palette.mode === 'dark'
//                             ? theme.palette.info.light
//                             : theme.palette.grey[600],
//                       }}
//                     />
//                   </IconButton>
//                 </Paper>
//               )}

//               <IconButton
//                 onClick={() => setBookmarkDialogOpen(true)}
//                 sx={{
//                   color: theme.palette.mode === 'dark' ? 'common.white' : theme.palette.grey[600],
//                   position: 'absolute',
//                   left: 'calc(100% - 328px)',
//                 }}
//               >
//                 <SvgIcon sx={{ fontSize: '22px !important' }}>
//                   <FontAwesomeIcon icon={faBookmark} />
//                 </SvgIcon>
//               </IconButton>
//             </Stack>
//           }
//           showProjectInfo={false}
//         />
//       );
//     }
//   }, [
//     isMounted,
//     setComponent,
//     sidebarExpanded,
//     theme,
//     bannerVisible,
//     viewMode,
//     augmentMenuAnchorEl,
//     selectedAugmentOption,
//     bookmarkDialogOpen,
//   ]);

//   return (
//     <>
//       <Box
//         component="main"
//         sx={{
//           flexGrow: 1,
//           height: 'calc(100vh - 180px)',
//           display: 'flex',
//           flexDirection: 'column',
//           backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : '',
//           overflow: 'auto',
//           minWidth: 0,
//         }}
//       >
//         {/* Main Content */}
//         <Stack
//           flexGrow={1}
//           sx={{
//             backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'grey.100',
//             position: 'relative',
//             display: 'flex',
//             flexDirection: 'column',
//             alignItems: 'center',
//             justifyContent: viewMode === 'results' ? 'flex-start' : 'center',
//             gap: 3,
//             px: 0,
//             py: 0,
//           }}
//           {...getRootProps()}
//         >
//           <input {...getInputProps()} />

//           {viewMode === 'prompt' ? (
//             <>
//               {/* Main Prompt */}
//               <Stack
//                 direction="row"
//                 justifyContent="space-between"
//                 alignItems="center"
//                 gap={1}
//               >
//                 <Box>
//                   <img
//                     src="/assets/augment-logo/Vector-black.svg"
//                     alt="Augment Logo"
//                     style={{
//                       height: '36px',
//                       width: 'auto',
//                       filter: theme.palette.mode === 'dark' ? 'brightness(0) invert(1)' : 'none',
//                     }}
//                   />
//                 </Box>
//                 <Box>
//                   <Typography
//                     variant="h6"
//                     sx={{
//                       marginTop: '-18px',
//                       fontWeight: 700,
//                       color: theme.palette.mode === 'dark' ? 'text.primary' : '#0D121C',
//                       fontSize: '37px',
//                       letterSpacing: '-2px',
//                       fontFamily: '"Manrope", sans-serif',
//                     }}
//                   >
//                     your
//                   </Typography>
//                 </Box>
//                 <Box
//                   sx={{
//                     height: '60px',
//                     overflow: 'hidden',
//                     position: 'relative',
//                     mb: 1.5,
//                   }}
//                 >
//                   <Box
//                     ref={carouselTrackRef}
//                     sx={{
//                       display: 'flex',
//                       flexDirection: 'column',
//                       transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
//                     }}
//                   >
//                     {/* Render items twice for seamless looping */}
//                     {[...carouselTexts, ...carouselTexts].map((text, index) => (
//                       <Box
//                         key={index}
//                         sx={{
//                           height: '60px',
//                           display: 'flex',
//                           alignItems: 'center',
//                           flexShrink: 0,
//                         }}
//                       >
//                         <Typography
//                           variant="h6"
//                           sx={{
//                             marginTop: '-6px',
//                             color: theme.palette.mode === 'dark' ? 'text.primary' : '#0D121C',
//                             fontWeight: 700,
//                             fontSize: '37px',
//                             letterSpacing: '-2px',
//                             fontFamily: '"Manrope", sans-serif',
//                           }}
//                         >
//                           {text}
//                         </Typography>
//                       </Box>
//                     ))}
//                   </Box>
//                 </Box>
//               </Stack>

//               {/* Toggle Buttons */}
//               <Stack
//                 direction="row"
//                 justifyContent="flex-start"
//                 alignItems="center"
//                 gap={2}
//                 // sx={{ mb: 2 }}
//               >
//                 <Button
//                   onClick={() => setToggleOption('Insight')}
//                   aria-label="insight"
//                   startIcon={<FontAwesomeIcon icon={faDatabase} />}
//                   sx={{
//                     fontSize: '16px',
//                     boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
//                     border: '1px solid',
//                     borderColor:
//                       toggleOption === 'Insight'
//                         ? '#ec4899'
//                         : theme.palette.mode === 'dark'
//                         ? 'rgba(255, 255, 255, 0.23)'
//                         : '#e0e0e0',
//                     borderRadius: '10px',
//                     px: 3,
//                     textTransform: 'none',
//                     fontWeight: 500,
//                     backgroundColor:
//                       toggleOption === 'Insight'
//                         ? 'primary.main'
//                         : theme.palette.mode === 'dark'
//                         ? 'rgba(255, 255, 255, 0.05)'
//                         : '#ffffff',
//                     color:
//                       toggleOption === 'Insight'
//                         ? '#ffffff'
//                         : theme.palette.mode === 'dark'
//                         ? 'rgba(255, 255, 255, 0.7)'
//                         : '#666666',
//                     '&:hover': {
//                       backgroundColor:
//                         toggleOption === 'Insight'
//                           ? 'primary.main'
//                           : theme.palette.mode === 'dark'
//                           ? 'neutral.800'
//                           : 'common.white',
//                       borderColor: toggleOption === 'Insight' ? 'transparent' : 'primary.main',
//                       color: toggleOption === 'Insight' ? '#ffffff' : 'primary.main',
//                     },
//                   }}
//                 >
//                   Insight
//                 </Button>
//                 <Button
//                   onClick={() => setToggleOption('Hub')}
//                   aria-label="hub"
//                   startIcon={<FontAwesomeIcon icon={faBrain} />}
//                   sx={{
//                     fontSize: '16px',
//                     boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
//                     border: '1px solid',
//                     borderRadius: '10px',
//                     borderColor:
//                       toggleOption === 'Hub'
//                         ? '#ec4899'
//                         : theme.palette.mode === 'dark'
//                         ? 'rgba(255, 255, 255, 0.23)'
//                         : '#e0e0e0',
//                     px: 3,
//                     textTransform: 'none',
//                     fontWeight: 500,
//                     backgroundColor:
//                       toggleOption === 'Hub'
//                         ? 'primary.main'
//                         : theme.palette.mode === 'dark'
//                         ? 'rgba(255, 255, 255, 0.05)'
//                         : '#ffffff',
//                     color:
//                       toggleOption === 'Hub'
//                         ? '#ffffff'
//                         : theme.palette.mode === 'dark'
//                         ? 'rgba(255, 255, 255, 0.7)'
//                         : '#666666',
//                     '&:hover': {
//                       backgroundColor:
//                         toggleOption === 'Hub'
//                           ? 'primary.main'
//                           : theme.palette.mode === 'dark'
//                           ? 'neutral.800'
//                           : 'common.white',
//                       borderColor: toggleOption === 'Hub' ? 'transparent' : 'primary.main',
//                       color: toggleOption === 'Hub' ? '#ffffff' : 'primary.main',
//                     },
//                   }}
//                 >
//                   Hub
//                 </Button>
//                 <Button
//                   onClick={() => setToggleOption('Safety')}
//                   aria-label="safety detection"
//                   startIcon={<FontAwesomeIcon icon={faHardHat} />}
//                   sx={{
//                     fontSize: '16px',
//                     boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
//                     border: '1px solid',
//                     borderColor:
//                       toggleOption === 'Safety'
//                         ? '#ec4899'
//                         : theme.palette.mode === 'dark'
//                         ? 'rgba(255, 255, 255, 0.23)'
//                         : '#e0e0e0',
//                     borderRadius: '10px',
//                     px: 3,
//                     py: 1,
//                     textTransform: 'none',
//                     fontWeight: 500,
//                     backgroundColor:
//                       toggleOption === 'Safety'
//                         ? 'primary.main'
//                         : theme.palette.mode === 'dark'
//                         ? 'rgba(255, 255, 255, 0.05)'
//                         : '#ffffff',
//                     color:
//                       toggleOption === 'Safety'
//                         ? '#ffffff'
//                         : theme.palette.mode === 'dark'
//                         ? 'rgba(255, 255, 255, 0.7)'
//                         : '#666666',
//                     '&:hover': {
//                       backgroundColor:
//                         toggleOption === 'Safety'
//                           ? 'primary.main'
//                           : theme.palette.mode === 'dark'
//                           ? 'neutral.800'
//                           : 'common.white',
//                       borderColor: toggleOption === 'Safety' ? 'transparent' : 'primary.main',
//                       color: toggleOption === 'Safety' ? '#ffffff' : 'primary.main',
//                     },
//                   }}
//                 >
//                   Safety{' '}
//                 </Button>
//                 <Button
//                   onClick={() => setToggleOption('Assets')}
//                   aria-label="asset detection"
//                   startIcon={<FontAwesomeIcon icon={faBoxOpen} />}
//                   sx={{
//                     fontSize: '16px',
//                     boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
//                     border: '1px solid',
//                     borderColor:
//                       toggleOption === 'Assets'
//                         ? '#ec4899'
//                         : theme.palette.mode === 'dark'
//                         ? 'rgba(255, 255, 255, 0.23)'
//                         : '#e0e0e0',
//                     borderRadius: '10px',
//                     px: 3,
//                     py: 1,
//                     textTransform: 'none',
//                     fontWeight: 500,
//                     backgroundColor:
//                       toggleOption === 'Assets'
//                         ? 'primary.main'
//                         : theme.palette.mode === 'dark'
//                         ? 'rgba(255, 255, 255, 0.05)'
//                         : '#ffffff',
//                     color:
//                       toggleOption === 'Assets'
//                         ? '#ffffff'
//                         : theme.palette.mode === 'dark'
//                         ? 'rgba(255, 255, 255, 0.7)'
//                         : '#666666',
//                     '&:hover': {
//                       backgroundColor:
//                         toggleOption === 'Assets'
//                           ? 'primary.main'
//                           : theme.palette.mode === 'dark'
//                           ? 'neutral.800'
//                           : 'common.white',
//                       borderColor: toggleOption === 'Assets' ? 'transparent' : 'primary.main',
//                       color: toggleOption === 'Assets' ? '#ffffff' : 'primary.main',
//                     },
//                   }}
//                 >
//                   Asset
//                 </Button>
//               </Stack>

//               {/* Large Input Box */}
//               <Box
//                 ref={inputContainerRef}
//                 sx={{
//                   width: '100%',
//                   maxWidth: '800px',
//                   position: 'relative',
//                 }}
//               >
//                 <Box
//                   sx={{
//                     zIndex: 1001,
//                     width: '100%',
//                     height:
//                       toggleOption === 'Safety' || toggleOption === 'Assets' ? '186px' : 'auto',
//                     backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.100',
//                     borderRadius: showSuggestions ? '18px 18px 0px 0px' : '18px',
//                     border: `1px solid ${
//                       theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0'
//                     }`,
//                     overflow: showSuggestions ? 'visible' : 'hidden',
//                     position: 'relative',
//                     minHeight: searchInput.trim() ? 'auto' : 'auto',
//                     display: 'flex',
//                     flexDirection: 'column',
//                     justifyContent: searchInput.trim()
//                       ? 'flex-start'
//                       : toggleOption === 'Safety' || toggleOption === 'Assets'
//                       ? 'center'
//                       : 'space-between',
//                     boxShadow: theme.shadows[2],
//                   }}
//                 >
//                   {/* FileDropzone - always visible */}
//                   <FileDropzone
//                     uploadAreaClassName={
//                       toggleOption === 'Safety' || toggleOption === 'Assets'
//                         ? 'file-dropzone-stack-safety-assets'
//                         : ''
//                     }
//                     files={files}
//                     onDrop={(accepted: File[]) => {
//                       setFiles(accepted);
//                       // If Safety or Assets is selected and files are uploaded, show response screen
//                       if (
//                         (toggleOption === 'Safety' || toggleOption === 'Assets') &&
//                         accepted.length > 0
//                       ) {
//                         // Move current question to history if it exists
//                         if (submittedQuery && fullResponse) {
//                           const newId = `conv-${Date.now()}-${Math.random()}`;
//                           setConversationHistory((prev) => [
//                             {
//                               id: newId,
//                               query: submittedQuery,
//                               response: fullResponse,
//                               activeTab: activeTab,
//                               shouldStart: false,
//                               assistantStepsExpanded: false,
//                               questionExpanded: false,
//                               showQuestionMore: false,
//                             },
//                             ...prev,
//                           ]);
//                         }
//                         // Hide history and reset streaming state
//                         setHideHistory(true);
//                         setShouldStartStreaming(false);
//                         setFullResponse('');
//                         setAssistantStepsDone(false);
//                         setAssistantStepsExpanded(true);
//                         setAssistantStepsDelayComplete(false);
//                         setLoadingProgress(0);
//                         setQuestionExpanded(false);
//                         // Reset state first, then set new question
//                         setTimeout(() => {
//                           setSelectedAugmentOption(toggleOption);
//                           setSubmittedQuery(
//                             toggleOption === 'Safety'
//                               ? 'Safety Equipment Detection'
//                               : toggleOption === 'Assets'
//                               ? 'Intelligent Asset Analysis'
//                               : `File upload: ${accepted.map((f) => f.name).join(', ')}`
//                           );
//                           setViewMode('results');
//                           setActiveTab('response');
//                           setFullResponse(fullDemoResponse);
//                           // Scroll to top
//                           setTimeout(() => {
//                             const scrollElement = getScrollableElement();
//                             if (scrollElement) {
//                               scrollElement.scrollTo({
//                                 top: 0,
//                                 behavior: 'smooth',
//                               });
//                             }
//                           }, 50);
//                         }, 50);
//                       }
//                     }}
//                     onRemove={(fileToRemove) => {
//                       setFiles((prevFiles) => prevFiles.filter((file) => file !== fileToRemove));
//                     }}
//                     maxFiles={10}
//                     width="100%"
//                     uploaderText={
//                       toggleOption === 'Safety'
//                         ? 'Detect Safety with Augment'
//                         : toggleOption === 'Assets'
//                         ? 'Detect Assets with Augment'
//                         : 'Drag Image or PDF here'
//                     }
//                     caption={
//                       toggleOption === 'Safety'
//                         ? 'Drop in an image and let our AI identify hazards, violations, and protective gear gaps. (JPG or PNG, Max file size is 10 MB)'
//                         : toggleOption === 'Assets'
//                         ? 'Drop in an image and let our AI identify hazards, violations, and protective gear gaps. (JPG or PNG, Max file size is 10 MB)'
//                         : ''
//                     }
//                     accept={{
//                       'image/*': [],
//                       'application/pdf':
//                         toggleOption !== 'Safety' && toggleOption !== 'Assets'
//                           ? []
//                           : ['application/pdf'],
//                     }}
//                   />

//                   {/* Ask Anything Input */}
//                   <Box
//                     sx={{
//                       position: 'relative',
//                       width: '100%',
//                       minHeight: '60px',
//                       display:
//                         toggleOption === 'Safety' || toggleOption === 'Assets' ? 'none' : 'flex',
//                       flexDirection: 'column',
//                     }}
//                   >
//                     <OutlinedInput
//                       placeholder="Ask anything"
//                       value={searchInput}
//                       onChange={(e) => {
//                         const value = e.target.value;
//                         setSearchInput(value);
//                         setShowSuggestions(!!value.trim());
//                       }}
//                       onFocus={() => {
//                         if (searchInput.trim()) {
//                           setShowSuggestions(true);
//                         }
//                       }}
//                       onKeyDown={(e) => {
//                         if (e.key === 'Enter' && !e.shiftKey) {
//                           e.preventDefault();
//                           const q = searchInput.trim();
//                           if (!q) return;
//                           // Move current question to history if it exists
//                           if (submittedQuery && fullResponse) {
//                             const newId = `conv-${Date.now()}-${Math.random()}`;
//                             setConversationHistory((prev) => [
//                               {
//                                 id: newId,
//                                 query: submittedQuery,
//                                 response: fullResponse,
//                                 activeTab: activeTab,
//                                 shouldStart: false,
//                                 assistantStepsExpanded: false,
//                                 questionExpanded: false,
//                                 showQuestionMore: false,
//                               },
//                               ...prev,
//                             ]);
//                           }
//                           // Hide history and reset streaming state
//                           setHideHistory(true);
//                           setShouldStartStreaming(false);
//                           setFullResponse('');
//                           setAssistantStepsDone(false);
//                           setAssistantStepsExpanded(true); // Show expanded by default for first question
//                           setAssistantStepsDelayComplete(false);
//                           setLoadingProgress(0);
//                           setQuestionExpanded(false);
//                           // Reset state first, then set new question
//                           setTimeout(() => {
//                             setSelectedAugmentOption(toggleOption);
//                             setSubmittedQuery(q);
//                             setViewMode('results');
//                             setActiveTab('response');
//                             setFullResponse(fullDemoResponse);
//                             // Don't start streaming yet - wait for assistant steps to complete
//                             // setShouldStartStreaming(true);

//                             // Scroll to top
//                             setTimeout(() => {
//                               const scrollElement = getScrollableElement();
//                               if (scrollElement) {
//                                 scrollElement.scrollTo({
//                                   top: 0,
//                                   behavior: 'smooth',
//                                 });
//                               }
//                             }, 50);
//                           }, 50);
//                         }
//                       }}
//                       fullWidth
//                       multiline
//                       minRows={2}
//                       maxRows={9}
//                       sx={{
//                         fontSize: '16px',
//                         backgroundColor:
//                           theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
//                         borderRadius: '18px 18px 0 0',
//                         py: 2,
//                         pb: 0,
//                         px: 3,
//                         pr: searchInput.trim() ? '50px' : '50px',
//                         alignItems: 'flex-start',
//                         '& .MuiOutlinedInput-input': {
//                           fontSize: '16px',
//                           padding: 0,
//                           alignSelf: 'flex-start',
//                         },
//                         '& .MuiOutlinedInput-notchedOutline': {
//                           border: 'none',
//                         },
//                         '&:hover': {
//                           backgroundColor:
//                             theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
//                         },
//                         '&.Mui-focused': {
//                           backgroundColor:
//                             theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
//                         },
//                         '&:hover .MuiOutlinedInput-notchedOutline': {
//                           border: 'none',
//                         },
//                         '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
//                           border: 'none',
//                         },
//                       }}
//                     />
//                     <Stack
//                       direction="row"
//                       spacing={3}
//                       px={3}
//                       py={2}
//                       alignItems="center"
//                       display="flex"
//                       justifyContent="flex-end"
//                       bgcolor={theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white'}
//                     >
//                       <Stack
//                         direction="row"
//                         spacing={2}
//                         alignItems="center"
//                       >
//                         <Box
//                           sx={{
//                             position: 'relative',
//                             display: 'flex',
//                             alignItems: 'center',
//                             justifyContent: 'center',
//                           }}
//                         >
//                           <Tooltip title="Set sources for search">
//                             <Badge
//                               color="primary"
//                               variant="dot"
//                               invisible={
//                                 !searchSources.location &&
//                                 !searchSources.project &&
//                                 !searchSources.ticket &&
//                                 !searchSources.asset
//                               }
//                             >
//                               <IconButton
//                                 sx={{
//                                   width: 24,
//                                   height: 24,
//                                   position: 'relative',
//                                   overflow: 'visible',
//                                   p: 0,
//                                 }}
//                                 onClick={handleGlobeMenuClick}
//                                 aria-controls={globeMenuOpen ? 'globe-menu' : undefined}
//                                 aria-haspopup="true"
//                                 aria-expanded={globeMenuOpen ? 'true' : undefined}
//                               >
//                                 <Box
//                                   sx={{
//                                     position: 'relative',
//                                     display: 'flex',
//                                     alignItems: 'center',
//                                     width: '100%',
//                                     height: '100%',
//                                   }}
//                                 >
//                                   {getSelectedIcons().map((item, index) => {
//                                     const totalIcons = getSelectedIcons().length;
//                                     const overlapOffset = totalIcons > 1 ? index * -20 : 0;
//                                     const showBackground = totalIcons >= 2;

//                                     return (
//                                       <>
//                                         {/* <Avatar
//                                       key={item.key}
//                                       sx={{
//                                         position: index === 0 ? 'relative' : 'absolute',
//                                         left: index === 0 ? 0 : `${overlapOffset}px`,
//                                         width: 24,
//                                         height: 24,
//                                         fontSize: '20px',
//                                         bgcolor: showBackground
//                                           ? theme.palette.mode === 'dark'
//                                             ? 'neutral.700'
//                                             : 'grey.100'
//                                           : 'transparent',
//                                         color:
//                                           theme.palette.mode === 'dark'
//                                             ? 'neutral.500'
//                                             : 'text.secondary',
//                                         border: showBackground
//                                           ? `2px solid ${
//                                               theme.palette.mode === 'dark'
//                                                 ? theme.palette.neutral[800]
//                                                 : 'text.secondary'
//                                             }`
//                                           : 'none',
//                                         zIndex: totalIcons - index,
//                                       }}
//                                     >
//                                       <SvgIcon sx={{ fontSize: '20px' }}>
//                                         <FontAwesomeIcon icon={item.icon} />
//                                       </SvgIcon>
//                                     </Avatar> */}

//                                         <Avatar
//                                           key={item.key}
//                                           sx={{
//                                             width: 24,
//                                             height: 24,
//                                             backgroundColor: 'transparent',
//                                             fontSize: '20px',
//                                             color:
//                                               theme.palette.mode === 'dark'
//                                                 ? 'neutral.500'
//                                                 : 'text.secondary',
//                                           }}
//                                         >
//                                           <SvgIcon sx={{ fontSize: '20px' }}>
//                                             <FontAwesomeIcon icon={faCubes} />
//                                           </SvgIcon>
//                                         </Avatar>
//                                       </>
//                                     );
//                                   })}
//                                 </Box>
//                               </IconButton>
//                             </Badge>
//                           </Tooltip>
//                         </Box>
//                         <Tooltip title="Select Model">
//                           <Badge
//                             color="primary"
//                             variant="dot"
//                             invisible={selectedMode === 'Auto'}
//                           >
//                             <IconButton
//                               sx={{ width: 24, height: 24 }}
//                               onClick={handleMicrochipMenuClick}
//                               aria-controls={microchipMenuOpen ? 'microchip-menu' : undefined}
//                               aria-haspopup="true"
//                               aria-expanded={microchipMenuOpen ? 'true' : undefined}
//                             >
//                               <FontAwesomeIcon
//                                 style={{ fontSize: '20px' }}
//                                 icon={faMicrochip}
//                               />
//                             </IconButton>
//                           </Badge>
//                         </Tooltip>
//                       </Stack>
//                       <Menu
//                         id="microchip-menu"
//                         anchorEl={microchipMenuAnchorEl}
//                         open={microchipMenuOpen}
//                         onClose={handleMicrochipMenuClose}
//                         anchorOrigin={{
//                           vertical: 'bottom',
//                           horizontal: 'left',
//                         }}
//                         transformOrigin={{
//                           vertical: 'top',
//                           horizontal: 'left',
//                         }}
//                         PaperProps={{
//                           sx: {
//                             borderRadius: '10px',
//                             width: '280px',
//                             minWidth: '280px',
//                             mt: 0.5,
//                             bgcolor: theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
//                           },
//                         }}
//                       >
//                         <Stack
//                           direction="column"
//                           spacing={1}
//                           px={2}
//                         >
//                           {microchipMenuItems.map((item) => {
//                             const isSelected = selectedMode === item.key;
//                             const iconColor = isSelected
//                               ? theme.palette.primary.main
//                               : theme.palette.mode === 'dark'
//                               ? 'common.white'
//                               : 'grey.800';
//                             const textColor = isSelected
//                               ? theme.palette.text.primary
//                               : theme.palette.mode === 'dark'
//                               ? 'common.white'
//                               : 'grey.800';

//                             return (
//                               <Box
//                                 key={item.key}
//                                 onClick={() => {
//                                   setSelectedMode(item.key);
//                                   handleMicrochipMenuClose();
//                                 }}
//                                 sx={{
//                                   cursor: 'pointer',
//                                   display: 'flex',
//                                   flexDirection: 'column',
//                                   backgroundColor: isSelected
//                                     ? theme.palette.mode === 'dark'
//                                       ? 'rgba(255, 255, 255, 0.04)'
//                                       : 'rgba(17, 25, 39, 0.12)'
//                                     : theme.palette.mode === 'dark'
//                                     ? 'common.white'
//                                     : 'common.white',
//                                   borderRadius: '10px',
//                                   p: '8px 16px 4px 16px',
//                                   '&:last-child': {
//                                     mb: 0,
//                                   },
//                                   '&:hover': {
//                                     backgroundColor:
//                                       theme.palette.mode === 'dark'
//                                         ? 'rgba(255, 255, 255, 0.04)'
//                                         : 'rgba(17, 25, 39, 0.04)',
//                                   },
//                                 }}
//                               >
//                                 <Stack
//                                   direction="row"
//                                   spacing={1.5}
//                                   alignItems="flex-start"
//                                 >
//                                   <SvgIcon
//                                     sx={{
//                                       mt: 0.5,
//                                       fontSize: '18px',
//                                       color: iconColor,
//                                     }}
//                                   >
//                                     <FontAwesomeIcon icon={item.icon} />
//                                   </SvgIcon>
//                                   <Box>
//                                     <Typography
//                                       variant="body2"
//                                       sx={{
//                                         fontSize: '16px',
//                                         lineHeight: '1',
//                                         fontWeight: 500,
//                                         color: textColor,
//                                       }}
//                                     >
//                                       {item.title}
//                                     </Typography>
//                                     <Typography
//                                       variant="caption"
//                                       sx={{
//                                         fontSize: '14px',
//                                         transform: 'translateY(-4px)',
//                                         color:
//                                           theme.palette.mode === 'dark'
//                                             ? 'rgba(255, 255, 255, 0.6)'
//                                             : 'rgba(0, 0, 0, 0.6)',
//                                       }}
//                                     >
//                                       {item.description}
//                                     </Typography>
//                                   </Box>
//                                 </Stack>
//                               </Box>
//                             );
//                           })}
//                         </Stack>
//                       </Menu>
//                       <Menu
//                         id="globe-menu"
//                         anchorEl={globeMenuAnchorEl}
//                         open={globeMenuOpen}
//                         onClose={handleGlobeMenuClose}
//                         anchorOrigin={{
//                           vertical: 'bottom',
//                           horizontal: 'left',
//                         }}
//                         transformOrigin={{
//                           vertical: 'top',
//                           horizontal: 'left',
//                         }}
//                         PaperProps={{
//                           sx: {
//                             borderRadius: '10px',
//                             width: '280px',
//                             minWidth: '280px',
//                             mt: 0.5,
//                             bgcolor: theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
//                           },
//                         }}
//                       >
//                         <Stack
//                           direction="column"
//                           spacing={1}
//                           px={2}
//                         >
//                           {globeMenuItems.map((item) => {
//                             const isSelected =
//                               searchSources[item.key as keyof typeof searchSources];
//                             const iconColor = isSelected
//                               ? theme.palette.primary.main
//                               : theme.palette.mode === 'dark'
//                               ? 'common.white'
//                               : 'grey.800';
//                             const textColor = isSelected
//                               ? theme.palette.text.primary
//                               : theme.palette.mode === 'dark'
//                               ? 'text.primary'
//                               : 'grey.800';

//                             return (
//                               <Box
//                                 key={item.key}
//                                 sx={{
//                                   display: 'flex',
//                                   flexDirection: 'column',
//                                   /* backgroundColor: isSelected
//                                     ? theme.palette.mode === 'dark'
//                                       ? 'rgba(255, 255, 255, 0.04)'
//                                       : 'rgba(17, 25, 39, 0.12)'
//                                     : theme.palette.mode === 'dark'
//                                     ? 'common.white'
//                                     : 'common.white', */
//                                   borderRadius: '10px',
//                                   p: '8px 16px 4px 16px',
//                                   '&:last-child': {
//                                     mb: 0,
//                                   },

//                                   '&:hover': {
//                                     backgroundColor:
//                                       theme.palette.mode === 'dark'
//                                         ? 'rgba(255, 255, 255, 0.04)'
//                                         : 'rgba(17, 25, 39, 0.04)',
//                                   },
//                                 }}
//                               >
//                                 <Box
//                                   sx={{
//                                     display: 'flex',
//                                     alignItems: 'center',
//                                     justifyContent: 'space-between',
//                                   }}
//                                 >
//                                   <Stack
//                                     direction="row"
//                                     spacing={1.5}
//                                     alignItems="center"
//                                   >
//                                     <SvgIcon
//                                       sx={{
//                                         mt: 0.5,
//                                         fontSize: '18px',
//                                         color: 'grey.800',
//                                       }}
//                                     >
//                                       <FontAwesomeIcon icon={item.icon} />
//                                     </SvgIcon>
//                                     <Typography
//                                       variant="body2"
//                                       sx={{
//                                         fontSize: '16px',
//                                         fontWeight: 500,
//                                         color: textColor,
//                                       }}
//                                     >
//                                       {item.title}
//                                     </Typography>
//                                   </Stack>
//                                   <Switch
//                                     size="small"
//                                     color="primary"
//                                     checked={isSelected}
//                                     onChange={() =>
//                                       handleSearchSourceToggle(
//                                         item.key as 'location' | 'project' | 'ticket' | 'asset'
//                                       )
//                                     }
//                                   />
//                                 </Box>
//                                 <Typography
//                                   variant="caption"
//                                   sx={{
//                                     fontSize: '14px',
//                                     transform: 'translateY(-4px)',
//                                     color:
//                                       theme.palette.mode === 'dark'
//                                         ? 'rgba(255, 255, 255, 0.6)'
//                                         : 'rgba(0, 0, 0, 0.6)',
//                                     ml: 4,
//                                   }}
//                                 >
//                                   {item.description}
//                                 </Typography>
//                               </Box>
//                             );
//                           })}
//                         </Stack>
//                       </Menu>
//                       <Tooltip title={searchInput.trim() ? 'Search' : 'Voice Mode'}>
//                         <IconButton
//                           size="small"
//                           onClick={() => {
//                             const q = searchInput.trim();
//                             if (!q) return;
//                             // Move current question to history if it exists
//                             if (submittedQuery && fullResponse) {
//                               const newId = `conv-${Date.now()}-${Math.random()}`;
//                               setConversationHistory((prev) => [
//                                 {
//                                   id: newId,
//                                   query: submittedQuery,
//                                   response: fullResponse,
//                                   activeTab: activeTab,
//                                   shouldStart: false,
//                                   questionExpanded: false,
//                                   showQuestionMore: false,
//                                 },
//                                 ...prev,
//                               ]);
//                             }
//                             // Hide history and reset streaming state
//                             setHideHistory(true);
//                             setShouldStartStreaming(false);
//                             setFullResponse('');
//                             // Reset state first, then set new question
//                             setTimeout(() => {
//                               setSelectedAugmentOption(toggleOption);
//                               setSubmittedQuery(q);
//                               setViewMode('results');
//                               setActiveTab('response');
//                               setFullResponse(fullDemoResponse);
//                               setShouldStartStreaming(true);
//                               // Scroll to top
//                               setTimeout(() => {
//                                 const scrollElement = getScrollableElement();
//                                 if (scrollElement) {
//                                   scrollElement.scrollTo({
//                                     top: 0,
//                                     behavior: 'smooth',
//                                   });
//                                 }
//                               }, 50);
//                             }, 50);
//                           }}
//                           sx={{
//                             // position: 'absolute',
//                             // bottom: 16,
//                             // right: 16,
//                             backgroundColor: searchInput.trim()
//                               ? theme.palette.primary.main
//                               : 'transparent',
//                             color: searchInput.trim()
//                               ? theme.palette.common.white
//                               : theme.palette.primary.main,
//                             borderRadius: '25px',
//                             width: 24,
//                             height: 24,
//                             '&:hover': {
//                               backgroundColor: searchInput.trim()
//                                 ? theme.palette.primary.dark
//                                 : 'transparent',
//                             },
//                           }}
//                         >
//                           <FontAwesomeIcon
//                             icon={searchInput.trim() ? faArrowUp : faWaveformLines}
//                             style={{
//                               fontSize: searchInput.trim() ? '16px' : '24px',
//                             }}
//                           />
//                         </IconButton>
//                       </Tooltip>
//                     </Stack>
//                   </Box>

//                   {/* Suggestions - expand with drawer-like transition and overlay content */}
//                   <Box
//                     sx={{
//                       position: 'absolute',
//                       top: '100%',
//                       left: -1, // Account for parent border
//                       right: -1, // Account for parent border
//                       width: 'calc(100% + 2px)', // Account for borders on both sides
//                       zIndex: 1002,
//                       overflow: 'hidden',
//                     }}
//                   >
//                     <Collapse
//                       in={showSuggestions}
//                       timeout={300}
//                     >
//                       <Box
//                         sx={{
//                           fontSize: '16px',
//                           width: '100%',
//                           backgroundColor:
//                             theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
//                           borderRadius: '0 0 18px 18px',
//                           border: `1px solid ${
//                             theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0'
//                           }`,
//                           borderTop: 'none',
//                           boxShadow: theme.shadows[2],
//                           overflow: 'hidden',
//                           transform: showSuggestions ? 'translateY(0)' : 'translateY(-10px)',
//                           opacity: showSuggestions ? 1 : 0,
//                           transition:
//                             'transform 300ms cubic-bezier(0.4, 0, 0.2, 1), opacity 300ms cubic-bezier(0.4, 0, 0.2, 1)',
//                         }}
//                       >
//                         {/* Divider */}
//                         <Divider
//                           sx={{
//                             borderColor:
//                               theme.palette.mode === 'dark'
//                                 ? 'rgba(255, 255, 255, 0.1)'
//                                 : '#E0E0E0',
//                           }}
//                         />

//                         {/* Suggestions */}
//                         <Box
//                           sx={{
//                             px: 1,
//                             py: 1,
//                             backgroundColor:
//                               theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
//                             maxHeight: '200px', // Approximately 5 items (40px per item + padding)
//                             overflowY: 'auto',
//                             overflowX: 'hidden',
//                           }}
//                         >
//                           <Stack spacing={1}>
//                             {suggestions.map((suggestion, index) => (
//                               <Box
//                                 key={index}
//                                 onClick={() => {
//                                   setSearchInput(suggestion);
//                                   setShowSuggestions(false);
//                                 }}
//                                 sx={{
//                                   display: 'flex',
//                                   alignItems: 'center',
//                                   gap: 1,
//                                   p: 1,
//                                   cursor: 'pointer',
//                                   backgroundColor:
//                                     theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
//                                   '&:hover': {
//                                     backgroundColor:
//                                       theme.palette.mode === 'dark' ? 'neutral.700' : 'grey.200',
//                                   },
//                                 }}
//                               >
//                                 <FontAwesomeIcon
//                                   icon={faMagnifyingGlass}
//                                   style={{
//                                     fontSize: '18px',
//                                     color:
//                                       theme.palette.mode === 'dark'
//                                         ? 'rgba(255, 255, 255, 0.7)'
//                                         : '#9E9E9E',
//                                   }}
//                                 />

//                                 <Typography
//                                   variant="body1"
//                                   sx={{
//                                     color: theme.palette.mode === 'dark' ? 'text.primary' : '#333',
//                                     fontSize: '16px',
//                                     flex: 1,
//                                     lineHeight: 1,
//                                   }}
//                                 >
//                                   {suggestion}
//                                 </Typography>
//                               </Box>
//                             ))}
//                           </Stack>
//                         </Box>
//                       </Box>
//                     </Collapse>
//                   </Box>
//                 </Box>
//               </Box>

//               {/* AI Agents Section */}
//               <Stack
//                 direction="column"
//                 gap={3}
//                 sx={{
//                   mt: 6,
//                   mb: 4,
//                   width: '100%',
//                   maxWidth: '1200px',
//                   mx: 'auto',
//                 }}
//               >
//                 {/* Heading */}
//                 <Stack
//                   direction="column"
//                   alignItems="center"
//                   gap={1}
//                 >
//                   <Typography
//                     variant="body2"
//                     sx={{
//                       fontWeight: 600,
//                       fontSize: '16px',
//                       color: theme.palette.mode === 'dark' ? 'text.primary' : '#1a1a1a',
//                       textAlign: 'center',
//                     }}
//                   >
//                     AI Agents: Purpose-Built for Performance
//                   </Typography>
//                   <Typography
//                     variant="body1"
//                     sx={{
//                       color: theme.palette.mode === 'dark' ? 'text.secondary' : '#666666',
//                       textAlign: 'center',
//                       fontSize: '16px',
//                       maxWidth: '600px',
//                     }}
//                   >
//                     Meet a suite of specialized AI Agents built to simplify complex operations.
//                   </Typography>
//                 </Stack>

//                 {/* AI Agent Cards */}
//                 <Stack
//                   direction="row"
//                   gap={2}
//                   flexWrap="wrap"
//                   justifyContent="center"
//                   sx={{
//                     mt: 2,
//                   }}
//                 >
//                   {aiAgents.map((agent, index) => (
//                     <Paper
//                       key={agent.name}
//                       elevation={0}
//                       onClick={() => handleAgentCardClick(agent.name)}
//                       sx={{
//                         px: 2,
//                         py: 1.5,
//                         borderRadius: '20px',
//                         border: '1px solid',
//                         borderColor:
//                           theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#e0e0e0',
//                         backgroundColor:
//                           theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#ffffff',
//                         flex: '1 1 200px',
//                         minWidth: '180px',
//                         maxWidth: '200px',
//                         display: 'flex',
//                         flexDirection: 'row',
//                         alignItems: 'center',
//                         gap: 2,
//                         cursor: 'pointer',
//                         transition: 'all 0.2s ease',
//                         '&:hover': {
//                           boxShadow: theme.shadows[4],
//                           transform: 'translateY(-2px)',
//                           borderColor: 'primary.main',
//                           '& .MuiTypography-root': {
//                             color: 'primary.main',
//                           },
//                         },
//                       }}
//                     >
//                       <Box
//                         sx={{
//                           width: '34px',
//                           height: '34px',
//                           borderRadius: '12px',
//                           backgroundColor: agent.iconBgColor,
//                           display: 'flex',
//                           alignItems: 'center',
//                           justifyContent: 'center',
//                           flexShrink: 0,
//                         }}
//                       >
//                         {/* <FontAwesomeIcon
//                           icon={agent.icon}
//                           style={{
//                             fontSize: '20px',
//                             color: agent.iconColor,
//                           }}
//                         /> */}
//                         <Avatar
//                           src={agent.avatar}
//                           alt={agent.name}
//                           sx={{
//                             width: '34px',
//                             height: '34px',
//                           }}
//                         />
//                       </Box>
//                       <Typography
//                         variant="body1"
//                         sx={{
//                           fontWeight: 500,
//                           fontSize: '16px',
//                           color: theme.palette.mode === 'dark' ? 'text.primary' : '#1a1a1a',
//                         }}
//                       >
//                         {agent.name}
//                       </Typography>
//                     </Paper>
//                   ))}
//                 </Stack>
//               </Stack>
//             </>
//           ) : (
//             <>
//               <Stack
//                 direction="column"
//                 justifyContent="space-between"
//                 flexGrow={1}
//                 height="100%"
//                 width="100%"
//               >
//                 <Box
//                   sx={{
//                     width: '100%',
//                     maxWidth: '100%',
//                     px: 2,
//                   }}
//                 >
//                   {/* Heading */}
//                   {/* <Stack
//                     direction="row"
//                     display="flex"
//                     alignItems="center"
//                     gap={2}
//                   // mb={1}
//                   >
//                     <Typography
//                       ref={(el) => {
//                         questionHeadingRefs.current['first'] = el as HTMLDivElement | null;
//                       }}
//                       variant="h5"
//                       sx={{
//                         fontWeight: 600,
//                         color: theme.palette.text.primary,
//                         borderLeft:
//                           activeQuestionId === 'first'
//                             ? `3px solid ${theme.palette.primary.main}`
//                             : '3px solid transparent',
//                         pl: activeQuestionId === 'first' ? 2 : 0,
//                         transition: 'all 0.2s ease',
//                       }}
//                     >
//                       {getActiveQuestionText()}
//                     </Typography>
//                     <Box
//                       sx={{
//                         display: 'flex',
//                         borderRadius: '8px',
//                         border: `1px solid ${theme.palette.mode === 'dark'
//                             ? 'rgba(255, 255, 255, 0.1)'
//                             : 'rgba(0, 0, 0, 0.1)'
//                           }`,
//                         backgroundColor:
//                           theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
//                         overflow: 'hidden',
//                       }}
//                     >
//                       <IconButton
//                         onClick={() => {
//                           // Copy functionality
//                           const textToCopy = getActiveQuestionText();
//                           navigator.clipboard.writeText(textToCopy);
//                         }}
//                         size="small"
//                         sx={{
//                           borderRadius: 0,
//                           borderRight: `1px solid ${theme.palette.mode === 'dark'
//                               ? 'rgba(255, 255, 255, 0.1)'
//                               : 'rgba(0, 0, 0, 0.1)'
//                             }`,
//                           backgroundColor: 'transparent',
//                           color: theme.palette.text.secondary,
//                           '&:hover': {
//                             backgroundColor:
//                               theme.palette.mode === 'dark' ? 'neutral.700' : 'grey.200',
//                           },
//                           px: 1.5,
//                           py: 1,
//                         }}
//                       >
//                         <FontAwesomeIcon
//                           icon={faCopy}
//                           style={{ fontSize: '14px' }}
//                         />
//                       </IconButton>
//                       <IconButton
//                         onClick={() => {
//                           // Edit functionality
//                           // TODO: Implement edit functionality
//                           console.log('Edit clicked');
//                         }}
//                         size="small"
//                         sx={{
//                           borderRadius: 0,
//                           backgroundColor: 'transparent',
//                           color: theme.palette.text.secondary,
//                           '&:hover': {
//                             backgroundColor:
//                               theme.palette.mode === 'dark' ? 'neutral.700' : 'grey.200',
//                           },
//                           px: 1.5,
//                           py: 1,
//                         }}
//                       >
//                         <FontAwesomeIcon
//                           icon={faPencil}
//                           style={{ fontSize: '14px' }}
//                         />
//                       </IconButton>
//                     </Box>
//                   </Stack> */}

//                   {/* Tabs */}
//                   {/* <Tabs
//                     value={(() => {
//                       // Show the active question's tab state
//                       if (activeQuestionId === 'first') {
//                         return activeTab;
//                       }
//                       const activeItem = conversationHistory.find(
//                         (item) => item.id === activeQuestionId
//                       );
//                       return activeItem?.activeTab || activeTab;
//                     })()}
//                     onChange={(_, newValue) => {
//                       const newTab = newValue as 'response' | 'sources' | 'steps';
//                       // Only update the active question's tab
//                       if (activeQuestionId === 'first') {
//                         setActiveTab(newTab);
//                       } else if (activeQuestionId) {
//                         setConversationHistory((prev) =>
//                           prev.map((item) =>
//                             item.id === activeQuestionId ? { ...item, activeTab: newTab } : item
//                           )
//                         );
//                       }
//                     }}
//                     sx={{
//                       mb: 2,
//                       borderBottom: '1px solid #e6e6e6',
//                       '& .MuiTabs-indicator': {
//                         backgroundColor: theme.palette.primary.main,
//                         height: 2,
//                       },
//                     }}
//                   >
//                     <Tab
//                       label="Response"
//                       value="response"
//                       sx={{
//                         textTransform: 'none',
//                         fontWeight: (() => {
//                           const currentTab =
//                             activeQuestionId === 'first'
//                               ? activeTab
//                               : conversationHistory.find((item) => item.id === activeQuestionId)
//                                 ?.activeTab || activeTab;
//                           return currentTab === 'response' ? 600 : 400;
//                         })(),
//                         color: (() => {
//                           const currentTab =
//                             activeQuestionId === 'first'
//                               ? activeTab
//                               : conversationHistory.find((item) => item.id === activeQuestionId)
//                                 ?.activeTab || activeTab;
//                           return currentTab === 'response'
//                             ? theme.palette.text.primary
//                             : theme.palette.text.secondary;
//                         })(),
//                         minWidth: 'auto',
//                       }}
//                     />
//                     <Tab
//                       label={
//                         <Stack
//                           direction="row"
//                           alignItems="center"
//                           spacing={1}
//                         >
//                           <Typography component="span">Sources</Typography>
//                           <Chip
//                             label="10"
//                             size="small"
//                             sx={{
//                               height: '20px',
//                               fontSize: '11px',
//                               fontWeight: 500,
//                               backgroundColor: theme.palette.info.main,
//                               color: theme.palette.common.white,
//                             }}
//                           />
//                         </Stack>
//                       }
//                       value="sources"
//                       sx={{
//                         mx: 3,
//                         px: 1,
//                         textTransform: 'none',
//                         fontWeight: (() => {
//                           const currentTab =
//                             activeQuestionId === 'first'
//                               ? activeTab
//                               : conversationHistory.find((item) => item.id === activeQuestionId)
//                                 ?.activeTab || activeTab;
//                           return currentTab === 'sources' ? 600 : 400;
//                         })(),
//                         color: (() => {
//                           const currentTab =
//                             activeQuestionId === 'first'
//                               ? activeTab
//                               : conversationHistory.find((item) => item.id === activeQuestionId)
//                                 ?.activeTab || activeTab;
//                           return currentTab === 'sources'
//                             ? theme.palette.text.primary
//                             : theme.palette.text.secondary;
//                         })(),
//                         minWidth: 'auto',
//                       }}
//                     />
//                     <Tab
//                       label="Assistant steps"
//                       value="steps"
//                       sx={{
//                         textTransform: 'none',
//                         fontWeight: (() => {
//                           const currentTab =
//                             activeQuestionId === 'first'
//                               ? activeTab
//                               : conversationHistory.find((item) => item.id === activeQuestionId)
//                                 ?.activeTab || activeTab;
//                           return currentTab === 'steps' ? 600 : 400;
//                         })(),
//                         color: (() => {
//                           const currentTab =
//                             activeQuestionId === 'first'
//                               ? activeTab
//                               : conversationHistory.find((item) => item.id === activeQuestionId)
//                                 ?.activeTab || activeTab;
//                           return currentTab === 'steps'
//                             ? theme.palette.text.primary
//                             : theme.palette.text.secondary;
//                         })(),
//                         minWidth: 'auto',
//                       }}
//                     />
//                   </Tabs> */}

//                   {/* <Scrollbar
//                     sx={{
//                       maxHeight: `calc(100vh - (74px + ${bottomInputBoxHeight}px))`,
//                       overflowY: 'auto',
//                       overflowX: 'hidden',
//                     }}
//                   > */}
//                   {/* Tab Content */}
//                   <Box
//                     px={4}
//                     mt={1}
//                   >
//                     {/* Show history above new question when not hidden */}
//                     {!hideHistory &&
//                       conversationHistory.map((item) => (
//                         <Box
//                           key={item.id}
//                           ref={(el) => {
//                             conversationRefs.current[item.id] = el as HTMLDivElement | null;
//                           }}
//                           sx={{ mb: 4 }}
//                         >
//                           {/* <Divider sx={{ mb: 4, borderColor: 'neutral.300' }} /> */}

//                           {/* Heading */}
//                           <Box
//                             sx={{
//                               mb: 0,
//                               '&:hover .action-buttons': {
//                                 opacity: 1,
//                               },
//                             }}
//                           >
//                             <Stack
//                               direction="row"
//                               display="flex"
//                               alignItems="center"
//                               gap={2}
//                             >
//                               <Box sx={{ width: '93%' }}>
//                                 <Typography
//                                   ref={(el) => {
//                                     historyQuestionTextRefs.current[item.id] =
//                                       el as HTMLDivElement | null;
//                                   }}
//                                   variant="h5"
//                                   sx={{
//                                     fontWeight: 600,
//                                     color: theme.palette.text.primary,
//                                     display: '-webkit-box',
//                                     WebkitLineClamp: item.questionExpanded ? 'unset' : 3,
//                                     WebkitBoxOrient: 'vertical',
//                                     overflow: 'hidden',
//                                     textOverflow: 'ellipsis',
//                                   }}
//                                 >
//                                   {item.query}
//                                 </Typography>
//                                 {(item.showQuestionMore ||
//                                   (item.query && item.query.length > 150)) && (
//                                   <Typography
//                                     onClick={() => {
//                                       setConversationHistory((prev) =>
//                                         prev.map((prevItem) =>
//                                           prevItem.id === item.id
//                                             ? {
//                                                 ...prevItem,
//                                                 questionExpanded: !(
//                                                   prevItem.questionExpanded ?? false
//                                                 ),
//                                               }
//                                             : prevItem
//                                         )
//                                       );
//                                     }}
//                                     sx={{
//                                       mt: 0.5,
//                                       cursor: 'pointer',
//                                       color: theme.palette.primary.main,
//                                       fontSize: '0.875rem',
//                                       fontWeight: 500,
//                                       '&:hover': {
//                                         textDecoration: 'underline',
//                                       },
//                                     }}
//                                   >
//                                     {item.questionExpanded ? 'Show less' : 'Show more'}
//                                   </Typography>
//                                 )}
//                               </Box>
//                               <Box
//                                 className="action-buttons"
//                                 sx={{
//                                   display: 'flex',
//                                   borderRadius: '8px',
//                                   border: `1px solid ${
//                                     theme.palette.mode === 'dark'
//                                       ? 'rgba(255, 255, 255, 0.1)'
//                                       : 'rgba(0, 0, 0, 0.1)'
//                                   }`,
//                                   backgroundColor:
//                                     theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
//                                   overflow: 'hidden',
//                                   opacity: 0,
//                                   transition: 'opacity 0.2s ease',
//                                 }}
//                               >
//                                 <Tooltip
//                                   title="Edit"
//                                   arrow
//                                 >
//                                   <IconButton
//                                     onClick={() => {
//                                       setEditingQuestionId(item.id);
//                                       setBottomInput(item.query);
//                                       // Focus the bottom input after state update
//                                       setTimeout(() => {
//                                         if (bottomInputRef.current) {
//                                           bottomInputRef.current.focus();
//                                         }
//                                       }, 100);
//                                     }}
//                                     size="small"
//                                     sx={{
//                                       borderRadius: 0,
//                                       backgroundColor: 'transparent',
//                                       color: theme.palette.text.secondary,
//                                       '&:hover': {
//                                         backgroundColor:
//                                           theme.palette.mode === 'dark'
//                                             ? 'neutral.700'
//                                             : 'grey.200',
//                                       },
//                                       px: 1.5,
//                                       py: 1,
//                                     }}
//                                   >
//                                     <FontAwesomeIcon
//                                       icon={faPencil}
//                                       style={{ fontSize: '14px' }}
//                                     />
//                                   </IconButton>
//                                 </Tooltip>
//                                 <Tooltip
//                                   title="Copy"
//                                   arrow
//                                 >
//                                   <IconButton
//                                     onClick={() => {
//                                       navigator.clipboard.writeText(item.query);
//                                     }}
//                                     size="small"
//                                     sx={{
//                                       borderRadius: 0,
//                                       borderRight: `1px solid ${
//                                         theme.palette.mode === 'dark'
//                                           ? 'rgba(255, 255, 255, 0.1)'
//                                           : 'rgba(0, 0, 0, 0.1)'
//                                       }`,
//                                       backgroundColor: 'transparent',
//                                       color: theme.palette.text.secondary,
//                                       '&:hover': {
//                                         backgroundColor:
//                                           theme.palette.mode === 'dark'
//                                             ? 'neutral.700'
//                                             : 'grey.200',
//                                       },
//                                       px: 1.5,
//                                       py: 1,
//                                     }}
//                                   >
//                                     <FontAwesomeIcon
//                                       icon={faCopy}
//                                       style={{ fontSize: '14px' }}
//                                     />
//                                   </IconButton>
//                                 </Tooltip>
//                               </Box>
//                             </Stack>
//                           </Box>

//                           {/* Tabs - Commented out to render all questions the same way */}
//                           {/* <Tabs
//                               value={item.activeTab}
//                               onChange={(_, newValue) => {
//                                 setConversationHistory((prev) =>
//                                   prev.map((prevItem) =>
//                                     prevItem.id === item.id
//                                       ? {
//                                           ...prevItem,
//                                           activeTab: newValue as 'response' | 'sources' | 'steps',
//                                         }
//                                       : prevItem
//                                   )
//                                 );
//                               }}
//                               sx={{
//                                 mb: 2,
//                                 borderBottom: '1px solid #e6e6e6',
//                                 '& .MuiTabs-indicator': {
//                                   backgroundColor: theme.palette.primary.main,
//                                   height: 2,
//                                 },
//                               }}
//                             >
//                               <Tab
//                                 label="Response"
//                                 value="response"
//                                 sx={{
//                                   textTransform: 'none',
//                                   fontWeight: item.activeTab === 'response' ? 600 : 400,
//                                   color:
//                                     item.activeTab === 'response'
//                                       ? theme.palette.text.primary
//                                       : theme.palette.text.secondary,
//                                   minWidth: 'auto',
//                                 }}
//                               />
//                               <Tab
//                                 label={
//                                   <Stack
//                                     direction="row"
//                                     alignItems="center"
//                                     spacing={1}
//                                   >
//                                     <Typography component="span">Sources</Typography>
//                                     <Chip
//                                       label="10"
//                                       size="small"
//                                       sx={{
//                                         height: '20px',
//                                         fontSize: '11px',
//                                         fontWeight: 500,
//                                         backgroundColor: theme.palette.info.main,
//                                         color: theme.palette.common.white,
//                                       }}
//                                     />
//                                   </Stack>
//                                 }
//                                 value="sources"
//                                 sx={{
//                                   mx: 3,
//                                   px: 1,
//                                   textTransform: 'none',
//                                   fontWeight: item.activeTab === 'sources' ? 600 : 400,
//                                   color:
//                                     item.activeTab === 'sources'
//                                       ? theme.palette.text.primary
//                                       : theme.palette.text.secondary,
//                                   minWidth: 'auto',
//                                 }}
//                               />
//                               <Tab
//                                 label="Assistant steps"
//                                 value="steps"
//                                 sx={{
//                                   textTransform: 'none',
//                                   fontWeight: item.activeTab === 'steps' ? 600 : 400,
//                                   color:
//                                     item.activeTab === 'steps'
//                                       ? theme.palette.text.primary
//                                       : theme.palette.text.secondary,
//                                   minWidth: 'auto',
//                                 }}
//                               />
//                             </Tabs> */}

//                           {/* Render response directly like first question */}
//                           <Divider sx={{ pb: 1, mb: 1, borderColor: theme.palette.grey[300] }} />
//                           {/* Show Assistant Steps button for history items */}
//                           <Box
//                             onClick={() => {
//                               // Toggle assistant steps for this history item
//                               setConversationHistory((prev) =>
//                                 prev.map((prevItem) =>
//                                   prevItem.id === item.id
//                                     ? {
//                                         ...prevItem,
//                                         assistantStepsExpanded: !(
//                                           prevItem.assistantStepsExpanded ?? false
//                                         ),
//                                       }
//                                     : prevItem
//                                 )
//                               );
//                             }}
//                             sx={{
//                               display: 'flex',
//                               alignItems: 'center',
//                               cursor: 'pointer',
//                               my: 1,
//                               '&:hover': {
//                                 textDecoration: 'underline',
//                                 opacity: 0.8,
//                               },
//                             }}
//                           >
//                             <Typography
//                               variant="body1"
//                               sx={{
//                                 fontSize: '16px',
//                                 fontWeight: 500,
//                                 color: theme.palette.text.secondary,
//                                 mr: 1,
//                               }}
//                             >
//                               Assistant steps
//                             </Typography>
//                             <FontAwesomeIcon
//                               icon={faChevronDown}
//                               style={{
//                                 fontSize: '16px',
//                                 transform:
//                                   item.assistantStepsExpanded ?? false
//                                     ? 'rotate(180deg)'
//                                     : 'rotate(0deg)',
//                                 transition: 'transform 0.2s ease',
//                               }}
//                             />
//                           </Box>
//                           <Divider sx={{ mb: 2, borderColor: theme.palette.grey[300] }} />
//                           {(item.assistantStepsExpanded ?? false) && (
//                             <Box sx={{ mb: 2 }}>
//                               <Assistant skipAnimation={true} />
//                             </Box>
//                           )}
//                           {toggleOption !== 'Safety' && toggleOption !== 'Assets' && (
//                             <Response
//                               fullResponse={item.response}
//                               shouldStart={item.shouldStart}
//                               title={item.query}
//                               onRelatedClick={(query) => {
//                                 // Move current question to history if it exists
//                                 if (submittedQuery && fullResponse) {
//                                   const newId = `conv-${Date.now()}-${Math.random()}`;
//                                   setConversationHistory((prev) => [
//                                     {
//                                       id: newId,
//                                       query: submittedQuery,
//                                       response: fullResponse,
//                                       activeTab: activeTab,
//                                       shouldStart: false,
//                                       questionExpanded: false,
//                                       showQuestionMore: false,
//                                     },
//                                     ...prev,
//                                   ]);
//                                 }
//                                 // Hide history and reset streaming state
//                                 setHideHistory(true);
//                                 setShouldStartStreaming(false);
//                                 setFullResponse('');
//                                 setAssistantStepsDone(false);
//                                 setAssistantStepsExpanded(true);
//                                 setAssistantStepsDelayComplete(false);
//                                 setLoadingProgress(0);
//                                 setQuestionExpanded(false);
//                                 // Reset state first, then set new question
//                                 setTimeout(() => {
//                                   setSubmittedQuery(query);
//                                   setFullResponse(fullDemoResponse);
//                                   // Don't start streaming yet - wait for assistant steps to complete
//                                   setActiveTab('response');
//                                   // Scroll to top
//                                   setTimeout(() => {
//                                     const scrollElement = getScrollableElement();
//                                     if (scrollElement) {
//                                       scrollElement.scrollTo({
//                                         top: 0,
//                                         behavior: 'smooth',
//                                       });
//                                     }
//                                   }, 50);
//                                 }, 50);
//                               }}
//                               onStreamingComplete={() => {
//                                 // Show history when streaming completes
//                                 setHideHistory(false);
//                               }}
//                             />
//                           )}
//                           {toggleOption === 'Safety' && <SafetyResponse />}

//                           {toggleOption === 'Assets' && <AssetsResponse />}
//                           {/* Tab Content - Commented out */}
//                           {/* {item.activeTab === 'response' && (
//                               <Response
//                                 fullResponse={item.response}
//                                 shouldStart={item.shouldStart}
//                                 title={item.query}
//                                 onRelatedClick={(query) => {
//                                   // Move current question to history if it exists
//                                   if (submittedQuery && fullResponse) {
//                                     const newId = `conv-${Date.now()}-${Math.random()}`;
//                                     setConversationHistory((prev) => [
//                                       {
//                                         id: newId,
//                                         query: submittedQuery,
//                                         response: fullResponse,
//                                         activeTab: activeTab,
//                                         shouldStart: false,
//                                         questionExpanded: false,
//                                         showQuestionMore: false,
//                                       },
//                                       ...prev,
//                                     ]);
//                                   }
//                                   // Hide history and reset streaming state
//                                   setHideHistory(true);
//                                   setShouldStartStreaming(false);
//                                   setFullResponse('');
//                                   // Reset state first, then set new question
//                                   setTimeout(() => {
//                                     setSubmittedQuery(query);
//                                     setFullResponse(fullDemoResponse);
//                                     setShouldStartStreaming(true);
//                                     setActiveTab('response');
//                                     // Scroll to top
//                                     setTimeout(() => {
//                                       const scrollElement = getScrollableElement();
//                                       if (scrollElement) {
//                                         scrollElement.scrollTo({
//                                           top: 0,
//                                           behavior: 'smooth',
//                                         });
//                                       }
//                                     }, 50);
//                                   }, 50);
//                                 }}
//                               />
//                             )}
//                             {item.activeTab === 'sources' && <Source />}
//                             {item.activeTab === 'steps' && <Assistant />} */}
//                         </Box>
//                       ))}

//                     {/* First response - has its own heading and tabs */}
//                     {submittedQuery && (
//                       <Box
//                         ref={(el) => {
//                           firstResponseRef.current = el as HTMLDivElement | null;
//                         }}
//                       >
//                         {/* Heading */}
//                         <Box
//                           sx={{
//                             mb: 0,
//                             position: 'relative',
//                             '&:hover .action-buttons': {
//                               opacity: 1,
//                             },
//                           }}
//                         >
//                           <Stack
//                             direction="row"
//                             display="flex"
//                             alignItems="center"
//                             gap={2}
//                           >
//                             <Box sx={{ width: '93%' }}>
//                               <Typography
//                                 ref={questionTextRef}
//                                 variant="h5"
//                                 sx={{
//                                   fontWeight: 600,
//                                   color: theme.palette.text.primary,
//                                   display: '-webkit-box',
//                                   WebkitLineClamp: questionExpanded ? 'unset' : 3,
//                                   WebkitBoxOrient: 'vertical',
//                                   overflow: 'hidden',
//                                   textOverflow: 'ellipsis',
//                                 }}
//                               >
//                                 {submittedQuery}
//                               </Typography>
//                               {(showQuestionMore ||
//                                 (submittedQuery && submittedQuery.length > 150)) && (
//                                 <Typography
//                                   onClick={() => setQuestionExpanded(!questionExpanded)}
//                                   sx={{
//                                     mt: 0.5,
//                                     cursor: 'pointer',
//                                     color: theme.palette.primary.main,
//                                     fontSize: '0.875rem',
//                                     fontWeight: 500,
//                                     '&:hover': {
//                                       textDecoration: 'underline',
//                                     },
//                                   }}
//                                 >
//                                   {questionExpanded ? 'Show less' : 'Show more'}
//                                 </Typography>
//                               )}
//                             </Box>
//                             <Box
//                               className="action-buttons"
//                               sx={{
//                                 ...(questionHasMultipleLines && {
//                                   position: 'absolute',
//                                   right: 0,
//                                   top: 0,
//                                 }),
//                                 display: 'flex',
//                                 borderRadius: '8px',
//                                 border: `1px solid ${
//                                   theme.palette.mode === 'dark'
//                                     ? 'rgba(255, 255, 255, 0.1)'
//                                     : 'rgba(0, 0, 0, 0.1)'
//                                 }`,
//                                 backgroundColor:
//                                   theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
//                                 overflow: 'hidden',
//                                 opacity: 0,
//                                 transition: 'opacity 0.2s ease',
//                               }}
//                             >
//                               <Tooltip
//                                 title="Edit"
//                                 arrow
//                               >
//                                 <IconButton
//                                   onClick={() => {
//                                     setEditingQuestionId('first');
//                                     setBottomInput(submittedQuery);
//                                     // Focus the bottom input after state update
//                                     setTimeout(() => {
//                                       if (bottomInputRef.current) {
//                                         bottomInputRef.current.focus();
//                                       }
//                                     }, 100);
//                                   }}
//                                   size="small"
//                                   sx={{
//                                     borderRadius: 0,
//                                     backgroundColor: 'transparent',
//                                     color: theme.palette.text.secondary,
//                                     '&:hover': {
//                                       backgroundColor:
//                                         theme.palette.mode === 'dark' ? 'neutral.700' : 'grey.200',
//                                     },
//                                     px: 1.5,
//                                     py: 1,
//                                   }}
//                                 >
//                                   <FontAwesomeIcon
//                                     icon={faPencil}
//                                     style={{ fontSize: '14px' }}
//                                   />
//                                 </IconButton>
//                               </Tooltip>
//                               <Tooltip
//                                 title="Copy"
//                                 arrow
//                               >
//                                 <IconButton
//                                   onClick={() => {
//                                     navigator.clipboard.writeText(submittedQuery);
//                                   }}
//                                   size="small"
//                                   sx={{
//                                     borderRadius: 0,
//                                     borderRight: `1px solid ${
//                                       theme.palette.mode === 'dark'
//                                         ? 'rgba(255, 255, 255, 0.1)'
//                                         : 'rgba(0, 0, 0, 0.1)'
//                                     }`,
//                                     backgroundColor: 'transparent',
//                                     color: theme.palette.text.secondary,
//                                     '&:hover': {
//                                       backgroundColor:
//                                         theme.palette.mode === 'dark' ? 'neutral.700' : 'grey.200',
//                                     },
//                                     px: 1.5,
//                                     py: 1,
//                                   }}
//                                 >
//                                   <FontAwesomeIcon
//                                     icon={faCopy}
//                                     style={{ fontSize: '14px' }}
//                                   />
//                                 </IconButton>
//                               </Tooltip>
//                             </Box>
//                           </Stack>
//                         </Box>

//                         {/* Show divider and assistant steps for all questions */}
//                         <>
//                           <Divider sx={{ pb: 1, mb: 1, borderColor: theme.palette.grey[300] }} />
//                           {!assistantStepsDelayComplete ? (
//                             // Show loading bar during 10-second delay
//                             <Box sx={{ mb: 2, position: 'relative', mt: -1 }}>
//                               <Box
//                                 sx={{
//                                   height: '2px',
//                                   width: '100%',
//                                   backgroundColor:
//                                     theme.palette.mode === 'dark'
//                                       ? 'rgba(255, 255, 255, 0.1)'
//                                       : 'rgba(0, 0, 0, 0.1)',
//                                   borderRadius: '2px',
//                                   overflow: 'hidden',
//                                 }}
//                               >
//                                 <Box
//                                   sx={{
//                                     height: '100%',
//                                     width: `${loadingProgress}%`,
//                                     backgroundColor: theme.palette.primary.main,
//                                     transition: 'width 0.05s linear',
//                                     minWidth: loadingProgress > 0 ? '2px' : '0px',
//                                   }}
//                                 />
//                               </Box>
//                             </Box>
//                           ) : (
//                             <>
//                               {!assistantStepsDone ? (
//                                 // Show assistant steps directly while typing (no button)
//                                 <Box sx={{ mb: 2 }}>
//                                   <Assistant
//                                     onTypingComplete={() => {
//                                       setAssistantStepsDone(true);
//                                       setAssistantStepsExpanded(false); // Collapse by default when response starts
//                                       // Start streaming response after assistant steps are done
//                                       setShouldStartStreaming(true);
//                                     }}
//                                   />
//                                 </Box>
//                               ) : (
//                                 // After assistant steps are done, show button before response
//                                 <>
//                                   <Box
//                                     onClick={() =>
//                                       setAssistantStepsExpanded(!assistantStepsExpanded)
//                                     }
//                                     sx={{
//                                       display: 'flex',
//                                       alignItems: 'center',
//                                       cursor: 'pointer',
//                                       my: 1,
//                                       '&:hover': {
//                                         textDecoration: 'underline',
//                                         opacity: 0.8,
//                                       },
//                                     }}
//                                   >
//                                     <Typography
//                                       variant="body1"
//                                       sx={{
//                                         fontSize: '16px',
//                                         fontWeight: 500,
//                                         color: theme.palette.text.secondary,
//                                         mr: 1,
//                                       }}
//                                     >
//                                       Assistant steps
//                                     </Typography>
//                                     <FontAwesomeIcon
//                                       icon={faChevronDown}
//                                       style={{
//                                         fontSize: '16px',
//                                         transform: assistantStepsExpanded
//                                           ? 'rotate(180deg)'
//                                           : 'rotate(0deg)',
//                                         transition: 'transform 0.2s ease',
//                                       }}
//                                     />
//                                   </Box>
//                                   <Divider sx={{ mb: 2, borderColor: theme.palette.grey[300] }} />
//                                   {assistantStepsExpanded && (
//                                     <Box sx={{ mb: 2 }}>
//                                       <Assistant skipAnimation={true} />
//                                     </Box>
//                                   )}
//                                   {toggleOption !== 'Safety' && toggleOption !== 'Assets' && (
//                                     <Response
//                                       fullResponse={fullResponse}
//                                       shouldStart={shouldStartStreaming}
//                                       title={submittedQuery}
//                                       onRelatedClick={(query) => {
//                                         // Move current question to history if it exists
//                                         if (submittedQuery && fullResponse) {
//                                           const newId = `conv-${Date.now()}-${Math.random()}`;
//                                           setConversationHistory((prev) => [
//                                             {
//                                               id: newId,
//                                               query: submittedQuery,
//                                               response: fullResponse,
//                                               activeTab: activeTab,
//                                               shouldStart: false,
//                                               questionExpanded: false,
//                                               showQuestionMore: false,
//                                             },
//                                             ...prev,
//                                           ]);
//                                         }
//                                         // Hide history and reset streaming state
//                                         setHideHistory(true);
//                                         setShouldStartStreaming(false);
//                                         setFullResponse('');
//                                         setAssistantStepsDone(false);
//                                         setAssistantStepsExpanded(true);
//                                         setAssistantStepsDelayComplete(false);
//                                         setLoadingProgress(0);
//                                         setQuestionExpanded(false);
//                                         // Reset state first, then set new question
//                                         setTimeout(() => {
//                                           setSelectedAugmentOption(toggleOption);
//                                           setSubmittedQuery(query);
//                                           setFullResponse(fullDemoResponse);
//                                           // Don't start streaming yet - wait for assistant steps to complete
//                                           setActiveTab('response');
//                                           // Scroll to top
//                                           setTimeout(() => {
//                                             const scrollElement = getScrollableElement();
//                                             if (scrollElement) {
//                                               scrollElement.scrollTo({
//                                                 top: 0,
//                                                 behavior: 'smooth',
//                                               });
//                                             }
//                                           }, 50);
//                                         }, 50);
//                                       }}
//                                       onStreamingComplete={() => {
//                                         // Show history when streaming completes
//                                         setHideHistory(false);
//                                       }}
//                                     />
//                                   )}
//                                   {toggleOption === 'Safety' && <SafetyResponse />}
//                                   {toggleOption === 'Assets' && <AssetsResponse />}
//                                 </>
//                               )}
//                             </>
//                           )}
//                         </>
//                       </Box>
//                     )}
//                   </Box>
//                   {/* </Scrollbar> */}
//                 </Box>

//                 {/* Bottom input - sticky */}
//                 <Box
//                   ref={bottomInputBoxRef}
//                   sx={{
//                     px: 5,
//                     position: 'sticky',
//                     bottom: 0,
//                     width: '100%',
//                     display: 'flex',
//                     justifyContent: 'center',
//                     pb: 0,
//                     zIndex: 10,
//                   }}
//                 >
//                   <Box
//                     sx={{
//                       width: '100%',
//                       position: 'relative',
//                       bottom: 0,
//                       backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : '#f5f5f5',
//                     }}
//                   >
//                     {toggleOption === 'Safety' || toggleOption === 'Assets' ? (
//                       <Box
//                         sx={{
//                           fontSize: '16px',
//                           backgroundColor:
//                             theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
//                           borderRadius: '16px',
//                           border: `1px solid ${
//                             theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0'
//                           }`,
//                           '& .MuiBox-root': {
//                             py: 2,
//                           },
//                         }}
//                       >
//                         <FileDropzone
//                           onUpload={() => {}}
//                           onRemove={() => {}}
//                           maxFiles={10}
//                           width="100%"
//                           uploaderText="Drag Image or Upload Image(s)"
//                         />
//                       </Box>
//                     ) : (
//                       <>
//                         <OutlinedInput
//                           inputRef={bottomInputRef}
//                           placeholder="Ask anything"
//                           value={bottomInput}
//                           multiline
//                           minRows={1}
//                           maxRows={10}
//                           onChange={(e) => {
//                             const value = e.target.value;
//                             setBottomInput(value);
//                             // Check if text exceeds one line
//                             const textarea = e.target as HTMLTextAreaElement;
//                             if (textarea) {
//                               // Use a small delay to ensure scrollHeight is updated
//                               setTimeout(() => {
//                                 const isMultiLine =
//                                   textarea.scrollHeight > textarea.clientHeight ||
//                                   value.includes('\n');
//                                 setIsBottomInputMultiLine(isMultiLine);
//                               }, 0);
//                             } else {
//                               setIsBottomInputMultiLine(false);
//                             }
//                           }}
//                           onKeyDown={(e) => {
//                             if (e.key === 'Enter' && !e.shiftKey) {
//                               e.preventDefault();
//                               const q = bottomInput.trim();
//                               if (!q) return;

//                               // Check if we're editing an existing question
//                               if (editingQuestionId) {
//                                 if (editingQuestionId === 'first') {
//                                   // Update first question
//                                   setShouldStartStreaming(false);
//                                   setFullResponse('');
//                                   setTimeout(() => {
//                                     setSelectedAugmentOption(toggleOption);
//                                     setSubmittedQuery(q);
//                                     setFullResponse(fullDemoResponse);
//                                     setShouldStartStreaming(true);
//                                     setEditingQuestionId(null);
//                                     setBottomInput('');
//                                   }, 50);
//                                 } else {
//                                   // Update conversation history item
//                                   setConversationHistory((prev) =>
//                                     prev.map((prevItem) =>
//                                       prevItem.id === editingQuestionId
//                                         ? {
//                                             ...prevItem,
//                                             query: q,
//                                             response: fullDemoResponse,
//                                             shouldStart: true,
//                                           }
//                                         : prevItem
//                                     )
//                                   );
//                                   setEditingQuestionId(null);
//                                   setBottomInput('');
//                                   setIsBottomInputMultiLine(false);
//                                 }
//                                 return;
//                               }

//                               // New question - move current question to history if it exists
//                               if (submittedQuery && fullResponse) {
//                                 const newId = `conv-${Date.now()}-${Math.random()}`;
//                                 setConversationHistory((prev) => [
//                                   {
//                                     id: newId,
//                                     query: submittedQuery,
//                                     response: fullResponse,
//                                     activeTab: activeTab,
//                                     shouldStart: false,
//                                     assistantStepsExpanded: false,
//                                     questionExpanded: false,
//                                     showQuestionMore: false,
//                                   },
//                                   ...prev,
//                                 ]);
//                               }

//                               // Hide history and reset streaming state
//                               setHideHistory(true);
//                               setShouldStartStreaming(false);
//                               setFullResponse('');
//                               setBottomInput('');
//                               setIsBottomInputMultiLine(false);
//                               setAssistantStepsDone(false);
//                               setAssistantStepsExpanded(true); // Show expanded by default for first question
//                               setAssistantStepsDelayComplete(false);
//                               setLoadingProgress(0);
//                               setQuestionExpanded(false);
//                               // Reset state first, then set new question
//                               setTimeout(() => {
//                                 setSelectedAugmentOption(toggleOption);
//                                 setSubmittedQuery(q);
//                                 setFullResponse(fullDemoResponse);
//                                 // Don't start streaming yet - wait for assistant steps to complete
//                                 // setShouldStartStreaming(true);
//                                 setActiveTab('response');

//                                 // Scroll to top
//                                 setTimeout(() => {
//                                   const scrollElement = getScrollableElement();
//                                   if (scrollElement) {
//                                     scrollElement.scrollTo({
//                                       top: 0,
//                                       behavior: 'smooth',
//                                     });
//                                   }
//                                 }, 50);
//                               }, 50);
//                             }
//                           }}
//                           fullWidth
//                           sx={{
//                             fontSize: '16px',
//                             pl: 2,
//                             pb: isBottomInputMultiLine ? 7 : 2,
//                             backgroundColor:
//                               theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
//                             borderRadius: '16px',
//                             border: `1px solid ${
//                               theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0'
//                             }`,
//                             '& .MuiOutlinedInput-notchedOutline': {
//                               border: 'none',
//                             },
//                             '&:hover': {
//                               backgroundColor: 'common.white',
//                             },
//                             '&.Mui-focused': {
//                               backgroundColor: 'common.white',
//                             },
//                           }}
//                         />
//                         <IconButton
//                           size="small"
//                           onClick={() => {
//                             const q = bottomInput.trim();
//                             if (!q) return;

//                             // Check if we're editing an existing question
//                             if (editingQuestionId) {
//                               if (editingQuestionId === 'first') {
//                                 // Update first question
//                                 setShouldStartStreaming(false);
//                                 setFullResponse('');
//                                 setTimeout(() => {
//                                   setSelectedAugmentOption(toggleOption);
//                                   setSubmittedQuery(q);
//                                   setFullResponse(fullDemoResponse);
//                                   setShouldStartStreaming(true);
//                                   setEditingQuestionId(null);
//                                   setBottomInput('');
//                                   setIsBottomInputMultiLine(false);
//                                 }, 50);
//                               } else {
//                                 // Update conversation history item
//                                 setConversationHistory((prev) =>
//                                   prev.map((prevItem) =>
//                                     prevItem.id === editingQuestionId
//                                       ? {
//                                           ...prevItem,
//                                           query: q,
//                                           response: fullDemoResponse,
//                                           shouldStart: true,
//                                         }
//                                       : prevItem
//                                   )
//                                 );
//                                 setEditingQuestionId(null);
//                                 setBottomInput('');
//                                 setIsBottomInputMultiLine(false);
//                               }
//                               return;
//                             }

//                             // New question - move current question to history if it exists
//                             if (submittedQuery && fullResponse) {
//                               const newId = `conv-${Date.now()}-${Math.random()}`;
//                               setConversationHistory((prev) => [
//                                 {
//                                   id: newId,
//                                   query: submittedQuery,
//                                   response: fullResponse,
//                                   activeTab: activeTab,
//                                   shouldStart: false,
//                                   assistantStepsExpanded: false,
//                                 },
//                                 ...prev,
//                               ]);
//                             }

//                             // Hide history and reset streaming state
//                             setHideHistory(true);
//                             setShouldStartStreaming(false);
//                             setFullResponse('');
//                             setBottomInput('');
//                             setIsBottomInputMultiLine(false);
//                             setAssistantStepsDone(false);
//                             setAssistantStepsExpanded(true); // Show expanded by default for first question
//                             setAssistantStepsDelayComplete(false);
//                             setLoadingProgress(0);
//                             setQuestionExpanded(false);
//                             // Reset state first, then set new question
//                             setTimeout(() => {
//                               setSelectedAugmentOption(toggleOption);
//                               setSubmittedQuery(q);
//                               setFullResponse(fullDemoResponse);
//                               // Don't start streaming yet - wait for assistant steps to complete
//                               // setShouldStartStreaming(true);
//                               setActiveTab('response');

//                               // Scroll to top
//                               setTimeout(() => {
//                                 const scrollElement = getScrollableElement();
//                                 if (scrollElement) {
//                                   scrollElement.scrollTo({
//                                     top: 0,
//                                     behavior: 'smooth',
//                                   });
//                                 }
//                               }, 50);
//                             }, 50);
//                           }}
//                           sx={{
//                             position: 'absolute',
//                             bottom: 38,
//                             right: 16,
//                             backgroundColor: bottomInput.trim()
//                               ? theme.palette.primary.main
//                               : 'transparent',
//                             color: bottomInput.trim()
//                               ? theme.palette.common.white
//                               : theme.palette.primary.main,
//                             borderRadius: '25px',
//                             width: 36,
//                             height: 36,
//                             '&:hover': {
//                               backgroundColor: bottomInput.trim()
//                                 ? theme.palette.primary.dark
//                                 : 'transparent',
//                             },
//                           }}
//                         >
//                           <FontAwesomeIcon
//                             icon={bottomInput.trim() ? faArrowUp : faWaveformLines}
//                             style={{
//                               fontSize: bottomInput.trim() ? '16px' : '24px',
//                             }}
//                           />
//                         </IconButton>
//                       </>
//                     )}
//                     <Stack
//                       direction="row"
//                       justifyContent="center"
//                       alignItems="center"
//                     >
//                       <Typography
//                         variant="caption"
//                         sx={{
//                           fontSize: '12px',
//                           mt: 1,
//                           textAlign: 'center',
//                           color: theme.palette.text.secondary,
//                         }}
//                       >
//                         augment can make mistakes. Check important info.
//                       </Typography>
//                     </Stack>
//                   </Box>
//                 </Box>
//               </Stack>
//             </>
//           )}
//         </Stack>
//       </Box>

//       <CustomDialog
//         isOpen={searchDialogOpen}
//         onClose={() => setSearchDialogOpen(false)}
//         isAISearchDialog={true}
//         title="Search Chats"
//         content={
//           <>
//             <Stack
//               spacing={1}
//               direction="row"
//               justifyContent="center"
//               alignItems="center"
//               gap={2}
//               sx={{
//                 borderBottom: `1px solid ${theme.palette.grey[300]}`,
//                 width: '100%',
//               }}
//             >
//               <TextField
//                 fullWidth
//                 placeholder="Search Chats..."
//                 onChange={(e) => setSearchQuery(e.target.value)}
//                 value={searchQuery}
//                 sx={{
//                   width: 'calc(100% - 90px)',
//                   '& .MuiInputBase-root': {
//                     borderRadius: '0',
//                     border: 'none',
//                     '&:hover': {
//                       border: 'none',
//                       backgroundColor: 'transparent',
//                     },
//                     '&:focus': {
//                       border: 'none',
//                       boxShadow: 'none',
//                     },
//                     '&:active': {
//                       border: 'none',
//                     },
//                     '&:focus-within': {
//                       border: 'none',
//                       boxShadow: 'none',
//                     },
//                   },
//                   '& .MuiInputBase-input': {
//                     pt: '30px',
//                     pb: '24px',
//                   },
//                 }}
//               />
//               <IconButton
//                 onClick={() => {
//                   if (searchQuery.trim()) {
//                     setSearchQuery('');
//                   } else {
//                     setSearchDialogOpen(false);
//                   }
//                 }}
//               >
//                 <SvgIcon sx={{ fontSize: '18px', color: 'text.secondary' }}>
//                   <FontAwesomeIcon icon={faXmark} />
//                 </SvgIcon>
//               </IconButton>
//             </Stack>
//             <Box
//               sx={{
//                 backgroundColor: 'background.paper',
//                 borderRadius: 2,
//                 boxShadow: 1,
//                 height: '60vh',
//                 overflow: 'auto',
//               }}
//             >
//               <Stack
//                 direction="column"
//                 justifyContent="center"
//                 alignItems="center"
//                 gap={2}
//                 sx={{ p: 2, pb: 0 }}
//               >
//                 <ListItem
//                   button
//                   sx={{
//                     px: 1,
//                     py: 0.5,
//                     borderRadius: 1,
//                     '&:hover': {
//                       backgroundColor: 'action.hover',
//                     },
//                   }}
//                 >
//                   <ListItemIcon sx={{ mr: 1 }}>
//                     <SvgIcon sx={{ fontSize: '18px' }}>
//                       <FontAwesomeIcon icon={faPenToSquare} />
//                     </SvgIcon>
//                   </ListItemIcon>
//                   <ListItemText
//                     primary="New chat"
//                     onClick={handleNewChatClick}
//                     primaryTypographyProps={{
//                       variant: 'body1',
//                       sx: {
//                         color: 'text.primary',
//                         fontWeight: 400,
//                       },
//                     }}
//                   />
//                 </ListItem>
//               </Stack>
//               <Scrollbar>
//                 <Stack
//                   spacing={1}
//                   sx={{ p: 2 }}
//                 >
//                   {filteredChatHistory.length === 0 ? (
//                     <Stack
//                       justifyContent="center"
//                       alignItems="center"
//                       sx={{ height: 'calc(60vh - 150px)' }}
//                     >
//                       <Typography
//                         variant="h6"
//                         sx={{
//                           color: 'text.secondary',
//                           textAlign: 'center',
//                           py: 4,
//                           fontWeight: 500,
//                           fontSize: '22px',
//                         }}
//                       >
//                         No result found
//                       </Typography>
//                     </Stack>
//                   ) : (
//                     filteredChatHistory.map((section, sectionIndex) => (
//                       <Box
//                         key={sectionIndex}
//                         sx={{ mb: '16px !important', mt: '0 !important' }}
//                       >
//                         <Typography
//                           variant="caption"
//                           sx={{
//                             color: 'text.secondary',
//                             fontSize: '14px',
//                             fontWeight: 500,
//                             mb: 1,
//                             display: 'block',
//                           }}
//                         >
//                           {section.period}
//                         </Typography>
//                         {section.chats.map((chat: ChatItem, chatIndex: number) => (
//                           <ListItem
//                             key={chatIndex}
//                             button
//                             sx={{
//                               px: 1,
//                               py: searchQuery.trim() ? 1.5 : 0.5,
//                               borderRadius: 1,
//                               mb: 0.5,
//                               '&:hover': {
//                                 backgroundColor: 'action.hover',
//                               },
//                             }}
//                           >
//                             <ListItemIcon sx={{ mr: 1.5, ml: 0.5, minWidth: 'auto' }}>
//                               <SvgIcon sx={{ fontSize: '18px' }}>
//                                 <FontAwesomeIcon icon={faComment} />
//                               </SvgIcon>
//                             </ListItemIcon>
//                             {searchQuery.trim() ? (
//                               <>
//                                 <Box sx={{ flex: 1, minWidth: 0 }}>
//                                   <Typography
//                                     variant="body1"
//                                     sx={{
//                                       color: 'text.primary',
//                                       fontWeight: 600,
//                                       mb: 0.5,
//                                       fontSize: '14px',
//                                     }}
//                                   >
//                                     {chat.title}
//                                   </Typography>
//                                   <Typography
//                                     variant="body2"
//                                     sx={{
//                                       color: 'text.secondary',
//                                       fontSize: '13px',
//                                       lineHeight: 1.4,
//                                       display: '-webkit-box',
//                                       WebkitLineClamp: 1,
//                                       WebkitBoxOrient: 'vertical',
//                                       overflow: 'hidden',
//                                       textOverflow: 'ellipsis',
//                                     }}
//                                   >
//                                     {chat.description}
//                                   </Typography>
//                                 </Box>
//                                 <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//                                   <Typography
//                                     variant="caption"
//                                     sx={{
//                                       color: 'text.secondary',
//                                       fontSize: '14px',
//                                       ml: 1,
//                                       whiteSpace: 'nowrap',
//                                       flexShrink: 0,
//                                     }}
//                                   >
//                                     <SvgIcon
//                                       sx={{
//                                         fontSize: '14px',
//                                         marginRight: '4px',
//                                         verticalAlign: 'text-top',
//                                         marginTop: '2px',
//                                       }}
//                                     >
//                                       <FontAwesomeIcon icon={faCalendarDay} />
//                                     </SvgIcon>
//                                     {formatDate(chat.date)}
//                                   </Typography>
//                                   <Tooltip title="Open in new tab">
//                                     <IconButton
//                                       onClick={(event) => {
//                                         event.stopPropagation();
//                                         event.preventDefault();
//                                       }}
//                                     >
//                                       <SvgIcon sx={{ fontSize: '16px' }}>
//                                         <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
//                                       </SvgIcon>
//                                     </IconButton>
//                                   </Tooltip>
//                                 </Box>
//                               </>
//                             ) : (
//                               <ListItemText
//                                 primary={chat.title}
//                                 primaryTypographyProps={{
//                                   variant: 'body1',
//                                   sx: {
//                                     color: 'text.primary',
//                                     fontWeight: 400,
//                                   },
//                                 }}
//                               />
//                             )}
//                           </ListItem>
//                         ))}
//                       </Box>
//                     ))
//                   )}
//                 </Stack>
//               </Scrollbar>
//             </Box>
//           </>
//         }
//         button1Text="Close"
//         button2Text="Search"
//         Button1={() => setSearchDialogOpen(false)}
//         Button2={() => console.log('Search')}
//       />

//       <CustomDialog
//         isOpen={bookmarkDialogOpen}
//         onClose={() => setBookmarkDialogOpen(false)}
//         isAISearchDialog={true}
//         title="Bookmarked Chats"
//         content={
//           <>
//             <Stack
//               spacing={1}
//               direction="row"
//               justifyContent="center"
//               alignItems="center"
//               gap={2}
//               sx={{
//                 borderBottom: `1px solid ${theme.palette.grey[300]}`,
//                 width: '100%',
//               }}
//             >
//               <TextField
//                 fullWidth
//                 placeholder="Search Bookmarks..."
//                 onChange={(e) => setBookmarkSearchQuery(e.target.value)}
//                 value={bookmarkSearchQuery}
//                 sx={{
//                   width: 'calc(100% - 90px)',
//                   '& .MuiInputBase-root': {
//                     borderRadius: '0',
//                     border: 'none',
//                     '&:hover': {
//                       border: 'none',
//                       backgroundColor: 'transparent',
//                     },
//                     '&:focus': {
//                       border: 'none',
//                       boxShadow: 'none',
//                     },
//                     '&:active': {
//                       border: 'none',
//                     },
//                     '&:focus-within': {
//                       border: 'none',
//                       boxShadow: 'none',
//                     },
//                   },
//                   '& .MuiInputBase-input': {
//                     pt: '30px',
//                     pb: '24px',
//                   },
//                 }}
//               />
//               <IconButton
//                 onClick={() => {
//                   if (bookmarkSearchQuery.trim()) {
//                     setBookmarkSearchQuery('');
//                   } else {
//                     setBookmarkDialogOpen(false);
//                   }
//                 }}
//               >
//                 <SvgIcon sx={{ fontSize: '18px', color: 'text.secondary' }}>
//                   <FontAwesomeIcon icon={faXmark} />
//                 </SvgIcon>
//               </IconButton>
//             </Stack>
//             <Box
//               sx={{
//                 backgroundColor: 'background.paper',
//                 borderRadius: 2,
//                 boxShadow: 1,
//                 height: '60vh',
//                 overflow: 'auto',
//               }}
//             >
//               <Scrollbar>
//                 <Stack
//                   spacing={1}
//                   sx={{ p: 2 }}
//                 >
//                   {filteredBookmarkChatHistory.length === 0 ? (
//                     <Stack
//                       justifyContent="center"
//                       alignItems="center"
//                       sx={{ height: 'calc(60vh - 150px)' }}
//                     >
//                       <Typography
//                         variant="h6"
//                         sx={{
//                           color: 'text.secondary',
//                           textAlign: 'center',
//                           py: 4,
//                           fontWeight: 500,
//                           fontSize: '22px',
//                         }}
//                       >
//                         No result found
//                       </Typography>
//                     </Stack>
//                   ) : (
//                     filteredBookmarkChatHistory.map((section, sectionIndex) => (
//                       <Box
//                         key={sectionIndex}
//                         sx={{ mb: '16px !important', mt: '0 !important' }}
//                       >
//                         <Typography
//                           variant="caption"
//                           sx={{
//                             color: 'text.secondary',
//                             fontSize: '14px',
//                             fontWeight: 500,
//                             mb: 1,
//                             display: 'block',
//                           }}
//                         >
//                           {section.period}
//                         </Typography>
//                         {section.chats.map((chat: ChatItem, chatIndex: number) => (
//                           <ListItem
//                             key={chatIndex}
//                             button
//                             sx={{
//                               px: 1,
//                               py: 1.5,
//                               borderRadius: 1,
//                               mb: 0.5,
//                               '&:hover': {
//                                 backgroundColor: 'action.hover',
//                               },
//                             }}
//                           >
//                             <ListItemIcon sx={{ mr: 1.5, ml: 0.5, minWidth: 'auto' }}>
//                               <SvgIcon sx={{ fontSize: '18px' }}>
//                                 <FontAwesomeIcon icon={faBookmark} />
//                               </SvgIcon>
//                             </ListItemIcon>
//                             <Box sx={{ flex: 1, minWidth: 0 }}>
//                               <Typography
//                                 variant="body1"
//                                 sx={{
//                                   color: 'text.primary',
//                                   fontWeight: 600,
//                                   mb: 0.5,
//                                   fontSize: '14px',
//                                 }}
//                               >
//                                 {chat.title}
//                               </Typography>
//                               <Typography
//                                 variant="body2"
//                                 sx={{
//                                   color: 'text.secondary',
//                                   fontSize: '13px',
//                                   lineHeight: 1.4,
//                                   display: '-webkit-box',
//                                   WebkitLineClamp: 2,
//                                   WebkitBoxOrient: 'vertical',
//                                   overflow: 'hidden',
//                                   textOverflow: 'ellipsis',
//                                 }}
//                               >
//                                 {chat.description}
//                               </Typography>
//                             </Box>
//                             <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//                               <Typography
//                                 variant="caption"
//                                 sx={{
//                                   color: 'text.secondary',
//                                   fontSize: '14px',
//                                   ml: 1,
//                                   whiteSpace: 'nowrap',
//                                   flexShrink: 0,
//                                 }}
//                               >
//                                 <SvgIcon
//                                   sx={{
//                                     fontSize: '14px',
//                                     marginRight: '4px',
//                                     verticalAlign: 'text-top',
//                                     marginTop: '2px',
//                                   }}
//                                 >
//                                   <FontAwesomeIcon icon={faCalendarDay} />
//                                 </SvgIcon>
//                                 {formatDate(chat.date)}
//                               </Typography>
//                               <Tooltip title="Open in new tab">
//                                 <IconButton
//                                   onClick={(event) => {
//                                     event.stopPropagation();
//                                     event.preventDefault();
//                                   }}
//                                 >
//                                   <SvgIcon sx={{ fontSize: '16px' }}>
//                                     <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
//                                   </SvgIcon>
//                                 </IconButton>
//                               </Tooltip>
//                             </Box>
//                           </ListItem>
//                         ))}
//                       </Box>
//                     ))
//                   )}
//                 </Stack>
//               </Scrollbar>
//             </Box>
//           </>
//         }
//         button1Text="Close"
//         button2Text="Bookmark"
//         Button1={() => setBookmarkDialogOpen(false)}
//         Button2={() => console.log('Bookmark')}
//       />
//     </>
//   );
// };

// export default Page;
