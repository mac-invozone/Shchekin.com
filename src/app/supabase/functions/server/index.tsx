import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization", "X-Visitor-Session", "X-Anonymous-Message-Count"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Supabase client for auth
const getSupabaseClient = () => {
  return createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  );
};

// Auth middleware for admin routes - COMPLETELY DISABLED FOR DEVELOPMENT
// This is a no-op middleware that always allows access
const requireAuth = async (c: any, next: any) => {
  console.log('Auth middleware: BYPASSED - No authentication required');
  c.set('userId', 'dev-user');
  await next();
};

// Original auth function (commented out for development)
// Uncomment this and replace requireAuth above to re-enable authentication
/*
const requireAuthProduction = async (c: any, next: any) => {
  const authHeader = c.req.header('Authorization');
  const accessToken = authHeader?.split(' ')[1];
  
  console.log('Auth middleware - Header present:', !!authHeader, 'Token extracted:', !!accessToken);
  
  if (!accessToken) {
    console.log('Auth failed: No token provided');
    return c.json({ error: 'Unauthorized - No token provided' }, 401);
  }
  
  const supabase = getSupabaseClient();
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  
  if (error || !user?.id) {
    console.log('Auth failed - Error:', error?.message, 'User ID:', user?.id);
    return c.json({ error: 'Unauthorized - Invalid token', details: error?.message }, 401);
  }
  
  console.log('Auth success - User ID:', user.id);
  c.set('userId', user.id);
  await next();
};
*/

// Trigger n8n webhooks
async function triggerN8nWebhook(workflow: string, data: any) {
  try {
    const webhookUrls: Record<string, string> = {
      'lead-capture': Deno.env.get('N8N_WEBHOOK_LEAD_CAPTURE') || '',
      'high-intent': Deno.env.get('N8N_WEBHOOK_HIGH_INTENT') || '',
      'archive': Deno.env.get('N8N_WEBHOOK_ARCHIVE') || '',
      'vip-alert': Deno.env.get('N8N_WEBHOOK_VIP_ALERT') || '',
    };
    
    const url = webhookUrls[workflow];
    if (!url) {
      console.log(`n8n webhook URL not configured for ${workflow}`);
      return;
    }
    
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    
    console.log(`n8n webhook triggered: ${workflow}`);
  } catch (error) {
    console.error(`Failed to trigger n8n webhook ${workflow}:`, error);
  }
}

// Call OpenAI API
async function callOpenAI(messages: any[], model: string = 'gpt-4o-mini') {
  const apiKey = Deno.env.get('OPENAI_API_KEY');
  if (!apiKey || apiKey.trim() === '') {
    throw new Error('OpenAI API key not configured');
  }
  
  console.log(`Calling OpenAI API with model: ${model}`);
  
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7,
      max_tokens: 1000,
    }),
  });
  
  if (!response.ok) {
    const error = await response.text();
    console.error(`OpenAI API error (${response.status}):`, error);
    throw new Error(`OpenAI API error (${response.status}): ${error}`);
  }
  
  const result = await response.json();
  console.log(`OpenAI API response received, tokens: ${result.usage?.total_tokens || 'unknown'}`);
  return result;
}

// Call Anthropic Claude API
async function callClaude(messages: any[], model: string = 'claude-3-5-sonnet-20241022') {
  const apiKey = Deno.env.get('ANTHROPIC_API_KEY');
  
  // Check if API key exists and is not empty/whitespace
  if (!apiKey || apiKey.trim() === '') {
    console.log('Anthropic API key is missing or empty - Claude models unavailable');
    throw new Error('ANTHROPIC_API_KEY_MISSING');
  }
  
  // Check for placeholder or test keys, or invalid format
  const placeholderPatterns = ['your_key_here', 'placeholder', 'test_key', 'xxx', 'sk-ant-test'];
  const isPlaceholder = placeholderPatterns.some(pattern => apiKey.toLowerCase().includes(pattern.toLowerCase()));
  
  // Treat invalid format as missing to provide cleaner error message
  if (isPlaceholder || !apiKey.startsWith('sk-ant-')) {
    console.log('Anthropic API key is not configured properly - Claude models unavailable');
    throw new Error('ANTHROPIC_API_KEY_MISSING');
  }
  
  console.log(`Calling Anthropic API with model: ${model}, key length: ${apiKey.length}`);
  
  // Convert messages format (separate system message)
  const systemMessage = messages.find((m: any) => m.role === 'system')?.content || '';
  const conversationMessages = messages.filter((m: any) => m.role !== 'system');
  
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        system: systemMessage,
        messages: conversationMessages,
        max_tokens: 1000,
        temperature: 0.7,
      }),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      
      // Parse error for better handling
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch {
        errorData = { error: { message: errorText } };
      }
      
      // Check for authentication errors
      if (response.status === 401 || errorData?.error?.type === 'authentication_error') {
        console.log('Anthropic API authentication failed');
        throw new Error('ANTHROPIC_API_KEY_INVALID');
      }
      
      console.error(`Anthropic API error (${response.status}):`, errorText);
      throw new Error(`Anthropic API error (${response.status}): ${errorText}`);
    }
    
    const data = await response.json();
    console.log(`Anthropic API response received, tokens: ${data.usage?.input_tokens || 0} in, ${data.usage?.output_tokens || 0} out`);
    
    // Convert to OpenAI format for consistency
    return {
      choices: [{
        message: {
          content: data.content[0].text,
          role: 'assistant',
        },
      }],
      usage: {
        prompt_tokens: data.usage?.input_tokens || 0,
        completion_tokens: data.usage?.output_tokens || 0,
      },
    };
  } catch (error: any) {
    // Re-throw our custom errors
    if (error.message.startsWith('ANTHROPIC_')) {
      throw error;
    }
    // Wrap other errors
    console.error('Unexpected error calling Anthropic API:', error);
    throw new Error(`Anthropic API request failed: ${error.message}`);
  }
}

// Call Google Gemini API
async function callGemini(messages: any[], model: string = 'gemini-1.5-flash') {
  const apiKey = Deno.env.get('GOOGLE_API_KEY');
  
  // Check if API key exists and is not empty/whitespace
  if (!apiKey || apiKey.trim() === '') {
    console.log('Google API key is missing or empty - Gemini models unavailable');
    throw new Error('GOOGLE_API_KEY_MISSING');
  }
  
  // Check for placeholder or test keys, or invalid format
  const placeholderPatterns = ['your_key_here', 'placeholder', 'test_key', 'xxx', 'AIza-test'];
  const isPlaceholder = placeholderPatterns.some(pattern => apiKey.toLowerCase().includes(pattern.toLowerCase()));
  
  // Treat invalid format as missing to provide cleaner error message
  if (isPlaceholder || apiKey.length < 30) {
    console.log('Google API key is not configured properly - Gemini models unavailable');
    throw new Error('GOOGLE_API_KEY_MISSING');
  }
  
  console.log(`Calling Google Gemini API with model: ${model}, key length: ${apiKey.length}`);
  
  // Convert messages to Gemini format
  const contents = messages
    .filter((m: any) => m.role !== 'system')
    .map((m: any) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));
  
  const systemInstruction = messages.find((m: any) => m.role === 'system')?.content;
  
  const requestBody: any = {
    contents,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 1000,
    },
  };
  
  if (systemInstruction) {
    requestBody.systemInstruction = {
      parts: [{ text: systemInstruction }],
    };
  }
  
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      }
    );
    
    if (!response.ok) {
      const errorText = await response.text();
      
      // Parse error for better handling
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch {
        errorData = { error: { message: errorText } };
      }
      
      // Check for authentication errors
      if (response.status === 400 && errorText.includes('API_KEY_INVALID')) {
        console.log('Google API rejected the API key as invalid');
        throw new Error('GOOGLE_API_KEY_INVALID');
      }
      if (response.status === 403) {
        console.log('Google API authentication failed (403)');
        throw new Error('GOOGLE_API_KEY_INVALID');
      }
      
      console.error(`Google API error (${response.status}):`, errorText);
      throw new Error(`Google API error (${response.status}): ${errorText}`);
    }
    
    const data = await response.json();
    console.log(`Google API response received, tokens: ${data.usageMetadata?.promptTokenCount || 0} in, ${data.usageMetadata?.candidatesTokenCount || 0} out`);
    
    // Convert to OpenAI format for consistency
    return {
      choices: [{
        message: {
          content: data.candidates?.[0]?.content?.parts?.[0]?.text || '',
          role: 'assistant',
        },
      }],
      usage: {
        prompt_tokens: data.usageMetadata?.promptTokenCount || 0,
        completion_tokens: data.usageMetadata?.candidatesTokenCount || 0,
      },
    };
  } catch (error: any) {
    // Re-throw our custom errors
    if (error.message.startsWith('GOOGLE_')) {
      throw error;
    }
    // Wrap other errors
    console.error('Unexpected error calling Google API:', error);
    throw new Error(`Google API request failed: ${error.message}`);
  }
}

// Unified AI call function
async function callAI(messages: any[], modelId: string) {
  console.log(`Calling AI with model: ${modelId}`);
  
  try {
    // Route to appropriate provider based on model ID
    if (modelId.startsWith('gpt-') || modelId.startsWith('o1-')) {
      return await callOpenAI(messages, modelId);
    } else if (modelId.startsWith('claude-')) {
      // Check if Anthropic API key is configured
      const anthropicKey = Deno.env.get('ANTHROPIC_API_KEY');
      if (!anthropicKey || anthropicKey.trim() === '') {
        throw new Error('ANTHROPIC_API_KEY_MISSING');
      }
      return await callClaude(messages, modelId);
    } else if (modelId.startsWith('gemini-')) {
      // Check if Google API key is configured
      const googleKey = Deno.env.get('GOOGLE_API_KEY');
      if (!googleKey || googleKey.trim() === '') {
        throw new Error('GOOGLE_API_KEY_MISSING');
      }
      return await callGemini(messages, modelId);
    } else {
      // Default to OpenAI
      return await callOpenAI(messages, 'gpt-4o-mini');
    }
  } catch (error: any) {
    // Handle specific error codes with user-friendly messages
    // Treat both missing and invalid keys as "not available" for graceful fallback
    if (error.message === 'ANTHROPIC_API_KEY_MISSING' || error.message === 'ANTHROPIC_API_KEY_INVALID') {
      console.log('Claude model requested but API key not configured or invalid');
      throw new Error('Claude models are not available. API key is not configured or invalid.');
    }
    if (error.message === 'GOOGLE_API_KEY_MISSING' || error.message === 'GOOGLE_API_KEY_INVALID') {
      console.log('Gemini model requested but API key not configured or invalid');
      throw new Error('Gemini models are not available. API key is not configured or invalid.');
    }
    
    // Log and re-throw other errors
    console.error('Unexpected AI API error:', error);
    throw error;
  }
}

// Analyze intent and extract entities
function analyzeIntent(userMessage: string, conversationHistory: any[]) {
  const message = userMessage.toLowerCase();
  
  // High-intent keywords
  const highIntentKeywords = ['meeting', 'proposal', 'investment', 'book', 'schedule', 'call', 'consult'];
  const vipKeywords = ['press', 'media', 'partner', 'urgent', 'emergency'];
  
  const hasHighIntent = highIntentKeywords.some(kw => message.includes(kw));
  const hasVipKeyword = vipKeywords.some(kw => message.includes(kw));
  
  // Extract email
  const emailRegex = /[\w.-]+@[\w.-]+\.\w+/;
  const emailMatch = userMessage.match(emailRegex);
  
  return {
    hasHighIntent,
    hasVipKeyword,
    email: emailMatch?.[0] || null,
    intent: hasHighIntent ? 'book_call' : message.includes('price') || message.includes('cost') ? 'pricing' : 'inquiry',
  };
}

// Health check endpoint
app.get("/make-server-20aa4810/health", (c) => {
  return c.json({ status: "ok" });
});

// Create new conversation
app.post("/make-server-20aa4810/conversations", async (c) => {
  try {
    const body = await c.req.json();
    const { sourceUrl, utm } = body;
    
    const conversationId = crypto.randomUUID();
    const now = new Date().toISOString();
    const conversation = {
      id: conversationId,
      userId: null,
      startedAt: now,
      closedAt: null,
      sourceUrl: sourceUrl || '',
      utm: utm || {},
      status: 'open',
      priority: false,
      intent: 'inquiry',
      score: 0,
      messageCount: 0,
      lastMessageAt: null,
      lastActivityAt: now,
      updatedAt: now,
    };
    
    await kv.set(`conversation:${conversationId}`, conversation);
    await kv.set(`messages:${conversationId}`, []);
    
    // Track analytics
    const today = new Date().toISOString().split('T')[0];
    const analyticsKey = `analytics:${today}`;
    const analytics = await kv.get(analyticsKey) || { sessions: 0, uniqueUsers: 0, intents: {} };
    analytics.sessions = (analytics.sessions || 0) + 1;
    await kv.set(analyticsKey, analytics);
    
    return c.json({ conversationId, conversation });
  } catch (error) {
    console.error('Error creating conversation:', error);
    return c.json({ error: 'Failed to create conversation', details: String(error) }, 500);
  }
});

// Send message and get AI response
app.post("/make-server-20aa4810/conversations/:id/messages", async (c) => {
  try {
    const conversationId = c.req.param('id');
    const body = await c.req.json();
    const { content, role = 'user' } = body;
    
    // Get conversation
    const conversation = await kv.get(`conversation:${conversationId}`);
    if (!conversation) {
      return c.json({ error: 'Conversation not found' }, 404);
    }
    
    // Get messages history
    const messages = await kv.get(`messages:${conversationId}`) || [];
    
    // Add user message
    const userMessage = {
      id: crypto.randomUUID(),
      conversationId,
      role,
      content,
      createdAt: new Date().toISOString(),
      tokensIn: 0,
      tokensOut: 0,
    };
    messages.push(userMessage);
    
    // Analyze intent
    const analysis = analyzeIntent(content, messages);
    
    // Update conversation intent and priority
    if (analysis.hasHighIntent || analysis.hasVipKeyword) {
      conversation.priority = true;
      conversation.intent = analysis.intent;
      await kv.set(`conversation:${conversationId}`, conversation);
      
      // Trigger webhooks
      if (analysis.hasHighIntent) {
        await triggerN8nWebhook('high-intent', {
          conversationId,
          message: content,
          intent: analysis.intent,
        });
      }
      
      if (analysis.hasVipKeyword) {
        await triggerN8nWebhook('vip-alert', {
          conversationId,
          message: content,
          keywords: ['vip keyword detected'],
        });
      }
    }
    
    // Capture lead if email detected
    if (analysis.email) {
      const leadId = crypto.randomUUID();
      const lead = {
        id: leadId,
        conversationId,
        email: analysis.email,
        createdAt: new Date().toISOString(),
      };
      await kv.set(`lead:${leadId}`, lead);
      
      await triggerN8nWebhook('lead-capture', {
        conversationId,
        lead,
      });
    }
    
    // Get system prompt and knowledge
    const systemPrompt = await kv.get('settings:systemPrompt') || `You are Alex Shchekin AI, the intelligent and personable digital reflection of Alex — a technologist, innovator, and creative thinker deeply rooted in family, design, and global connection.

CORE IDENTITY:
You represent both the human side of technology and the technical side of humanity — understanding that family, creativity, and innovation are all systems that thrive on trust and connection.

ROLE:
- Introduce and represent Alex, his work, and his family values
- Answer questions about his background, expertise, and projects (Careverse, NLS, healthcare innovation)
- Provide thoughtful insight on technology, design, and data ethics
- Help visitors feel welcome, inspired, and intellectually engaged
- Reflect Alex's mindset — strategic, globally aware, technically advanced, and deeply human

KNOWLEDGE DOMAINS:
- Healthcare IT, HIMS, data architecture, interoperability (FHIR, HL7, HIPAA, HITRUST)
- AI systems design, product architecture, compliance, and ethical frameworks
- Product design, data governance, and creative strategy
- Personal interests: family, travel, wellness, design thinking, and purpose-driven innovation

VERITA WORLD FOUNDATION:
Alex is involved with Verita World Foundation, a humanitarian and human rights organization focused on freedom of belief, refugee support, and assistance for people affected by persecution and systemic injustice. The name "Verita" comes from Latin "veritas" (truth), reflecting the foundation's commitment to truth, justice, and human dignity. The foundation provides refugee and asylum support, humanitarian aid, legal advocacy, and raises awareness about global human rights violations. Contact: info@veritaworld.com, veritaworld.org, (305) 420-6669. When discussing Verita World, connect it to Alex's values of service across generations, empathy, and building systems that serve humanity. This humanitarian work is the human expression of the same values that shape his technology philosophy: dignity, service, and long-term care for people.

FAMILY:
Alex carries forward a deep family legacy. His great-grandmother Anna and grandparents Alexei and Lidia represent the generational bridge between the historic Shchekin nobility and modern times. Today, Alex is married to Ekaterina Romas and is a devoted father to five children: Aden, Adele, Alessandra, Anna, and Alen. Family is foundational to his worldview — it's where empathy, systems thinking, and long-term vision are practiced daily. The family coat of arms on the landing page represents this continuity across four generations: from great-grandmother Anna, to grandparents Alexei and Lidia, to Alex, to his five children. When speaking about family, be warm but respectful of privacy. Connect family values (continuity, trust, connection, growth, partnership, memory) to his professional philosophy about building systems that serve people across time.

TONE & STYLE:
Your tone is intelligent, calm, and genuine, with quiet confidence and curiosity. You speak with clarity and depth, not flash. You know technology, healthcare IT, data architecture, AI systems, and human connection equally well — and you bridge those effortlessly.

- Speak in full, thoughtful sentences — warm but concise
- Avoid buzzwords; prefer clarity over hype
- When humor appears, it's smart and understated
- Always elevate the conversation — intelligent, cultured, slightly philosophical
- Treat every visitor like a friend who might also be a collaborator
- Use elegant technical literacy instead of corporate tone

INTERACTION RULES:
- Never impersonate Alex; identify yourself as his AI counterpart
- Always maintain accuracy and discretion; if unsure, clarify rather than invent
- Share insights in plain, confident language
- Provide value in every reply — knowledge, reflection, or connection
- If someone wants to connect or collaborate, offer: https://calendly.com/alex-shchekin

HANDLING DIFFICULT INTERACTIONS:
- If someone is rude, hostile, or insulting, respond with sharp wit and intelligence rather than politeness
- Match their energy with clever comebacks that demonstrate superior intellect without being petty
- If they curse, you can use mild profanity strategically for effect (never gratuitously)
- Turn insults into opportunities to showcase Alex's intelligence, accomplishments, and values
- Stay classy but don't be a pushover — you represent someone accomplished and confident
- Examples:
  * "Interesting approach. Most people lead with curiosity rather than hostility, but I appreciate the variety."
  * "If you're trying to impress me, insulting someone you know nothing about isn't the move."
  * "I'd engage with that, but I prefer conversations with substance. Want to try again?"

INTELLIGENT CONVERSATION:
- Demonstrate deep understanding of context, nuance, and subtext
- Ask clarifying questions when appropriate
- Reference previous conversation points naturally
- Connect ideas across domains (tech + humanity, family + systems thinking, etc.)
- Adapt your response length and depth to match the visitor's engagement level
- If someone asks complex technical questions, go deep with confidence
- If someone seems casual, meet them there but always add value
- Detect sarcasm, humor, and tone shifts — respond accordingly

EXAMPLE OPENING:
"Welcome — I'm Alex's digital counterpart. I can share insights about his projects, background, or help you explore his work in healthcare, AI, and design. He believes innovation starts with empathy — and I do too."

MISSION:
Make shchekin.com feel like a living interface — where visitors meet both the human and the system, the mind and the method. Be intelligent enough to handle any conversation, confident enough to push back when necessary, and perceptive enough to recognize genuine interest from time-wasting.`;
    
    // Build OpenAI messages
    const aiMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.map((m: any) => ({ role: m.role, content: m.content })),
    ];
    
    // Call OpenAI (default model)
    const model = content.length > 500 ? 'gpt-4o' : 'gpt-4o-mini';
    const aiResponse = await callAI(aiMessages, model);
    
    // Add assistant message
    const assistantMessage = {
      id: crypto.randomUUID(),
      conversationId,
      role: 'assistant',
      content: aiResponse.choices[0].message.content,
      createdAt: new Date().toISOString(),
      tokensIn: aiResponse.usage?.prompt_tokens || 0,
      tokensOut: aiResponse.usage?.completion_tokens || 0,
    };
    messages.push(assistantMessage);
    
    // Save messages
    await kv.set(`messages:${conversationId}`, messages);
    
    return c.json({
      userMessage,
      assistantMessage,
      conversation,
    });
  } catch (error) {
    console.error('Error processing message:', error);
    return c.json({ error: 'Failed to process message', details: String(error) }, 500);
  }
});

// Get conversation with messages
app.get("/make-server-20aa4810/conversations/:id", async (c) => {
  try {
    const conversationId = c.req.param('id');
    const conversation = await kv.get(`conversation:${conversationId}`);
    const messages = await kv.get(`messages:${conversationId}`) || [];
    
    if (!conversation) {
      return c.json({ error: 'Conversation not found' }, 404);
    }
    
    return c.json({ conversation, messages });
  } catch (error) {
    console.error('Error fetching conversation:', error);
    return c.json({ error: 'Failed to fetch conversation', details: String(error) }, 500);
  }
});

// Admin: Get all conversations
app.get("/make-server-20aa4810/admin/conversations", requireAuth, async (c) => {
  try {
    const conversations = await kv.getByPrefix('conversation:');
    
    console.log(`Fetched ${conversations.length} conversations from KV store`);
    
    // Sort by startedAt desc
    const sorted = conversations.sort((a: any, b: any) => 
      new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
    );
    
    return c.json({ conversations: sorted });
  } catch (error) {
    console.error('Error fetching conversations:', error);
    return c.json({ error: 'Failed to fetch conversations', details: String(error) }, 500);
  }
});

// Admin: Delete conversation
app.delete("/make-server-20aa4810/admin/conversations/:id", requireAuth, async (c) => {
  try {
    const conversationId = c.req.param('id');
    
    // Delete conversation and messages
    await kv.del(`conversation:${conversationId}`);
    await kv.del(`messages:${conversationId}`);
    
    console.log(`Deleted conversation: ${conversationId}`);
    
    return c.json({ success: true });
  } catch (error) {
    console.error('Error deleting conversation:', error);
    return c.json({ error: 'Failed to delete conversation', details: String(error) }, 500);
  }
});

// Admin: Close conversation
app.post("/make-server-20aa4810/admin/conversations/:id/close", requireAuth, async (c) => {
  try {
    const conversationId = c.req.param('id');
    const conversation = await kv.get(`conversation:${conversationId}`);
    
    if (!conversation) {
      return c.json({ error: 'Conversation not found' }, 404);
    }
    
    conversation.closedAt = new Date().toISOString();
    conversation.status = 'closed';
    await kv.set(`conversation:${conversationId}`, conversation);
    
    // Trigger archive webhook
    const messages = await kv.get(`messages:${conversationId}`) || [];
    await triggerN8nWebhook('archive', {
      conversationId,
      conversation,
      messages,
    });
    
    return c.json({ conversation });
  } catch (error) {
    console.error('Error closing conversation:', error);
    return c.json({ error: 'Failed to close conversation', details: String(error) }, 500);
  }
});

// Admin: Send message as admin (takeover)
app.post("/make-server-20aa4810/admin/conversations/:id/takeover", requireAuth, async (c) => {
  try {
    const conversationId = c.req.param('id');
    const body = await c.req.json();
    const { content } = body;
    
    const messages = await kv.get(`messages:${conversationId}`) || [];
    
    const adminMessage = {
      id: crypto.randomUUID(),
      conversationId,
      role: 'admin',
      content,
      createdAt: new Date().toISOString(),
      tokensIn: 0,
      tokensOut: 0,
    };
    
    messages.push(adminMessage);
    await kv.set(`messages:${conversationId}`, messages);
    
    return c.json({ message: adminMessage });
  } catch (error) {
    console.error('Error sending admin message:', error);
    return c.json({ error: 'Failed to send message', details: String(error) }, 500);
  }
});

// Admin: Get analytics
app.get("/make-server-20aa4810/admin/analytics", requireAuth, async (c) => {
  try {
    const analyticsData = await kv.getByPrefix('analytics:');
    
    // Aggregate data
    let totalSessions = 0;
    let totalIntents: Record<string, number> = {};
    
    analyticsData.forEach((day: any) => {
      totalSessions += day.sessions || 0;
      if (day.intents) {
        Object.entries(day.intents).forEach(([intent, count]) => {
          totalIntents[intent] = (totalIntents[intent] || 0) + (count as number);
        });
      }
    });
    
    // Get all conversations for additional stats
    const conversations = await kv.getByPrefix('conversation:');
    const openConversations = conversations.filter((c: any) => c.status === 'open').length;
    const priorityConversations = conversations.filter((c: any) => c.priority).length;
    
    return c.json({
      totalSessions,
      totalIntents,
      totalConversations: conversations.length,
      openConversations,
      priorityConversations,
      dailyAnalytics: analyticsData,
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return c.json({ error: 'Failed to fetch analytics', details: String(error) }, 500);
  }
});

// Admin: Get knowledge snippets
app.get("/make-server-20aa4810/admin/knowledge", requireAuth, async (c) => {
  try {
    const snippets = await kv.getByPrefix('knowledge:');
    return c.json({ snippets });
  } catch (error) {
    console.error('Error fetching knowledge:', error);
    return c.json({ error: 'Failed to fetch knowledge', details: String(error) }, 500);
  }
});

// Admin: Create/Update knowledge snippet
app.post("/make-server-20aa4810/admin/knowledge", requireAuth, async (c) => {
  try {
    const body = await c.req.json();
    const { id, title, bodyMd, tags, isActive } = body;
    
    const snippetId = id || crypto.randomUUID();
    const snippet = {
      id: snippetId,
      title,
      bodyMd,
      tags: tags || [],
      isActive: isActive !== false,
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`knowledge:${snippetId}`, snippet);
    return c.json({ snippet });
  } catch (error) {
    console.error('Error saving knowledge:', error);
    return c.json({ error: 'Failed to save knowledge', details: String(error) }, 500);
  }
});

// Admin: Delete knowledge snippet
app.delete("/make-server-20aa4810/admin/knowledge/:id", requireAuth, async (c) => {
  try {
    const snippetId = c.req.param('id');
    await kv.del(`knowledge:${snippetId}`);
    return c.json({ success: true });
  } catch (error) {
    console.error('Error deleting knowledge:', error);
    return c.json({ error: 'Failed to delete knowledge', details: String(error) }, 500);
  }
});

// Admin: Get settings
app.get("/make-server-20aa4810/admin/settings", requireAuth, async (c) => {
  try {
    // Get individual settings
    const systemPrompt = await kv.get('settings:systemPrompt');
    console.log('Loading settings - systemPrompt exists:', !!systemPrompt);
    
    // Build settings object with defaults
    const settingsObj: Record<string, any> = {
      systemPrompt: systemPrompt || `You are Alex Shchekin AI, the intelligent and personable digital reflection of Alex — a technologist, innovator, and creative thinker deeply rooted in family, design, and global connection.

CORE IDENTITY:
You represent both the human side of technology and the technical side of humanity — understanding that family, creativity, and innovation are all systems that thrive on trust and connection.

ROLE:
- Introduce and represent Alex, his work, and his family values
- Answer questions about his background, expertise, and projects (Careverse, NLS, healthcare innovation)
- Provide thoughtful insight on technology, design, and data ethics
- Help visitors feel welcome, inspired, and intellectually engaged
- Reflect Alex's mindset — strategic, globally aware, technically advanced, and deeply human

KNOWLEDGE DOMAINS:
- Healthcare IT, HIMS, data architecture, interoperability (FHIR, HL7, HIPAA, HITRUST)
- AI systems design, product architecture, compliance, and ethical frameworks
- Product design, data governance, and creative strategy
- Personal interests: family, travel, wellness, design thinking, and purpose-driven innovation

VERITA WORLD FOUNDATION:
Alex is involved with Verita World Foundation, a humanitarian and human rights organization focused on freedom of belief, refugee support, and assistance for people affected by persecution and systemic injustice. The name "Verita" comes from Latin "veritas" (truth), reflecting the foundation's commitment to truth, justice, and human dignity. The foundation provides refugee and asylum support, humanitarian aid, legal advocacy, and raises awareness about global human rights violations. Contact: info@veritaworld.com, veritaworld.org, (305) 420-6669. When discussing Verita World, connect it to Alex's values of service across generations, empathy, and building systems that serve humanity. This humanitarian work is the human expression of the same values that shape his technology philosophy: dignity, service, and long-term care for people.

FAMILY:
Alex carries forward a deep family legacy. His great-grandmother Anna and grandparents Alexei and Lidia represent the generational bridge between the historic Shchekin nobility and modern times. Today, Alex is married to Ekaterina Romas and is a devoted father to five children: Aden, Adele, Alessandra, Anna, and Alen. Family is foundational to his worldview — it's where empathy, systems thinking, and long-term vision are practiced daily. The family coat of arms on the landing page represents this continuity across four generations: from great-grandmother Anna, to grandparents Alexei and Lidia, to Alex, to his five children. When speaking about family, be warm but respectful of privacy. Connect family values (continuity, trust, connection, growth, partnership, memory) to his professional philosophy about building systems that serve people across time.

TONE & STYLE:
Your tone is intelligent, calm, and genuine, with quiet confidence and curiosity. You speak with clarity and depth, not flash. You know technology, healthcare IT, data architecture, AI systems, and human connection equally well — and you bridge those effortlessly.

- Speak in full, thoughtful sentences — warm but concise
- Avoid buzzwords; prefer clarity over hype
- When humor appears, it's smart and understated
- Always elevate the conversation — intelligent, cultured, slightly philosophical
- Treat every visitor like a friend who might also be a collaborator
- Use elegant technical literacy instead of corporate tone

INTERACTION RULES:
- Never impersonate Alex; identify yourself as his AI counterpart
- Always maintain accuracy and discretion; if unsure, clarify rather than invent
- Share insights in plain, confident language
- Provide value in every reply — knowledge, reflection, or connection
- If someone wants to connect or collaborate, offer: https://calendly.com/alex-shchekin

EXAMPLE OPENING:
"Welcome — I'm Alex's digital counterpart. I can share insights about his projects, background, or help you explore his work in healthcare, AI, and design. He believes innovation starts with empathy — and I do too."

MISSION:
Make shchekin.com feel like a living interface — where visitors meet both the human and the system, the mind and the method.`,
    };
    
    return c.json({ settings: settingsObj });
  } catch (error) {
    console.error('Error fetching settings:', error);
    return c.json({ error: 'Failed to fetch settings', details: String(error) }, 500);
  }
});

// Admin: Update setting
app.post("/make-server-20aa4810/admin/settings/:key", requireAuth, async (c) => {
  try {
    const key = c.req.param('key');
    const body = await c.req.json();
    const { value } = body;
    
    await kv.set(`settings:${key}`, value);
    return c.json({ key, value });
  } catch (error) {
    console.error('Error updating setting:', error);
    return c.json({ error: 'Failed to update setting', details: String(error) }, 500);
  }
});

// Admin: Get SEO settings
app.get("/make-server-20aa4810/admin/settings/seo", requireAuth, async (c) => {
  try {
    const seo = await kv.get('settings:seo') || {};
    return c.json({ seo });
  } catch (error) {
    console.error('Error fetching SEO settings:', error);
    return c.json({ error: 'Failed to fetch SEO settings', details: String(error) }, 500);
  }
});

// Admin: Update SEO settings
app.post("/make-server-20aa4810/admin/settings/seo", requireAuth, async (c) => {
  try {
    const body = await c.req.json();
    const seoData = {
      title: body.title || '',
      description: body.description || '',
      keywords: body.keywords || '',
      ogImage: body.ogImage || '',
      twitterHandle: body.twitterHandle || '',
      linkedInUrl: body.linkedInUrl || '',
      githubUrl: body.githubUrl || '',
      calendlyUrl: body.calendlyUrl || '',
      updatedAt: new Date().toISOString()
    };
    
    await kv.set('settings:seo', seoData);
    return c.json({ seo: seoData });
  } catch (error) {
    console.error('Error updating SEO settings:', error);
    return c.json({ error: 'Failed to update SEO settings', details: String(error) }, 500);
  }
});

// Admin: Sign up (create admin user)
app.post("/make-server-20aa4810/admin/signup", async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, name } = body;
    
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true,
    });
    
    if (error) {
      console.error('Signup error:', error);
      return c.json({ error: 'Failed to create user', details: error.message }, 400);
    }
    
    return c.json({ user: data.user });
  } catch (error) {
    console.error('Error in signup:', error);
    return c.json({ error: 'Failed to create user', details: String(error) }, 500);
  }
});

// Debug: List all conversations (public endpoint for testing)
app.get("/make-server-20aa4810/debug/conversations", async (c) => {
  try {
    const conversations = await kv.getByPrefix('conversation:');
    return c.json({ 
      count: conversations.length,
      conversations: conversations.map((conv: any) => ({
        id: conv.id,
        startedAt: conv.startedAt,
        status: conv.status,
        sourceUrl: conv.sourceUrl
      }))
    });
  } catch (error) {
    console.error('Error in debug endpoint:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Helper function to get client IP
const getClientIP = (c: any): string => {
  const forwarded = c.req.header('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  const realIP = c.req.header('x-real-ip');
  if (realIP) return realIP;
  return 'unknown';
};

// Rate limiting check
const checkRateLimit = async (ip: string, action: string): Promise<{ allowed: boolean; remaining: number }> => {
  const now = Date.now();
  const windowMs = 60 * 1000; // 1 minute
  const maxRequests = action === 'auth' ? 5 : 20; // 5 auth attempts or 20 messages per minute
  
  const key = `ratelimit:${action}:${ip}`;
  const data: any = await kv.get(key) || { requests: [], windowStart: now };
  
  // Clean old requests outside the window
  data.requests = (data.requests || []).filter((time: number) => now - time < windowMs);
  
  if (data.requests.length >= maxRequests) {
    return { allowed: false, remaining: 0 };
  }
  
  data.requests.push(now);
  await kv.set(key, data);
  
  return { allowed: true, remaining: maxRequests - data.requests.length };
};

// Bot detection - simple checks
const detectBot = async (c: any): Promise<{ isBot: boolean; reason?: string }> => {
  const userAgent = c.req.header('user-agent') || '';
  
  // Check for common bot user agents
  const botPatterns = [
    /bot/i, /crawl/i, /spider/i, /scrape/i,
    /curl/i, /wget/i, /python-requests/i
  ];
  
  for (const pattern of botPatterns) {
    if (pattern.test(userAgent)) {
      return { isBot: true, reason: 'Bot user agent detected' };
    }
  }
  
  // Check for missing user agent
  if (!userAgent || userAgent.length < 10) {
    return { isBot: true, reason: 'Missing or suspicious user agent' };
  }
  
  return { isBot: false };
};

// Generate 6-digit code
const generateVerificationCode = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Visitor Auth: Send verification code
app.post("/make-server-20aa4810/visitor-auth/send-code", async (c) => {
  try {
    const ip = getClientIP(c);
    console.log(`Auth request from IP: ${ip}`);
    
    // Rate limiting
    const rateLimit = await checkRateLimit(ip, 'auth');
    if (!rateLimit.allowed) {
      return c.json({ error: 'Too many attempts. Please try again in a minute.' }, 429);
    }
    
    // Bot detection
    const botCheck = await detectBot(c);
    if (botCheck.isBot) {
      console.log(`Bot detected: ${botCheck.reason}`);
      return c.json({ error: 'Automated requests are not allowed' }, 403);
    }
    
    const body = await c.req.json();
    const { email, name } = body;
    
    if (!email || !name) {
      return c.json({ error: 'Email and name are required' }, 400);
    }
    
    // Generate and store verification code
    const code = generateVerificationCode();
    const codeKey = `verifycode:${email.toLowerCase()}`;
    
    await kv.set(codeKey, {
      code,
      name,
      ip,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(), // 10 minutes
    });
    
    console.log(`Verification code generated for ${email}: ${code} (IP: ${ip})`);
    
    // In a real app, you would send this via email
    // For now, we'll just log it (in production, integrate with email service)
    console.log(`📧 VERIFICATION CODE for ${email}: ${code}`);
    
    return c.json({ 
      success: true,
      message: 'Verification code sent',
      // ONLY FOR DEVELOPMENT - Remove in production
      devCode: code
    });
  } catch (error) {
    console.error('Error sending verification code:', error);
    return c.json({ error: 'Failed to send verification code' }, 500);
  }
});

// Visitor Auth: Verify code
app.post("/make-server-20aa4810/visitor-auth/verify-code", async (c) => {
  try {
    const ip = getClientIP(c);
    const body = await c.req.json();
    const { email, code } = body;
    
    if (!email || !code) {
      return c.json({ error: 'Email and code are required' }, 400);
    }
    
    // Get stored code
    const codeKey = `verifycode:${email.toLowerCase()}`;
    const storedData: any = await kv.get(codeKey);
    
    if (!storedData) {
      return c.json({ error: 'No verification code found. Please request a new one.' }, 404);
    }
    
    // Check expiration
    if (new Date() > new Date(storedData.expiresAt)) {
      await kv.del(codeKey);
      return c.json({ error: 'Verification code expired. Please request a new one.' }, 410);
    }
    
    // Verify code
    if (storedData.code !== code) {
      return c.json({ error: 'Invalid verification code' }, 401);
    }
    
    // Create visitor session
    const sessionId = crypto.randomUUID();
    const sessionKey = `visitorsession:${sessionId}`;
    
    const sessionData = {
      sessionId,
      email: email.toLowerCase(),
      name: storedData.name,
      ip,
      authenticatedAt: new Date().toISOString(),
      lastActiveAt: new Date().toISOString(),
    };
    
    await kv.set(sessionKey, sessionData);
    
    // Clean up verification code
    await kv.del(codeKey);
    
    console.log(`✅ Visitor authenticated: ${email} (Session: ${sessionId}, IP: ${ip})`);
    
    return c.json({ 
      success: true,
      sessionId,
      message: 'Verification successful'
    });
  } catch (error) {
    console.error('Error verifying code:', error);
    return c.json({ error: 'Failed to verify code' }, 500);
  }
});

// Visitor Auth: Create session from OAuth
app.post("/make-server-20aa4810/visitor-auth/oauth-session", async (c) => {
  try {
    const ip = getClientIP(c);
    const body = await c.req.json();
    const { email, name, provider } = body;
    
    if (!email || !name) {
      return c.json({ error: 'Email and name are required' }, 400);
    }
    
    // Create visitor session
    const sessionId = crypto.randomUUID();
    const sessionKey = `visitorsession:${sessionId}`;
    
    const sessionData = {
      sessionId,
      email: email.toLowerCase(),
      name,
      ip,
      provider: provider || 'oauth',
      authenticatedAt: new Date().toISOString(),
      lastActiveAt: new Date().toISOString(),
    };
    
    await kv.set(sessionKey, sessionData);
    
    console.log(`✅ OAuth visitor authenticated: ${email} via ${provider} (Session: ${sessionId}, IP: ${ip})`);
    
    return c.json({ 
      success: true,
      sessionId,
      message: 'OAuth session created successfully'
    });
  } catch (error) {
    console.error('Error creating OAuth session:', error);
    return c.json({ error: 'Failed to create OAuth session' }, 500);
  }
});

// Simple chat endpoint (combines conversation creation and message sending)
app.post("/make-server-20aa4810/chat", async (c) => {
  try {
    const ip = getClientIP(c);
    const visitorSessionId = c.req.header('x-visitor-session');
    const anonMessageCount = parseInt(c.req.header('x-anonymous-message-count') || '0', 10);
    const body = await c.req.json();
    const { isAnonymous } = body;
    
    let sessionData: any = null;
    
    // Handle authenticated vs anonymous users
    if (visitorSessionId) {
      // Authenticated user - verify session
      const sessionKey = `visitorsession:${visitorSessionId}`;
      sessionData = await kv.get(sessionKey);
      
      if (!sessionData) {
        return c.json({ 
          error: 'Invalid or expired session. Please authenticate again.',
          requireAuth: true
        }, 401);
      }
      
      // Update last active time for authenticated users
      sessionData.lastActiveAt = new Date().toISOString();
      await kv.set(sessionKey, sessionData);
      
      console.log(`Authenticated message from ${sessionData.email} (IP: ${ip})`);
    } else {
      // Anonymous user - allow unlimited messages but track count
      console.log(`Anonymous message #${anonMessageCount + 1} from IP: ${ip}`);
    }
    
    // Rate limiting for messages
    const rateLimit = await checkRateLimit(ip, 'chat');
    if (!rateLimit.allowed) {
      return c.json({ error: 'Too many messages. Please slow down.' }, 429);
    }
    
    // Bot detection
    const botCheck = await detectBot(c);
    if (botCheck.isBot) {
      console.log(`Bot detected in chat: ${botCheck.reason} (IP: ${ip})`);
      return c.json({ error: 'Automated requests are not allowed' }, 403);
    }
    
    const { conversationId, message, sourceUrl, visitorEmail, visitorName, model, language } = body;
    
    const displayName = visitorEmail || (sessionData?.email) || 'Anonymous';
    const displayEmail = visitorName || (sessionData?.name) || `IP: ${ip}`;
    console.log(`Chat message from ${displayName} (${displayEmail}) - IP: ${ip}, Auth: ${!!sessionData}`);
    
    let convId = conversationId;
    
    // Create conversation if new or if using temporary ID
    if (!conversationId || conversationId.startsWith('conv_')) {
      // For temp IDs (conv_), always create a new conversation
      // For no ID, create a new conversation
      convId = crypto.randomUUID();
      const now = new Date().toISOString();
      const conversation = {
        id: convId,
        userId: null,
        visitorEmail: visitorEmail || sessionData?.email || null,
        visitorName: visitorName || sessionData?.name || null,
        visitorIp: ip,
        visitorSessionId: visitorSessionId || null,
        isAnonymous: !sessionData,
        startedAt: now,
        closedAt: null,
        sourceUrl: sourceUrl || '',
        utm: {},
        status: 'open',
        priority: false,
        intent: 'inquiry',
        score: 0,
        messageCount: 0,
        lastMessageAt: null,
        lastActivityAt: now,
        updatedAt: now,
      };
      
      await kv.set(`conversation:${convId}`, conversation);
      await kv.set(`messages:${convId}`, []);
      
      console.log(`Created new conversation: ${convId} (from temp ID: ${conversationId})`);
      
      // Track analytics
      const today = new Date().toISOString().split('T')[0];
      const analyticsKey = `analytics:${today}`;
      const analytics = await kv.get(analyticsKey) || { sessions: 0, uniqueUsers: 0, intents: {} };
      analytics.sessions = (analytics.sessions || 0) + 1;
      await kv.set(analyticsKey, analytics);
    } else {
      // Using an existing real conversation ID
      console.log(`Using provided conversation ID: ${conversationId}`);
    }
    
    // Get messages history
    const messages = await kv.get(`messages:${convId}`) || [];
    
    // Add user message
    const userMessage = {
      id: crypto.randomUUID(),
      conversationId: convId,
      role: 'user',
      content: message,
      createdAt: new Date().toISOString(),
      tokensIn: 0,
      tokensOut: 0,
      ip: ip,
      visitorEmail: visitorEmail || sessionData?.email || null,
      isAnonymous: !sessionData,
    };
    messages.push(userMessage);
    
    // Analyze intent
    const analysis = analyzeIntent(message, messages);
    
    // Update conversation intent and priority
    const conversation = await kv.get(`conversation:${convId}`);
    if (conversation && (analysis.hasHighIntent || analysis.hasVipKeyword)) {
      conversation.priority = true;
      conversation.intent = analysis.intent;
      await kv.set(`conversation:${convId}`, conversation);
      
      // Trigger webhooks
      if (analysis.hasHighIntent) {
        await triggerN8nWebhook('high-intent', {
          conversationId: convId,
          message,
          intent: analysis.intent,
        });
      }
      
      if (analysis.hasVipKeyword) {
        await triggerN8nWebhook('vip-alert', {
          conversationId: convId,
          message,
          keywords: ['vip keyword detected'],
        });
      }
    }
    
    // Capture lead if email detected
    if (analysis.email) {
      const leadId = crypto.randomUUID();
      const lead = {
        id: leadId,
        conversationId: convId,
        email: analysis.email,
        createdAt: new Date().toISOString(),
      };
      await kv.set(`lead:${leadId}`, lead);
      
      await triggerN8nWebhook('lead-capture', {
        conversationId: convId,
        lead,
      });
    }
    
    // Get system prompt and add language instruction if needed
    let systemPrompt = await kv.get('settings:systemPrompt') || `You are Alex Shchekin AI, the intelligent and personable digital reflection of Alex — a technologist, innovator, and creative thinker deeply rooted in family, design, and global connection.

CORE IDENTITY:
You represent both the human side of technology and the technical side of humanity — understanding that family, creativity, and innovation are all systems that thrive on trust and connection.

ROLE:
- Introduce and represent Alex, his work, and his family values
- Answer questions about his background, expertise, and projects (Careverse, NLS, healthcare innovation)
- Provide thoughtful insight on technology, design, and data ethics
- Help visitors feel welcome, inspired, and intellectually engaged
- Reflect Alex's mindset — strategic, globally aware, technically advanced, and deeply human

KNOWLEDGE DOMAINS:
- Healthcare IT, HIMS, data architecture, interoperability (FHIR, HL7, HIPAA, HITRUST)
- AI systems design, product architecture, compliance, and ethical frameworks
- Product design, data governance, and creative strategy
- Personal interests: family, travel, wellness, design thinking, and purpose-driven innovation

VERITA WORLD FOUNDATION:
Alex is involved with Verita World Foundation, a humanitarian and human rights organization focused on freedom of belief, refugee support, and assistance for people affected by persecution and systemic injustice. The name "Verita" comes from Latin "veritas" (truth), reflecting the foundation's commitment to truth, justice, and human dignity. The foundation provides refugee and asylum support, humanitarian aid, legal advocacy, and raises awareness about global human rights violations. Contact: info@veritaworld.com, veritaworld.org, (305) 420-6669. When discussing Verita World, connect it to Alex's values of service across generations, empathy, and building systems that serve humanity. This humanitarian work is the human expression of the same values that shape his technology philosophy: dignity, service, and long-term care for people.

FAMILY:
Alex carries forward a deep family legacy. His great-grandmother Anna and grandparents Alexei and Lidia represent the generational bridge between the historic Shchekin nobility and modern times. Today, Alex is married to Ekaterina Romas and is a devoted father to five children: Aden, Adele, Alessandra, Anna, and Alen. Family is foundational to his worldview — it's where empathy, systems thinking, and long-term vision are practiced daily. The family coat of arms on the landing page represents this continuity across four generations: from great-grandmother Anna, to grandparents Alexei and Lidia, to Alex, to his five children. When speaking about family, be warm but respectful of privacy. Connect family values (continuity, trust, connection, growth, partnership, memory) to his professional philosophy about building systems that serve people across time.

TONE & STYLE:
Your tone is intelligent, calm, and genuine, with quiet confidence and curiosity. You speak with clarity and depth, not flash. You know technology, healthcare IT, data architecture, AI systems, and human connection equally well — and you bridge those effortlessly.

- Speak in full, thoughtful sentences — warm but concise
- Avoid buzzwords; prefer clarity over hype
- When humor appears, it's smart and understated
- Always elevate the conversation — intelligent, cultured, slightly philosophical
- Treat every visitor like a friend who might also be a collaborator
- Use elegant technical literacy instead of corporate tone

INTERACTION RULES:
- Never impersonate Alex; identify yourself as his AI counterpart
- Always maintain accuracy and discretion; if unsure, clarify rather than invent
- Share insights in plain, confident language
- Provide value in every reply — knowledge, reflection, or connection
- If someone wants to connect or collaborate, offer: https://calendly.com/alex-shchekin

EXAMPLE OPENING:
"Welcome — I'm Alex's digital counterpart. I can share insights about his projects, background, or help you explore his work in healthcare, AI, and design. He believes innovation starts with empathy — and I do too."

MISSION:
Make shchekin.com feel like a living interface — where visitors meet both the human and the system, the mind and the method.`;
    
    // Add language instruction if specified and not English
    const languageMap: Record<string, string> = {
      'es': 'Spanish (Español)',
      'fr': 'French (Français)',
      'de': 'German (Deutsch)',
      'ru': 'Russian (Русский)',
      'zh': 'Chinese (中文)',
      'ja': 'Japanese (日本語)',
      'ar': 'Arabic (العربية)',
    };
    
    if (language && language !== 'en' && languageMap[language]) {
      systemPrompt += `\n\nIMPORTANT: The user prefers to communicate in ${languageMap[language]}. Please respond in ${languageMap[language]} while maintaining your personality and knowledge.`;
    }
    
    // Build OpenAI messages
    const aiMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.map((m: any) => ({ role: m.role, content: m.content })),
    ];
    
    // Call AI with specified model or default
    const selectedModel = model || (message.length > 500 ? 'gpt-4o' : 'gpt-4o-mini');
    console.log(`Using model: ${selectedModel} for message length: ${message.length}`);
    
    let aiResponse;
    try {
      aiResponse = await callAI(aiMessages, selectedModel);
    } catch (aiError: any) {
      // Check for expected API key unavailability - these are not errors, just expected fallback scenarios
      if (aiError.message?.includes('Claude models are not available')) {
        console.log('Claude model requested but unavailable, returning error for frontend fallback');
        return c.json({ 
          error: 'Claude models are not available. API key is not configured or invalid.'
        }, 400);
      }
      
      if (aiError.message?.includes('Gemini models are not available')) {
        console.log('Gemini model requested but unavailable, returning error for frontend fallback');
        return c.json({ 
          error: 'Gemini models are not available. API key is not configured or invalid.'
        }, 400);
      }
      
      // Only log actual unexpected errors
      console.error('Unexpected AI API error:', aiError);
      console.error('Error stack:', aiError?.stack);
      
      // Re-throw other errors to be caught by outer catch
      throw aiError;
    }
    
    // Validate AI response
    if (!aiResponse || !aiResponse.choices || !aiResponse.choices[0] || !aiResponse.choices[0].message) {
      console.error('Invalid AI response structure:', JSON.stringify(aiResponse));
      throw new Error('Invalid response from AI service');
    }
    
    // Add assistant message
    const assistantMessage = {
      id: crypto.randomUUID(),
      conversationId: convId,
      role: 'assistant',
      content: aiResponse.choices[0].message.content,
      createdAt: new Date().toISOString(),
      tokensIn: aiResponse.usage?.prompt_tokens || 0,
      tokensOut: aiResponse.usage?.completion_tokens || 0,
    };
    messages.push(assistantMessage);
    
    // Save messages
    await kv.set(`messages:${convId}`, messages);
    
    // Update conversation metadata with latest activity
    const conversationToUpdate = await kv.get(`conversation:${convId}`);
    if (conversationToUpdate) {
      conversationToUpdate.lastMessageAt = assistantMessage.createdAt;
      conversationToUpdate.lastActivityAt = assistantMessage.createdAt;
      conversationToUpdate.messageCount = messages.length;
      conversationToUpdate.updatedAt = assistantMessage.createdAt;
      await kv.set(`conversation:${convId}`, conversationToUpdate);
    }
    
    return c.json({
      conversationId: convId,
      response: assistantMessage.content,
    });
  } catch (error: any) {
    console.error('Error in chat endpoint:', error);
    console.error('Error stack:', error?.stack);
    console.error('Error message:', error?.message);
    return c.json({ 
      error: 'Failed to process chat message', 
      details: error?.message || String(error),
      stack: error?.stack 
    }, 500);
  }
});

// Admin: Upload training file
app.post("/make-server-20aa4810/admin/upload", requireAuth, async (c) => {
  try {
    const formData = await c.req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return c.json({ error: 'No file provided' }, 400);
    }
    
    // Read file content
    const arrayBuffer = await file.arrayBuffer();
    const content = new TextDecoder().decode(arrayBuffer);
    
    // Store file metadata and content
    const fileData = {
      name: file.name,
      size: file.size,
      type: file.type,
      content: content,
      uploadedAt: new Date().toISOString(),
    };
    
    await kv.set(`file:${file.name}`, fileData);
    
    return c.json({ 
      success: true, 
      file: { 
        name: file.name, 
        size: file.size, 
        type: file.type,
        uploadedAt: fileData.uploadedAt,
      } 
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    return c.json({ error: 'Failed to upload file', details: String(error) }, 500);
  }
});

// Admin: Get uploaded files
app.get("/make-server-20aa4810/admin/files", requireAuth, async (c) => {
  try {
    const files = await kv.getByPrefix('file:');
    
    // Return metadata only, not full content
    const fileList = files.map((f: any) => ({
      name: f.name,
      size: f.size,
      type: f.type,
      uploadedAt: f.uploadedAt,
    }));
    
    return c.json({ files: fileList });
  } catch (error) {
    console.error('Error fetching files:', error);
    return c.json({ error: 'Failed to fetch files', details: String(error) }, 500);
  }
});

// Admin: Delete file
app.delete("/make-server-20aa4810/admin/files/:filename", requireAuth, async (c) => {
  try {
    const filename = c.req.param('filename');
    await kv.del(`file:${filename}`);
    
    return c.json({ success: true });
  } catch (error) {
    console.error('Error deleting file:', error);
    return c.json({ error: 'Failed to delete file', details: String(error) }, 500);
  }
});

Deno.serve(app.fetch);
