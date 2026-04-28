# How to Make All AI Models Work

## ✅ Current Status

Your system already has all three API keys configured:
- ✅ **OPENAI_API_KEY** - For GPT-4o, GPT-4o Mini
- ✅ **ANTHROPIC_API_KEY** - For Claude 3.5 Sonnet, Claude 3.5 Haiku
- ✅ **GOOGLE_API_KEY** - For Gemini 1.5 Pro, Gemini 1.5 Flash

## 🧪 Quick Test (2 Minutes)

### Method 1: Use the Model Tester (Easiest)

1. **Navigate to Admin Dashboard**
   - Go to: `https://yoursite.com/#admin`
   - Click **"Model Test"** tab in the sidebar

2. **Test All Models at Once**
   - Click **"Test All Models"** button
   - Wait 10-20 seconds for all tests to complete
   - Review results:
     - ✅ Green checkmark = Model working
     - ❌ Red X = API key issue
     - Response time shown in milliseconds

3. **Test Individual Models**
   - Click any individual model button to test one at a time
   - Review the full response and error details

### Method 2: Use the Chat Interface

1. **Open the Main Chat**
   - Go to homepage or press **⌘K** to open shortcuts

2. **Select a Model**
   - Click the model selector (default shows "GPT-4o Mini")
   - Choose any of the 6 models:
     - **OpenAI**: GPT-4o, GPT-4o Mini
     - **Anthropic**: Claude 3.5 Sonnet, Claude 3.5 Haiku  
     - **Google**: Gemini 1.5 Pro, Gemini 1.5 Flash

3. **Send a Test Message**
   - Type any message: "Hello, can you introduce yourself?"
   - If it works: You'll get a response from that model ✅
   - If it fails: You'll see an error message about the API key

## 🔑 Troubleshooting API Keys

If any model shows an error, the API key might be invalid or expired.

### Check OpenAI API Key
1. Go to: https://platform.openai.com/api-keys
2. Verify your key is active and has credits
3. If needed, generate a new key
4. Key format: `sk-proj-...` or `sk-...`

### Check Anthropic API Key
1. Go to: https://console.anthropic.com/settings/keys
2. Verify your key is active
3. If needed, generate a new key
4. Key format: `sk-ant-...`

### Check Google API Key
1. Go to: https://makersuite.google.com/app/apikey
2. OR: https://console.cloud.google.com/apis/credentials
3. Verify your key has access to "Generative Language API"
4. If needed, generate a new key
5. Key format: `AIza...` (39 characters)

## 🔄 How to Update API Keys

If you need to update any API key:

1. **Contact Your Developer** or use the Supabase dashboard
2. The keys are stored as environment variables:
   - `OPENAI_API_KEY`
   - `ANTHROPIC_API_KEY`
   - `GOOGLE_API_KEY`

3. After updating, refresh your browser and test again

## 📊 Model Comparison

| Provider | Model | Best For | Speed | Cost |
|----------|-------|----------|-------|------|
| **OpenAI** | GPT-4o | Complex tasks, reasoning | Fast | $$$ |
| **OpenAI** | GPT-4o Mini | Quick responses, simple tasks | Fastest | $ |
| **Anthropic** | Claude 3.5 Sonnet | Long documents, analysis | Medium | $$$ |
| **Anthropic** | Claude 3.5 Haiku | Speed + intelligence balance | Fast | $$ |
| **Google** | Gemini 1.5 Pro | Large context, multimodal | Medium | $$ |
| **Google** | Gemini 1.5 Flash | Fast responses, simple tasks | Fastest | $ |

## 🎯 Expected Results

### All Working ✅
```
GPT-4o: ✅ 1,234ms
GPT-4o Mini: ✅ 892ms
Claude 3.5 Sonnet: ✅ 2,103ms
Claude 3.5 Haiku: ✅ 1,456ms
Gemini 1.5 Pro: ✅ 1,789ms
Gemini 1.5 Flash: ✅ 945ms
```

### Some Not Working ⚠️
```
GPT-4o: ✅ 1,234ms
GPT-4o Mini: ✅ 892ms
Claude 3.5 Sonnet: ❌ Error: API key invalid
Claude 3.5 Haiku: ❌ Error: API key invalid
Gemini 1.5 Pro: ❌ Error: API key invalid
Gemini 1.5 Flash: ❌ Error: API key invalid
```

If you see errors, follow the troubleshooting steps above to verify your API keys.

## 🚀 Quick Start

**Right now, to verify everything works:**

1. Go to `/#admin`
2. Click "Model Test"
3. Click "Test All Models"
4. Wait 15 seconds
5. See which models show ✅ or ❌

That's it! The system will tell you exactly which models are working and which need attention.

## 💡 Pro Tips

- **Default Fallback**: If a model fails, the system automatically falls back to GPT-4o-mini
- **Keyboard Shortcut**: Press **⌘K** to quickly change models
- **Cost Savings**: Use Mini/Haiku/Flash models for simple tasks
- **Best Quality**: Use GPT-4o, Claude Sonnet, or Gemini Pro for complex analysis
- **Test Regularly**: API keys can expire or run out of credits

## 📞 Need Help?

If models still aren't working after checking API keys:
1. Check the browser console (F12) for error messages
2. Check if API keys have sufficient credits/quota
3. Verify the keys have proper permissions enabled
4. Contact your API provider support

---

**Last Updated**: November 9, 2025
