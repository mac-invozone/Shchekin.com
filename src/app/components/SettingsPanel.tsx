import { useState, useEffect, useRef } from 'react';
import { Save, Settings as SettingsIcon, Loader2, Upload, Mic, File, Trash2, StopCircle } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface SettingsPanelProps {
  accessToken?: string;
}

export function SettingsPanel({ accessToken }: SettingsPanelProps) {
  const [systemPrompt, setSystemPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<Array<{ name: string; size: number; type: string; uploadedAt: string }>>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  
  // SEO and Social Links
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [seoKeywords, setSeoKeywords] = useState('');
  const [ogImage, setOgImage] = useState('');
  const [twitterHandle, setTwitterHandle] = useState('');
  const [linkedInUrl, setLinkedInUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [calendlyUrl, setCalendlyUrl] = useState('');
  const [isSavingSEO, setIsSavingSEO] = useState(false);
  const [seoSaveMessage, setSeoSaveMessage] = useState('');

  useEffect(() => {
    console.log('Settings mounted with token:', !!accessToken);
    loadSettings();
    loadUploadedFiles();
    loadSEOSettings();
  }, [accessToken]);

  const loadUploadedFiles = async () => {
    try {
      const headers: Record<string, string> = {
        'Authorization': `Bearer ${accessToken || publicAnonKey}`
      };
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-20aa4810/admin/files`,
        { headers }
      );

      if (response.ok) {
        const data = await response.json();
        setUploadedFiles(data.files || []);
      }
    } catch (error) {
      console.error('Failed to load uploaded files:', error);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    
    try {
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append('file', file);

        const headers: Record<string, string> = {
          'Authorization': `Bearer ${accessToken || publicAnonKey}`
        };

        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-20aa4810/admin/upload`,
          {
            method: 'POST',
            headers,
            body: formData,
          }
        );

        if (!response.ok) {
          throw new Error(`Failed to upload ${file.name}`);
        }
      }

      setSaveMessage('Files uploaded successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
      await loadUploadedFiles();
    } catch (error) {
      console.error('File upload error:', error);
      setSaveMessage('Failed to upload files');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDeleteFile = async (fileName: string) => {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken || publicAnonKey}`
      };

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-20aa4810/admin/files/${encodeURIComponent(fileName)}`,
        {
          method: 'DELETE',
          headers,
        }
      );

      if (response.ok) {
        setSaveMessage('File deleted successfully!');
        setTimeout(() => setSaveMessage(''), 3000);
        await loadUploadedFiles();
      } else {
        throw new Error('Failed to delete file');
      }
    } catch (error) {
      console.error('File deletion error:', error);
      setSaveMessage('Failed to delete file');
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setAudioBlob(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Failed to start recording:', error);
      setSaveMessage('Failed to access microphone');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const uploadVoiceNote = async () => {
    if (!audioBlob) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      const fileName = `voice-note-${Date.now()}.webm`;
      formData.append('file', audioBlob, fileName);

      const headers: Record<string, string> = {
        'Authorization': `Bearer ${accessToken || publicAnonKey}`
      };

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-20aa4810/admin/upload`,
        {
          method: 'POST',
          headers,
          body: formData,
        }
      );

      if (response.ok) {
        setSaveMessage('Voice note uploaded successfully!');
        setTimeout(() => setSaveMessage(''), 3000);
        setAudioBlob(null);
        await loadUploadedFiles();
      } else {
        throw new Error('Failed to upload voice note');
      }
    } catch (error) {
      console.error('Voice upload error:', error);
      setSaveMessage('Failed to upload voice note');
    } finally {
      setIsUploading(false);
    }
  };

  const loadSettings = async () => {
    try {
      const headers: Record<string, string> = {
        'Authorization': `Bearer ${accessToken || publicAnonKey}`,
        'Content-Type': 'application/json'
      };
      
      console.log('Loading settings with auth:', !!accessToken);
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-20aa4810/admin/settings`,
        { headers }
      );

      const data = await response.json();
      console.log('Settings response:', { ok: response.ok, status: response.status, hasSettings: !!data.settings });
      
      if (response.ok && data.settings) {
        setSystemPrompt(data.settings.systemPrompt || '');
      } else {
        console.error('Failed to load settings:', data);
        setSaveMessage('Failed to load settings. Please check console for details.');
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
      setSaveMessage('Error loading settings. Please check console for details.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveMessage('');

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken || publicAnonKey}`
      };
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-20aa4810/admin/settings/systemPrompt`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({ value: systemPrompt }),
        }
      );

      if (response.ok) {
        setSaveMessage('Settings saved successfully!');
        setTimeout(() => setSaveMessage(''), 3000);
      } else {
        setSaveMessage('Failed to save settings');
      }
    } catch (error) {
      console.error('Failed to save settings:', error);
      setSaveMessage('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const loadSEOSettings = async () => {
    try {
      const headers: Record<string, string> = {
        'Authorization': `Bearer ${accessToken || publicAnonKey}`
      };
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-20aa4810/admin/settings/seo`,
        { headers }
      );

      if (response.ok) {
        const data = await response.json();
        if (data.seo) {
          setSeoTitle(data.seo.title || '');
          setSeoDescription(data.seo.description || '');
          setSeoKeywords(data.seo.keywords || '');
          setOgImage(data.seo.ogImage || '');
          setTwitterHandle(data.seo.twitterHandle || '');
          setLinkedInUrl(data.seo.linkedInUrl || '');
          setGithubUrl(data.seo.githubUrl || '');
          setCalendlyUrl(data.seo.calendlyUrl || '');
        }
      }
    } catch (error) {
      console.error('Failed to load SEO settings:', error);
    }
  };

  const handleSaveSEO = async () => {
    setIsSavingSEO(true);
    setSeoSaveMessage('');

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken || publicAnonKey}`
      };
      
      const seoData = {
        title: seoTitle,
        description: seoDescription,
        keywords: seoKeywords,
        ogImage,
        twitterHandle,
        linkedInUrl,
        githubUrl,
        calendlyUrl
      };
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-20aa4810/admin/settings/seo`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify(seoData),
        }
      );

      if (response.ok) {
        setSeoSaveMessage('SEO & Social settings saved successfully!');
        setTimeout(() => setSeoSaveMessage(''), 3000);
      } else {
        setSeoSaveMessage('Failed to save SEO settings');
      }
    } catch (error) {
      console.error('Failed to save SEO settings:', error);
      setSeoSaveMessage('Failed to save SEO settings');
    } finally {
      setIsSavingSEO(false);
    }
  };

  const defaultPrompt = `You are Alex Shchekin AI, the intelligent and personable digital reflection of Alex — a technologist, innovator, and creative thinker deeply rooted in family, design, and global connection.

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

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-12 text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-gray-400" />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <SettingsIcon className="w-6 h-6 text-gray-700" />
          <div>
            <h2>Agent Settings</h2>
            <p className="text-sm text-gray-600 mt-1">
              Configure how the AI agent behaves and responds to visitors
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* System Prompt */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-gray-700">
              System Prompt
            </label>
            <button
              onClick={() => setSystemPrompt(defaultPrompt)}
              className="text-sm text-blue-600 hover:underline"
            >
              Reset to default
            </button>
          </div>
          <p className="text-sm text-gray-600 mb-3">
            This prompt defines the AI's personality, knowledge, and behavior. Changes take effect immediately.
          </p>
          <textarea
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
            rows={16}
            placeholder="Enter the system prompt..."
          />
        </div>

        {/* Save Button */}
        <div className="flex items-center gap-4">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Save Changes
              </>
            )}
          </button>

          {saveMessage && (
            <span className={`text-sm ${
              saveMessage.includes('success') ? 'text-green-600' : 'text-red-600'
            }`}>
              {saveMessage}
            </span>
          )}
        </div>

        {/* Training Files & Voice Notes */}
        <div className="pt-6 border-t border-gray-200">
          <h3 className="mb-4">Training Materials</h3>
          <p className="text-sm text-gray-600 mb-4">
            Upload documents, PDFs, or voice notes to enhance the AI's knowledge about your work, projects, and expertise.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {/* File Upload */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-blue-500 transition-colors">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.txt,.md"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="w-full flex flex-col items-center gap-3 text-gray-600 hover:text-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Upload className="w-8 h-8" />
                <div className="text-center">
                  <p className="font-medium">Upload Documents</p>
                  <p className="text-sm text-gray-500 mt-1">
                    PDF, DOC, TXT, or MD files
                  </p>
                </div>
              </button>
            </div>

            {/* Voice Recording */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-blue-500 transition-colors">
              <div className="flex flex-col items-center gap-3">
                {!isRecording && !audioBlob && (
                  <button
                    onClick={startRecording}
                    disabled={isUploading}
                    className="w-full flex flex-col items-center gap-3 text-gray-600 hover:text-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Mic className="w-8 h-8" />
                    <div className="text-center">
                      <p className="font-medium">Record Voice Note</p>
                      <p className="text-sm text-gray-500 mt-1">
                        Share insights verbally
                      </p>
                    </div>
                  </button>
                )}
                
                {isRecording && (
                  <button
                    onClick={stopRecording}
                    className="w-full flex flex-col items-center gap-3 text-red-600 hover:text-red-700"
                  >
                    <div className="relative">
                      <StopCircle className="w-8 h-8 animate-pulse" />
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                    </div>
                    <div className="text-center">
                      <p className="font-medium">Recording...</p>
                      <p className="text-sm text-gray-500 mt-1">
                        Click to stop
                      </p>
                    </div>
                  </button>
                )}
                
                {audioBlob && (
                  <div className="w-full space-y-3">
                    <div className="flex items-center justify-center gap-2 text-green-600">
                      <Mic className="w-6 h-6" />
                      <p className="font-medium">Recording ready</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={uploadVoiceNote}
                        disabled={isUploading}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm"
                      >
                        Upload
                      </button>
                      <button
                        onClick={() => setAudioBlob(null)}
                        className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 text-sm"
                      >
                        Discard
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Uploaded Files List */}
          {uploadedFiles.length > 0 && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-sm font-medium text-gray-900 mb-3">Uploaded Files</h4>
              <div className="space-y-2">
                {uploadedFiles.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <File className="w-5 h-5 text-gray-400 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {file.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {(file.size / 1024).toFixed(1)} KB • {new Date(file.uploadedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteFile(file.name)}
                      className="flex-shrink-0 p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete file"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Additional Settings Placeholders */}
        <div className="pt-6 border-t border-gray-200">
          <h3 className="mb-4">AI Configuration</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">AI Model</p>
                <p className="text-sm text-gray-600 mt-1">
                  Currently using GPT-4o-mini (switches to GPT-4o for long messages)
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">Response Speed</p>
                <p className="text-sm text-gray-600 mt-1">
                  Optimized for fast responses with streaming enabled
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">Lead Capture</p>
                <p className="text-sm text-gray-600 mt-1">
                  Automatically detects emails and triggers n8n webhooks
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* SEO & Social Links */}
        <div className="pt-6 border-t border-gray-200">
          <h3 className="mb-4">SEO & Social Links</h3>
          <p className="text-sm text-gray-600 mb-4">
            Configure your site's SEO metadata and social media profiles
          </p>
          
          <div className="space-y-4">
            {/* SEO Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                SEO Title
              </label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Alex Shchekin - Healthcare IT & AI Innovation"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* SEO Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                SEO Description
              </label>
              <textarea
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="Technologist and innovator specializing in healthcare IT, AI systems, and data architecture..."
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* SEO Keywords */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                SEO Keywords (comma-separated)
              </label>
              <input
                type="text"
                value={seoKeywords}
                onChange={(e) => setSeoKeywords(e.target.value)}
                placeholder="healthcare IT, AI systems, FHIR, HL7, data architecture, product design"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* OG Image */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Open Graph Image URL
              </label>
              <input
                type="url"
                value={ogImage}
                onChange={(e) => setOgImage(e.target.value)}
                placeholder="https://shchekin.com/og-image.jpg"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Social Links */}
            <div className="pt-4 border-t border-gray-200">
              <h4 className="text-sm font-medium text-gray-900 mb-3">Social Media Links</h4>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-sm text-gray-700 mb-1">
                    Twitter/X Handle
                  </label>
                  <input
                    type="text"
                    value={twitterHandle}
                    onChange={(e) => setTwitterHandle(e.target.value)}
                    placeholder="@alexshchekin"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-700 mb-1">
                    LinkedIn URL
                  </label>
                  <input
                    type="url"
                    value={linkedInUrl}
                    onChange={(e) => setLinkedInUrl(e.target.value)}
                    placeholder="https://linkedin.com/in/alexshchekin"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-700 mb-1">
                    GitHub URL
                  </label>
                  <input
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/alexshchekin"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-700 mb-1">
                    Calendly URL
                  </label>
                  <input
                    type="url"
                    value={calendlyUrl}
                    onChange={(e) => setCalendlyUrl(e.target.value)}
                    placeholder="https://calendly.com/alex-shchekin"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Save SEO Button */}
            <div className="flex items-center gap-4 pt-4">
              <button
                onClick={handleSaveSEO}
                disabled={isSavingSEO}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                {isSavingSEO ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Save SEO & Social
                  </>
                )}
              </button>

              {seoSaveMessage && (
                <span className={`text-sm ${
                  seoSaveMessage.includes('success') ? 'text-green-600' : 'text-red-600'
                }`}>
                  {seoSaveMessage}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* n8n Webhooks Info */}
        <div className="pt-6 border-t border-gray-200">
          <h3 className="mb-4">n8n Webhook Configuration</h3>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-900 mb-2">
              Configure these environment variables to enable n8n integrations:
            </p>
            <ul className="text-sm text-blue-800 space-y-1 ml-4">
              <li>• <code className="bg-blue-100 px-1 rounded">N8N_WEBHOOK_LEAD_CAPTURE</code> - Triggered when email detected</li>
              <li>• <code className="bg-blue-100 px-1 rounded">N8N_WEBHOOK_HIGH_INTENT</code> - Triggered for booking/meeting requests</li>
              <li>• <code className="bg-blue-100 px-1 rounded">N8N_WEBHOOK_ARCHIVE</code> - Triggered when conversation closes</li>
              <li>• <code className="bg-blue-100 px-1 rounded">N8N_WEBHOOK_VIP_ALERT</code> - Triggered for VIP keywords</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
