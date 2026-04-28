# System Architecture - shchekin.com

## Overview

The shchekin.com system is a three-tier architecture combining a React frontend, Supabase Edge Functions backend, and n8n automation layer.

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND LAYER                          │
│                        (React + Tailwind)                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   Homepage   │  │  Work Page   │  │ Contact Page │         │
│  │              │  │              │  │              │         │
│  │  - Hero      │  │  - Portfolio │  │  - Info      │         │
│  │  - About     │  │  - Process   │  │  - Social    │         │
│  │  - Services  │  │  - Inline    │  │  - Inline    │         │
│  │  - CTA       │  │    Chat      │  │    Chat      │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                                                                 │
│  ┌─────────────────────────────────────────────────┐          │
│  │          Chat Components (Global)               │          │
│  │                                                  │          │
│  │  • ChatBubble    (floating, bottom-right)       │          │
│  │  • ChatDrawer    (expandable interface)         │          │
│  │  • InlineChat    (embedded in pages)            │          │
│  └─────────────────────────────────────────────────┘          │
│                                                                 │
│  ┌─────────────────────────────────────────────────┐          │
│  │          Admin Dashboard                        │          │
│  │                                                  │          │
│  │  • AdminAuth         (login/signup)             │          │
│  │  • ConversationsList (view all chats)           │          │
│  │  • ConversationDetail (takeover mode)           │          │
│  │  • Analytics         (metrics & insights)       │          │
│  │  • KnowledgeManager  (FAQs & content)           │          │
│  │  • SettingsPanel     (system prompt)            │          │
│  └─────────────────────────────────────────────────┘          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              ▼
                    API Calls via HTTPS
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         BACKEND LAYER                           │
│                  (Supabase Edge Functions - Hono)               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  PUBLIC ENDPOINTS (no auth required)                            │
│  ┌────────────────────────────────────────────────┐            │
│  │  POST  /conversations                          │            │
│  │        → Create new conversation               │            │
│  │                                                 │            │
│  │  POST  /conversations/:id/messages             │            │
│  │        → Send message, get AI response         │            │
│  │        → Call OpenAI GPT-4o/GPT-4o-mini        │            │
│  │        → Analyze intent & extract entities     │            │
│  │        → Trigger n8n webhooks                  │            │
│  │                                                 │            │
│  │  GET   /conversations/:id                      │            │
│  │        → Fetch conversation & messages         │            │
│  └────────────────────────────────────────────────┘            │
│                                                                 │
│  ADMIN ENDPOINTS (require JWT auth)                             │
│  ┌────────────────────────────────────────────────┐            │
│  │  POST  /admin/signup                           │            │
│  │        → Create admin user                     │            │
│  │                                                 │            │
│  │  GET   /admin/conversations                    │            │
│  │        → List all conversations                │            │
│  │                                                 │            │
│  │  POST  /admin/conversations/:id/close          │            │
│  │        → Close conversation, trigger archive   │            │
│  │                                                 │            │
│  │  POST  /admin/conversations/:id/takeover       │            │
│  │        → Send message as admin                 │            │
│  │                                                 │            │
│  │  GET   /admin/analytics                        │            │
│  │        → Fetch metrics & insights              │            │
│  │                                                 │            │
│  │  GET   /admin/knowledge                        │            │
│  │  POST  /admin/knowledge                        │            │
│  │  DEL   /admin/knowledge/:id                    │            │
│  │        → Manage knowledge snippets             │            │
│  │                                                 │            │
│  │  GET   /admin/settings                         │            │
│  │  POST  /admin/settings/:key                    │            │
│  │        → Manage system prompt & config         │            │
│  └────────────────────────────────────────────────┘            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              ▼
                    Webhook Triggers (HTTP POST)
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      AUTOMATION LAYER                           │
│                          (n8n Workflows)                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  WORKFLOW 1: Lead Capture                                       │
│  ┌────────────────────────────────────────────────┐            │
│  │  Trigger: Email detected in conversation       │            │
│  │  Actions:                                       │            │
│  │    1. Send email to Alex                       │            │
│  │    2. Post to Slack                            │            │
│  │    3. Create CRM entry                         │            │
│  │    4. Enrich with Clearbit (optional)          │            │
│  └────────────────────────────────────────────────┘            │
│                                                                 │
│  WORKFLOW 2: High Intent Detection                              │
│  ┌────────────────────────────────────────────────┐            │
│  │  Trigger: "meeting", "schedule", "book call"   │            │
│  │  Actions:                                       │            │
│  │    1. Send urgent email                        │            │
│  │    2. Create Notion/Asana task                 │            │
│  │    3. Wait 24 hours                            │            │
│  │    4. Send follow-up email                     │            │
│  └────────────────────────────────────────────────┘            │
│                                                                 │
│  WORKFLOW 3: Transcript Archival                                │
│  ┌────────────────────────────────────────────────┐            │
│  │  Trigger: Conversation closed                  │            │
│  │  Actions:                                       │            │
│  │    1. Generate AI summary (OpenAI)             │            │
│  │    2. Store transcript in archive              │            │
│  │    3. Extract metrics                          │            │
│  │    4. Update analytics                         │            │
│  └────────────────────────────────────────────────┘            │
│                                                                 │
│  WORKFLOW 4: VIP Escalation                                     │
│  ┌────────────────────────────────────────────────┐            │
│  │  Trigger: "press", "urgent", "partner"         │            │
│  │  Actions:                                       │            │
│  │    1. Send urgent email                        │            │
│  │    2. Telegram push notification               │            │
│  │    3. Slack alert with buttons                 │            │
│  │    4. Flag as priority in dashboard            │            │
│  └────────────────────────────────────────────────┘            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              ▼
                    External Integrations
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     EXTERNAL SERVICES                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   OpenAI     │  │   Supabase   │  │     n8n      │         │
│  │              │  │              │  │              │         │
│  │  - GPT-4o    │  │  - Auth      │  │  - Webhooks  │         │
│  │  - GPT-4o-   │  │  - KV Store  │  │  - Workflows │         │
│  │    mini      │  │  - Edge Fns  │  │  - Tasks     │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │    Slack     │  │   Telegram   │  │    Notion    │         │
│  │              │  │              │  │              │         │
│  │  - Alerts    │  │  - Push      │  │  - Tasks     │         │
│  │  - Webhooks  │  │    Notifs    │  │  - CRM       │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

### Visitor Chat Flow

```
1. Visitor clicks chat bubble
   ↓
2. Frontend creates conversation (POST /conversations)
   ↓
3. Backend creates conversation in KV store
   ↓
4. Visitor sends message
   ↓
5. Frontend sends message (POST /conversations/:id/messages)
   ↓
6. Backend:
   - Stores user message
   - Analyzes intent (email detection, high-intent, VIP)
   - Calls OpenAI API for response
   - Stores assistant message
   - Triggers n8n webhooks if needed
   ↓
7. Frontend displays AI response
   ↓
8. (If email detected) → n8n Lead Capture workflow
9. (If high intent) → n8n High Intent workflow
10. (If VIP keyword) → n8n VIP Alert workflow
```

### Admin Conversation Management Flow

```
1. Admin signs in
   ↓
2. Supabase Auth validates credentials
   ↓
3. Frontend receives JWT access token
   ↓
4. Admin views conversations (GET /admin/conversations)
   ↓
5. Admin clicks conversation to view details
   ↓
6. Admin clicks "Take Over Chat"
   ↓
7. Admin sends message (POST /admin/conversations/:id/takeover)
   ↓
8. Message stored with role: "admin"
   ↓
9. Visitor sees message from "Alex (live)"
   ↓
10. Admin closes conversation
    ↓
11. Backend triggers n8n Archive workflow
    ↓
12. n8n generates summary, stores transcript, updates analytics
```

## Key Technologies

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Frontend | React 18 | UI framework |
| Styling | Tailwind CSS | Utility-first CSS |
| Backend | Hono + Deno | Edge function web framework |
| Database | Supabase KV | Key-value data store |
| Auth | Supabase Auth | Admin authentication |
| AI | OpenAI GPT-4o | Natural language processing |
| Automation | n8n | Workflow automation |
| Icons | Lucide React | Icon library |
| Notifications | Sonner | Toast notifications |

## Security Architecture

```
┌─────────────────────────────────────────┐
│         Security Layers                 │
├─────────────────────────────────────────┤
│                                         │
│  1. Public Access (No Auth)             │
│     • Chat endpoints                    │
│     • Read-only conversation access     │
│     • Rate limiting (recommended)       │
│                                         │
│  2. Admin Access (JWT Required)         │
│     • Supabase Auth validation          │
│     • Admin-only endpoints              │
│     • Conversation management           │
│     • Settings & knowledge control      │
│                                         │
│  3. Service-to-Service                  │
│     • OpenAI API (key-based)            │
│     • n8n webhooks (HTTPS)              │
│     • Supabase (service role key)       │
│                                         │
│  4. Data Protection                     │
│     • HTTPS only (production)           │
│     • Environment variables for keys    │
│     • No PII in logs                    │
│     • Session management                │
│                                         │
└─────────────────────────────────────────┘
```

## Scalability Considerations

### Current Architecture (Prototype/MVP)
- Single Supabase project
- Edge functions (auto-scaling)
- KV store (suitable for moderate traffic)

### Production Recommendations
1. **Database**: Migrate to Postgres tables for complex queries
2. **Caching**: Add Redis for session/conversation caching
3. **CDN**: Use Cloudflare or similar for static assets
4. **Rate Limiting**: Implement API rate limits
5. **Monitoring**: Add error tracking (Sentry, LogRocket)
6. **Load Testing**: Test under expected traffic volumes

## Environment Configuration

```bash
# Required
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
OPENAI_API_KEY=sk-...

# Optional (n8n)
N8N_WEBHOOK_LEAD_CAPTURE=https://...
N8N_WEBHOOK_HIGH_INTENT=https://...
N8N_WEBHOOK_ARCHIVE=https://...
N8N_WEBHOOK_VIP_ALERT=https://...

# Optional (integrations)
SLACK_WEBHOOK_URL=https://...
TELEGRAM_BOT_URL=https://...
TELEGRAM_CHAT_ID=...
NOTION_DATABASE_ID=...
```

## Performance Optimization

1. **Frontend**
   - Lazy load admin dashboard
   - Debounce search inputs
   - Virtualize long conversation lists
   - Cache conversation data

2. **Backend**
   - Batch KV operations where possible
   - Stream OpenAI responses (future)
   - Implement request deduplication
   - Add response caching

3. **AI**
   - Use GPT-4o-mini for most queries (faster, cheaper)
   - Switch to GPT-4o only for complex/long messages
   - Limit conversation history sent to API

## Monitoring & Logging

**Key Metrics to Track:**
- Conversation volume (daily, weekly)
- Response time (AI latency)
- Intent distribution
- Conversion rate (visitors → leads)
- Error rates (failed API calls)
- Admin takeover frequency

**Logging:**
- Server logs: Edge function console
- Frontend errors: Browser console
- n8n executions: n8n dashboard
- Supabase logs: Supabase dashboard

## Future Enhancements

Potential additions to the architecture:

1. **Real-time Features**
   - WebSocket for live chat updates
   - Admin notifications for new messages
   - Typing indicators

2. **Advanced AI**
   - Voice input/output
   - Multi-language support
   - Sentiment analysis
   - Custom fine-tuned models

3. **Analytics**
   - Conversion funnel tracking
   - A/B testing system prompt
   - Visitor session recording
   - Heatmaps

4. **Integrations**
   - Calendar booking (Calendly API)
   - CRM sync (Salesforce, HubSpot)
   - Payment processing (Stripe)
   - Video calls (Zoom, Google Meet)

---

This architecture is designed to be flexible, scalable, and maintainable. Start with the core features and expand based on your specific needs and traffic patterns.
