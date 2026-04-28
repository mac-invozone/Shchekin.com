-- ============================================================================
-- shchekin.com - Supabase Database Schema
-- ============================================================================
-- This schema complements the KV store used by the application.
-- While the app uses the kv_store_20aa4810 table for core functionality,
-- these tables provide additional structure for analytics and n8n workflows.
--
-- USAGE:
-- 1. Open Supabase Dashboard → SQL Editor
-- 2. Copy and paste this entire file
-- 3. Click "Run" to create all tables
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- LEADS TABLE
-- Stores lead information captured from conversations
-- Used by n8n Workflow 1: Lead Capture
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT,
    email TEXT NOT NULL,
    phone TEXT,
    company TEXT,
    notes TEXT,
    budget_range TEXT,
    conversation_id TEXT,
    source_url TEXT,
    utm_source TEXT,
    utm_medium TEXT,
    utm_campaign TEXT,
    status TEXT DEFAULT 'new',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast email lookups
CREATE INDEX IF NOT EXISTS idx_leads_email ON public.leads(email);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON public.leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads(status);

-- ============================================================================
-- CONVERSATIONS TABLE
-- Stores conversation metadata and summaries
-- Used by n8n Workflow 3: Transcript Archival
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id TEXT UNIQUE NOT NULL,
    summary TEXT,
    intent TEXT,
    score INTEGER DEFAULT 0,
    priority BOOLEAN DEFAULT FALSE,
    status TEXT DEFAULT 'open',
    source_url TEXT,
    started_at TIMESTAMPTZ,
    closed_at TIMESTAMPTZ,
    message_count INTEGER DEFAULT 0,
    user_message_count INTEGER DEFAULT 0,
    assistant_message_count INTEGER DEFAULT 0,
    admin_message_count INTEGER DEFAULT 0,
    duration_seconds INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for conversation queries
CREATE INDEX IF NOT EXISTS idx_conversations_conversation_id ON public.conversations(conversation_id);
CREATE INDEX IF NOT EXISTS idx_conversations_status ON public.conversations(status);
CREATE INDEX IF NOT EXISTS idx_conversations_priority ON public.conversations(priority);
CREATE INDEX IF NOT EXISTS idx_conversations_created_at ON public.conversations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_conversations_intent ON public.conversations(intent);

-- ============================================================================
-- MESSAGES TABLE
-- Stores individual messages from conversations
-- Optional - for detailed message-level analytics
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id TEXT NOT NULL,
    message_id TEXT,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'admin')),
    content TEXT NOT NULL,
    tokens_in INTEGER DEFAULT 0,
    tokens_out INTEGER DEFAULT 0,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for message queries
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON public.messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_role ON public.messages(role);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON public.messages(created_at DESC);

-- ============================================================================
-- ANALYTICS_EVENTS TABLE
-- Tracks events for detailed analytics
-- Used for conversion tracking, funnel analysis, etc.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.analytics_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id TEXT,
    event_type TEXT NOT NULL,
    event_data JSONB,
    user_agent TEXT,
    ip_address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for analytics queries
CREATE INDEX IF NOT EXISTS idx_analytics_events_conversation_id ON public.analytics_events(conversation_id);
CREATE INDEX IF NOT EXISTS idx_analytics_events_type ON public.analytics_events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_events_created_at ON public.analytics_events(created_at DESC);

-- ============================================================================
-- ANALYTICS_METRICS TABLE
-- Stores aggregated metrics by date
-- Used by n8n Workflow 3: Archive
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.analytics_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    date DATE NOT NULL,
    total_conversations INTEGER DEFAULT 0,
    total_messages INTEGER DEFAULT 0,
    total_leads INTEGER DEFAULT 0,
    high_intent_count INTEGER DEFAULT 0,
    vip_count INTEGER DEFAULT 0,
    avg_conversation_duration_seconds INTEGER,
    avg_messages_per_conversation DECIMAL(10,2),
    intent_breakdown JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(date)
);

-- Index for date-based queries
CREATE INDEX IF NOT EXISTS idx_analytics_metrics_date ON public.analytics_metrics(date DESC);

-- ============================================================================
-- KNOWLEDGE_BASE TABLE
-- Stores knowledge snippets for the AI agent
-- Managed through the Admin Dashboard
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.knowledge_base (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    tags TEXT[],
    category TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    priority INTEGER DEFAULT 0,
    usage_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for knowledge queries
CREATE INDEX IF NOT EXISTS idx_knowledge_base_is_active ON public.knowledge_base(is_active);
CREATE INDEX IF NOT EXISTS idx_knowledge_base_tags ON public.knowledge_base USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_knowledge_base_category ON public.knowledge_base(category);

-- ============================================================================
-- SETTINGS TABLE
-- Stores application settings and configuration
-- Managed through the Admin Dashboard
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    description TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default settings
INSERT INTO public.settings (key, value, description) VALUES
    ('system_prompt', '"You are Alex''s AI assistant on shchekin.com. You help visitors learn about Alex''s work, services, and portfolio.\n\nYour tone is warm, intelligent, and efficient - reflecting Alex''s real voice. You are concise but helpful.\n\nKey information:\n- Alex is a designer and developer with expertise in web design, branding, and product development\n- Services include: design consulting, web development, branding, and project collaborations\n- Alex is available for consultations and new projects\n- Calendly booking link: https://calendly.com/alex-shchekin (offer this for scheduling)\n\nGuidelines:\n- Always end messages with an actionable next step\n- Qualify leads by understanding their scope, timeline, and needs\n- If someone wants to book a call, offer the Calendly link\n- If they can''t use Calendly, capture their email for follow-up\n- Be helpful but don''t over-promise\n- For complex requests, suggest booking a call with Alex directly\n\nAnswer naturally and conversationally."', 'AI agent system prompt'),
    ('ai_model', '"gpt-4o-mini"', 'Default OpenAI model'),
    ('calendly_link', '"https://calendly.com/alex-shchekin"', 'Calendly booking URL')
ON CONFLICT (key) DO NOTHING;

-- ============================================================================
-- TRANSCRIPT_ARCHIVES TABLE
-- Stores full conversation transcripts
-- Used by n8n Workflow 3: Archive
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.transcript_archives (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id TEXT NOT NULL,
    full_transcript JSONB NOT NULL,
    summary TEXT,
    key_points TEXT[],
    action_items TEXT[],
    sentiment TEXT,
    archived_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for conversation lookups
CREATE INDEX IF NOT EXISTS idx_transcript_archives_conversation_id ON public.transcript_archives(conversation_id);
CREATE INDEX IF NOT EXISTS idx_transcript_archives_archived_at ON public.transcript_archives(archived_at DESC);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_base ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transcript_archives ENABLE ROW LEVEL SECURITY;

-- Policy: Allow service role full access to all tables
CREATE POLICY "Service role full access" ON public.leads
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access" ON public.conversations
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access" ON public.messages
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access" ON public.analytics_events
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access" ON public.analytics_metrics
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access" ON public.knowledge_base
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access" ON public.settings
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access" ON public.transcript_archives
    FOR ALL USING (auth.role() = 'service_role');

-- Policy: Authenticated users (admins) can read everything
CREATE POLICY "Authenticated read access" ON public.leads
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated read access" ON public.conversations
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated read access" ON public.messages
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated read access" ON public.analytics_events
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated read access" ON public.analytics_metrics
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated read access" ON public.knowledge_base
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated read access" ON public.settings
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated read access" ON public.transcript_archives
    FOR SELECT USING (auth.role() = 'authenticated');

-- ============================================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_leads_updated_at
    BEFORE UPDATE ON public.leads
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_conversations_updated_at
    BEFORE UPDATE ON public.conversations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_knowledge_base_updated_at
    BEFORE UPDATE ON public.knowledge_base
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_settings_updated_at
    BEFORE UPDATE ON public.settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_analytics_metrics_updated_at
    BEFORE UPDATE ON public.analytics_metrics
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- VIEWS FOR ANALYTICS
-- ============================================================================

-- View: Recent conversations with lead info
CREATE OR REPLACE VIEW public.v_conversations_with_leads AS
SELECT 
    c.id,
    c.conversation_id,
    c.summary,
    c.intent,
    c.priority,
    c.status,
    c.started_at,
    c.closed_at,
    c.message_count,
    l.email,
    l.name,
    l.company
FROM public.conversations c
LEFT JOIN public.leads l ON c.conversation_id = l.conversation_id
ORDER BY c.started_at DESC;

-- View: Daily metrics summary
CREATE OR REPLACE VIEW public.v_daily_metrics AS
SELECT 
    date,
    total_conversations,
    total_leads,
    high_intent_count,
    ROUND((total_leads::DECIMAL / NULLIF(total_conversations, 0)) * 100, 2) as conversion_rate,
    avg_conversation_duration_seconds,
    avg_messages_per_conversation
FROM public.analytics_metrics
ORDER BY date DESC;

-- ============================================================================
-- SAMPLE DATA (Optional - for testing)
-- ============================================================================

-- Uncomment to insert sample data for testing

-- INSERT INTO public.leads (name, email, company, notes, status) VALUES
--     ('John Doe', 'john@example.com', 'Acme Inc', 'Interested in web design services', 'new'),
--     ('Jane Smith', 'jane@example.com', 'Tech Corp', 'Looking for branding consultation', 'contacted');

-- INSERT INTO public.knowledge_base (title, content, tags, category, is_active) VALUES
--     ('Services Overview', 'We offer web design, development, branding, and consulting services.', ARRAY['services', 'general'], 'services', true),
--     ('Pricing Information', 'Project pricing starts from $5,000 and varies based on scope and complexity.', ARRAY['pricing', 'sales'], 'pricing', true),
--     ('Booking Process', 'To schedule a consultation, use our Calendly link or provide your email for follow-up.', ARRAY['booking', 'process'], 'process', true);

-- ============================================================================
-- COMPLETION
-- ============================================================================

-- All tables, indexes, policies, and views have been created successfully!
-- You can now use these tables in your n8n workflows and admin dashboard.

SELECT 'Database schema created successfully! ✅' as status;
