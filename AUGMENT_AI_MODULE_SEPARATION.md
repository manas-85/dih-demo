# Augment AI - Module Separation

## ✅ Hub Module (COMPLETED)

### Status: **FULLY FUNCTIONAL**

### Features:
- ✅ Full API integration with `/m1/ask` endpoint
- ✅ Chat ID management for conversations
- ✅ Follow-up question handling with conversation context
- ✅ Streaming responses from backend
- ✅ HTML rendering with proper styling
- ✅ New chat functionality (resets chat_id and context)
- ✅ Error handling

### Files:
- `src/app/dashboard/augment-ai/page.tsx` - Main page with `handleHubQuery()`
- `src/app/dashboard/augment-ai/components/response.tsx` - Response rendering
- `src/app/api/augment-ai/index.ts` - API calls
- `M1_Athenahub/m1.py` - Backend prompt template (needs HTML prompt update)

### API Flow:
```
New Question:
  └─> handleHubQuery(question, isFollowUp=false)
      └─> POST /m1/ask { chat_id: null, is_follow_up: false }
      └─> Extract chat_id from response
      └─> Update conversationContext

Follow-up Question:
  └─> handleHubQuery(question, isFollowUp=true)
      └─> POST /m1/ask { chat_id: "abc123", history_context: [...], is_follow_up: true }
      └─> Update conversationContext
```

### State Management:
- `currentChatId` - Stores active chat session ID
- `conversationContext` - Stores Q&A pairs for follow-ups
- `pendingHubQuestion` - Queues question until assistant steps complete

---

## 📊 Insight Module (TO BE IMPLEMENTED)

### Status: **STATIC DATA (TEMPORARY)**

### Current Behavior:
- Shows static demo response from `fullDemoResponse`
- Uses `handleInsightQuery()` function
- No API call yet
- No chat_id management

### Temporary Implementation:
```typescript
const handleInsightQuery = async (question: string) => {
  setFullResponse('');
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate delay
  setFullResponse(fullDemoResponse); // Static data
};
```

### TODO for Insight Module:
1. Create `/m2/query` API endpoint
2. Implement graph data extraction
3. Add visualization rendering (ECharts/D3)
4. Handle KPIs and charts
5. Implement streaming for Insight responses
6. Add conversation management (if needed)

---

## 🔄 Module Switching

### Default Module:
```typescript
const [toggleOption, setToggleOption] = useState<string>('Hub');
```

### Toggle Logic:
```typescript
if (toggleOption === 'Hub') {
  handleHubQuery(question, isFollowUp);
} else if (toggleOption === 'Insight') {
  handleInsightQuery(question);
}
```

---

## 📁 File Structure

```
src/app/dashboard/augment-ai/
├── page.tsx                 # Main page (Hub + Insight routing)
├── components/
│   ├── response.tsx         # Shared response renderer
│   ├── assistant.tsx        # Assistant steps component
│   ├── charts.tsx           # Chart components (for Insight)
│   ├── data-table.tsx       # MUI DataGrid wrapper
│   └── styles/
│       └── data-table.css   # Table styling
└── api/
    └── augment-ai/
        └── index.ts         # API service (askHub, askInsight)
```

---

## 🚀 Next Steps

### For Hub Module:
1. ✅ Update backend prompt in `M1_Athenahub/m1.py` with HTML format
2. ✅ Test chat_id generation
3. ✅ Test follow-up questions
4. ✅ Test new chat reset

### For Insight Module:
1. ⏳ Design API endpoint structure
2. ⏳ Implement graph data parsing
3. ⏳ Add visualization components
4. ⏳ Test with real data
5. ⏳ Integrate with existing charts

---

## 🔧 Configuration

### Environment:
- Backend API: `/m1/ask` (Hub), `/m2/query` (Insight - TBD)
- Session management: Cookie-based
- Streaming: Server-Sent Events (SSE)

### Toggle Options:
- **Hub**: Text-based Q&A with tables
- **Insight**: Data visualization with graphs and KPIs
- **Vision**: (Future module)

---

## 📝 Notes

- Hub module is production-ready
- Insight module uses static data until implementation is complete
- Both modules share the same UI components (Response, Assistant, etc.)
- Module switching is handled in the main `onTypingComplete` callback
- Chat history and context are reset on "New Chat" click

---

**Last Updated:** November 18, 2024
**Status:** Hub ✅ Complete | Insight 📊 Static | Vision 🔮 Pending

