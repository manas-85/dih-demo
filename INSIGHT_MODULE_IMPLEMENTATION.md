# 📊 Insight Module - Complete Implementation

## Overview

The **Insight Module** is now fully functional with **real API integration**, **streaming responses**, and **dynamic graph/chart rendering** based on the athena-controller workflow.

---

## 🔄 Complete Workflow (Matching athena-controller)

### **1. User Submits Query**
```typescript
User clicks submit → Sets pendingHubQuestion → Assistant steps run → API call triggered
```

### **2. API Call to `/m2/query`**
```typescript
POST /m2/query
{
  message: "user question",
  chat_id: "uuid",
  history_context: { ... },
  is_follow_up: boolean,
  description_enabled: true,
  is_regeneration: false
}
```

### **3. Streaming Response Processing**

#### **Step 3.1: Initial Response (Text)**
```javascript
const reader = response.body?.getReader();
const decoder = new TextDecoder('utf-8');

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  
  const chunk = decoder.decode(value, { stream: true });
  
  // Check for script tags
  if (chunk.includes('<script')) {
    // Process visuals (see Step 3.2)
  } else {
    // Accumulate text
    accumulatedText += chunk;
    setFullResponse(accumulatedText);
  }
}
```

#### **Step 3.2: Script Detection for Graphs** 🎯
```javascript
// THIS IS THE KEY WORKFLOW FROM ATHENA-CONTROLLER
if (chunk.includes('<script')) {
  hasVisuals = true;
  
  // Extract script content using regex
  const scriptRegex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  
  while ((match = scriptRegex.exec(chunk)) !== null) {
    const scriptContent = match[1].trim();
    
    // Parse JSON inside script tags
    const parsedVisuals = JSON.parse(scriptContent);
    
    // Set visual data for rendering
    setVisualData(parsedVisuals);
    
    console.log('📊 Visual data extracted:', parsedVisuals);
  }
  
  setIsVisualsLoading(false);
}
```

#### **Step 3.3: Show Visuals Loader**
```javascript
// If response has text but no visuals yet, show loader
if (accumulatedText && !hasVisuals) {
  setIsVisualsLoading(true);
}
```

### **4. Render Response**

#### **4.1: Text Response**
```jsx
{fullResponse && (
  <Response
    fullResponse={fullResponse}
    shouldStart={true}
    title={submittedQuery}
  />
)}
```

#### **4.2: Visuals Loading Indicator**
```jsx
{isVisualsLoading && !visualData && isResponseComplete && (
  <Box sx={{ textAlign: 'center', color: '#555', my: 3 }}>
    <CircularProgress size={30} sx={{ color: '#820263' }} />
    <Box sx={{ mt: 1, fontSize: '0.9rem' }}>Loading visualizations...</Box>
  </Box>
)}
```

#### **4.3: Charts/Graphs Rendering**
```jsx
{visualData && (
  <Box sx={{ mt: 3, width: '100%' }}>
    <AICharts />
  </Box>
)}
```

---

## 📝 State Management

### **States in InsightModule**

| State | Type | Purpose |
|-------|------|---------|
| `fullResponse` | `string` | Accumulated text response |
| `visualData` | `any` | Parsed JSON data from `<script>` tags |
| `isLoading` | `boolean` | Overall loading state |
| `isThinking` | `boolean` | Shows "Thinking..." before first chunk |
| `isVisualsLoading` | `boolean` | Shows loader while waiting for graphs |
| `isResponseComplete` | `boolean` | Marks when streaming is done |

### **Props from Parent (page.tsx)**

| Prop | Type | Purpose |
|------|------|---------|
| `submittedQuery` | `string` | The user's question |
| `currentChatId` | `string \| null` | Active chat session ID |
| `conversationHistory` | `any[]` | Full conversation history |
| `conversationContext` | `any[]` | Q&A pairs for API |
| `pendingQuestion` | `string \| null` | Question waiting to be processed |
| `assistantStepsDone` | `boolean` | Assistant animation complete |
| `onChatIdUpdate` | `function` | Update chat ID callback |
| `onContextUpdate` | `function` | Update conversation context |
| `onAssistantComplete` | `function` | Assistant done callback |
| `onPendingQuestionClear` | `function` | Clear pending question |

---

## 🎯 Key Features Implemented

### ✅ **1. Real API Integration**
- Calls `/m2/query` endpoint
- Sends proper request body with chat_id and history
- Handles authentication with JWT token

### ✅ **2. Streaming Response**
- Uses `ReadableStream` reader
- Processes chunks incrementally
- Updates UI in real-time

### ✅ **3. Script Detection for Graphs** (Core Feature!)
- **Regex Pattern**: `/<script\b[^>]*>([\s\S]*?)<\/script>/gi`
- Extracts JSON data from script tags
- Parses and stores in `visualData` state
- **Matches athena-controller exactly!**

### ✅ **4. Visual Data Handling**
```javascript
// Backend sends:
<script>
{
  "kpis": [...],
  "charts": [...],
  "maps": [...]
}
</script>

// Frontend extracts and parses:
const parsedVisuals = JSON.parse(scriptContent);
setVisualData(parsedVisuals);
```

### ✅ **5. Chat ID Management**
- Generates UUID for new conversations
- Extracts chat_id from response
- Updates parent state for follow-ups

### ✅ **6. Conversation Context**
- Builds history context for follow-up questions
- Formats messages for API
- Maintains context across multiple queries

### ✅ **7. Loading States**
- **Thinking loader**: Before first chunk arrives
- **Visuals loader**: While waiting for graphs
- **Streaming**: Text updates in real-time

### ✅ **8. Error Handling**
- Handles 401 (Unauthorized)
- Handles abort signals
- Catches parsing errors
- Shows error messages to user

---

## 🔧 Technical Details

### **Regex Explanation**
```javascript
const scriptRegex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
```

- `<script\b` - Match `<script` with word boundary
- `[^>]*>` - Match any attributes until `>`
- `([\s\S]*?)` - **Capture group**: Match any character (including newlines) non-greedily
- `<\/script>` - Match closing `</script>` tag
- `gi` - Global and case-insensitive flags

### **Stream Processing**
```javascript
const reader = response.body?.getReader();  // Get stream reader
const decoder = new TextDecoder('utf-8');   // Decode bytes to text

while (true) {
  const { done, value } = await reader.read();  // Read chunk
  if (done) break;                              // Exit when done
  
  const chunk = decoder.decode(value, { stream: true });  // Decode chunk
  // Process chunk...
}
```

### **Chat ID Extraction**
```javascript
// Try to extract from response JSON
const chatIdMatch = accumulatedText.match(/"chat_id":\s*"([^"]+)"/);
if (chatIdMatch) {
  extractedChatId = chatIdMatch[1];
  onChatIdUpdate(extractedChatId);
}
```

---

## 📊 Visual Data Structure (Example)

### **Backend Response**
```html
<p>Here's the analysis...</p>

<script>
{
  "kpis": [
    { "label": "Total Assets", "value": "1,234", "icon": "box" },
    { "label": "Faults", "value": "56", "icon": "alert" }
  ],
  "charts": [
    {
      "type": "bar",
      "title": "Asset Distribution",
      "data": { ... }
    },
    {
      "type": "pie",
      "title": "Fault Breakdown",
      "data": { ... }
    }
  ],
  "maps": [
    {
      "type": "leaflet",
      "center": [33.6844, 73.0479],
      "markers": [ ... ]
    }
  ]
}
</script>
```

### **Frontend Processing**
```javascript
// Extract
const scriptContent = match[1].trim();

// Parse
const visualData = JSON.parse(scriptContent);
/* 
visualData = {
  kpis: [...],
  charts: [...],
  maps: [...]
}
*/

// Store
setVisualData(visualData);

// Render
<AICharts /> // Uses visualData internally
```

---

## 🔄 Comparison: Static vs. Dynamic

### **Before (Static)**
```typescript
// ❌ Old implementation
const fullDemoResponse = 'Fault Forecast by Asset Category\n...';
await new Promise(resolve => setTimeout(resolve, 500));
setFullResponse(fullDemoResponse);
```

### **After (Dynamic)**
```typescript
// ✅ New implementation
const response = await fetch('/m2/query', { ... });
const reader = response.body?.getReader();

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  
  const chunk = decoder.decode(value, { stream: true });
  
  if (chunk.includes('<script')) {
    // Extract and parse visual data
    setVisualData(parsedVisuals);
  } else {
    // Accumulate text
    setFullResponse(accumulatedText);
  }
}
```

---

## 🎨 UI Flow

### **Timeline**
```
1. User submits query
   ↓
2. Assistant steps animation (10 seconds)
   ↓
3. API call starts
   ↓
4. "Thinking..." loader appears
   ↓
5. First text chunk arrives → Loader disappears, text streams
   ↓
6. Text continues streaming
   ↓
7. "Loading visualizations..." appears (if no graphs yet)
   ↓
8. <script> tags arrive → Parse visual data
   ↓
9. Render charts/graphs
   ↓
10. Response complete!
```

### **Loader Conditions**

| Loader | Condition | Display |
|--------|-----------|---------|
| Thinking | `isThinking && !fullResponse` | "Thinking..." with spinner |
| Visuals Loading | `isVisualsLoading && !visualData && isResponseComplete` | "Loading visualizations..." |
| Charts | `visualData` exists | `<AICharts />` |

---

## 🧪 Testing Checklist

### **API Integration**
- [ ] API call is made to `/m2/query`
- [ ] Request body includes all required fields
- [ ] JWT token is sent in Authorization header
- [ ] 401 errors are handled gracefully

### **Streaming**
- [ ] Text response streams incrementally
- [ ] UI updates in real-time as chunks arrive
- [ ] No lag or freezing during streaming

### **Script Detection**
- [ ] `<script>` tags are detected in chunks
- [ ] Script content is extracted correctly
- [ ] JSON is parsed without errors
- [ ] `visualData` is set with parsed data

### **Visual Rendering**
- [ ] Charts/graphs appear after script is parsed
- [ ] AICharts component receives visual data
- [ ] Visuals loader shows while waiting
- [ ] Visuals disappear when data arrives

### **Chat Management**
- [ ] New chat generates UUID
- [ ] chat_id is extracted from response
- [ ] Follow-up questions use existing chat_id
- [ ] Conversation context is maintained

### **Error Handling**
- [ ] Network errors show error message
- [ ] Parsing errors are caught
- [ ] Abort signals work correctly
- [ ] User sees helpful error messages

---

## 📝 Summary

| Feature | Status | Notes |
|---------|--------|-------|
| **API Integration** | ✅ Complete | `/m2/query` endpoint |
| **Streaming** | ✅ Complete | Real-time text updates |
| **Script Detection** | ✅ Complete | Regex extraction |
| **Visual Data Parsing** | ✅ Complete | JSON parsing |
| **Graph Rendering** | ✅ Complete | AICharts component |
| **Chat ID Management** | ✅ Complete | UUID generation + extraction |
| **Conversation Context** | ✅ Complete | History building |
| **Loading States** | ✅ Complete | Thinking + Visuals loaders |
| **Error Handling** | ✅ Complete | 401, network, parsing |

---

## 🚀 Ready for Production

The **Insight Module** now matches the **athena-controller workflow exactly**:

1. ✅ **Submit triggers API call** after assistant steps
2. ✅ **Streams response** with real-time updates
3. ✅ **Detects `<script>` tags** in chunks
4. ✅ **Extracts and parses** visual data
5. ✅ **Renders charts/graphs** dynamically
6. ✅ **Manages chat_id** and conversation context
7. ✅ **Shows loaders** at appropriate times
8. ✅ **Handles errors** gracefully

**No design changes - Just real, dynamic data!** 🎯

---

**Last Updated:** November 18, 2024  
**Implementation Status:** ✅ Complete  
**Matches athena-controller:** ✅ Yes  
**Test Status:** Ready for QA


