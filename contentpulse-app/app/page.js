'use client';

import { useState } from 'react';
import { X, Facebook, Linkedin, FileText, ChevronRight, Sparkles, Clock, Check, RefreshCw, Plus, Minus, Globe, Target, Palette, Loader2, BookOpen } from 'lucide-react';
import SuggestionCard from '@/src/components/SuggestionCard';

const tones = [
  { id: 'professional', label: 'Professional', icon: '📊', description: 'Authoritative, data-driven, industry expert voice' },
  { id: 'casual', label: 'Casual & Friendly', icon: '👋', description: 'Approachable, conversational, relatable' },
  { id: 'bold', label: 'Bold & Provocative', icon: '🔥', description: 'Contrarian takes, challenges status quo' },
  { id: 'educational', label: 'Educational', icon: '📚', description: 'Teaching-focused, step-by-step, helpful' },
  { id: 'witty', label: 'Witty & Sharp', icon: '✨', description: 'Clever wordplay, memorable one-liners' },
];

const industries = [
  'Technology & SaaS', 'Healthcare & Wellness', 'Finance & Fintech', 
  'E-commerce & Retail', 'Manufacturing & Logistics', 'Real Estate',
  'Education & EdTech', 'Marketing & Creative', 'Legal & Consulting',
  'Energy & Sustainability'
];

const channelList = [
  { key: 'twitter', Icon: X, label: 'X (Twitter)', unit: 'posts/day', max: 10 },
  { key: 'facebook', Icon: Facebook, label: 'Facebook', unit: 'posts/day', max: 5 },
  { key: 'linkedin', Icon: Linkedin, label: 'LinkedIn', unit: 'posts/day', max: 5 },
  { key: 'blog', Icon: FileText, label: 'Blog', unit: 'posts/week', max: 7 }
];

const channelIcons = { twitter: X, facebook: Facebook, linkedin: Linkedin, blog: FileText };
const channelLabels = { twitter: 'X', facebook: 'Facebook', linkedin: 'LinkedIn', blog: 'Blog' };

export default function ContentPulse() {
  const [step, setStep] = useState(1);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [expandedCard, setExpandedCard] = useState(null);
  const [expandedSources, setExpandedSources] = useState({});
  const [userDrafts, setUserDrafts] = useState({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStatus, setGenerationStatus] = useState('');
  const [suggestions, setSuggestions] = useState({});
  const [websiteAnalysis, setWebsiteAnalysis] = useState({});
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [addedUrls, setAddedUrls] = useState([]);
  const [isAnalyzingUrl, setIsAnalyzingUrl] = useState(false);
  const [error, setError] = useState(null);
  
  const [config, setConfig] = useState({
    industry: '',
    niche: '',
    channels: {
      twitter: { enabled: false, postsPerDay: 3 },
      facebook: { enabled: false, postsPerDay: 1 },
      linkedin: { enabled: false, postsPerDay: 2 },
      blog: { enabled: false, postsPerWeek: 2 }
    },
    topicality: 50,
    tone: 'professional',
    brandContext: '',
  });

  const updateChannel = (channel, field, value) => {
    setConfig(prev => ({
      ...prev,
      channels: { ...prev.channels, [channel]: { ...prev.channels[channel], [field]: value } }
    }));
  };

  // API call through our serverless function
  const callClaudeAPI = async (messages, useWebSearch = false) => {
    const response = await fetch('/api/claude', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, useWebSearch })
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || `API error: ${response.status}`);
    }

    const data = await response.json();
    return data.text || '';
  };

  const parseJSON = (text) => {
    try {
      const match = text.match(/\[[\s\S]*\]/) || text.match(/\{[\s\S]*\}/);
      return match ? JSON.parse(match[0]) : null;
    } catch { return null; }
  };

  const analyzeWebsite = async (url) => {
    if (!url.trim()) return;
    setIsAnalyzingUrl(true);
    setError(null);
    try {
      const text = await callClaudeAPI([{
        role: 'user',
        content: `Analyze this website/company: ${url}\n\nReturn ONLY JSON: {"overview":"...","targetAudience":"...","brandVoice":"...","differentiators":"...","contentThemes":["..."]}`
      }], true);
      const analysis = parseJSON(text);
      if (analysis) {
        setWebsiteAnalysis(prev => ({ ...prev, [url]: analysis }));
        setAddedUrls(prev => [...prev, url]);
        setWebsiteUrl('');
      }
    } catch (err) { 
      setError('Failed to analyze website: ' + err.message); 
    }
    setIsAnalyzingUrl(false);
  };

  const generateContentIdeas = async () => {
    setIsGenerating(true);
    setError(null);
    setGenerationStatus('Analyzing industry...');
    
    const enabledChannels = Object.entries(config.channels)
      .filter(([_, v]) => v.enabled)
      .map(([k, v]) => ({ channel: k, count: k === 'blog' ? v.postsPerWeek : v.postsPerDay }));

    const brandContext = Object.entries(websiteAnalysis)
      .map(([url, d]) => `${url}: ${d.overview}`)
      .join(' | ');
    
    const toneDesc = tones.find(t => t.id === config.tone)?.description || '';
    
    const channelSpecs = {
      twitter: { name: 'X/Twitter', format: '280 chars max, punchy' },
      facebook: { name: 'Facebook', format: '1-3 paragraphs, story-driven' },
      linkedin: { name: 'LinkedIn', format: 'Professional thought leadership' },
      blog: { name: 'Blog', format: 'Long-form SEO guides' }
    };

    try {
      setGenerationStatus('Searching trends...');
      const trendText = await callClaudeAPI([{ 
        role: 'user', 
        content: `Search latest trends in ${config.industry}${config.niche ? ', ' + config.niche : ''}. Return JSON array: [{"topic":"...","sourceUrl":"...","sourceName":"..."}]` 
      }], true);
      const trends = parseJSON(trendText) || [];
      
      const allSuggestions = {};
      
      for (const { channel, count } of enabledChannels) {
        setGenerationStatus(`Generating ${channelSpecs[channel].name}...`);
        const text = await callClaudeAPI([{
          role: 'user',
          content: `Create ${count} content ideas for ${channelSpecs[channel].name}.
Industry: ${config.industry}, Niche: ${config.niche || 'General'}, Tone: ${toneDesc}
${brandContext ? 'Brand: ' + brandContext : ''}
Trends: ${JSON.stringify(trends.slice(0,3))}
Format: ${channelSpecs[channel].format}

Return ONLY JSON array with objects having: topic, hook, fullContent, angle, whyItWorks, sources [{name,url,snippet}], suggestedHashtags, bestTimeToPost, engagementPotential ("high"/"medium"/"viral"), callToAction`
        }], true);
        
        const items = parseJSON(text);
        if (items?.length) {
          allSuggestions[channel] = items.map((s, i) => ({ ...s, id: `${channel}-${i}-${Date.now()}` }));
        }
      }
      
      setSuggestions(allSuggestions);
      setShowSuggestions(true);
    } catch (err) { 
      setError('Generation failed: ' + err.message); 
    }
    
    setIsGenerating(false);
    setGenerationStatus('');
  };

  const regenerateSingleIdea = async (channel, index) => {
    const toneDesc = tones.find(t => t.id === config.tone)?.description || '';
    try {
      const text = await callClaudeAPI([{
        role: 'user',
        content: `Generate ONE fresh content idea for ${channel}. Industry: ${config.industry}, Tone: ${toneDesc}. Search for fresh angle. Return JSON: {topic,hook,fullContent,angle,whyItWorks,sources,suggestedHashtags,bestTimeToPost,engagementPotential,callToAction}`
      }], true);
      const idea = parseJSON(text);
      if (idea) {
        idea.id = `${channel}-${index}-${Date.now()}`;
        setSuggestions(prev => ({ 
          ...prev, 
          [channel]: prev[channel].map((s, i) => i === index ? idea : s) 
        }));
      }
    } catch (err) { 
      console.error(err); 
    }
  };

  // Step 1: Industry & Niche
  const renderStep1 = () => (
    <div className="step-content max-w-[680px]">
      <div className="mb-10">
        <span className="font-serif text-6xl font-normal text-accent opacity-30 leading-none block mb-2">01</span>
        <h2 className="font-serif text-4xl font-medium mb-2">Define Your Territory</h2>
        <p className="text-base text-text-secondary">What world does your content live in?</p>
      </div>
      
      <div className="mb-8">
        <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-secondary mb-3">
          <Globe size={16} />Industry
        </label>
        <div className="flex flex-wrap gap-2">
          {industries.map(ind => (
            <button 
              key={ind} 
              className={`px-4 py-2.5 rounded-md text-sm transition-all ${
                config.industry === ind 
                  ? 'bg-accent/15 border-accent text-accent border' 
                  : 'bg-bg-surface border-border text-text-secondary border hover:bg-bg-elevated hover:border-text-muted'
              }`}
              onClick={() => setConfig(p => ({ ...p, industry: ind }))}
            >
              {ind}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-8">
        <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-secondary mb-3">
          <Target size={16} />Your Specific Niche
        </label>
        <input 
          type="text" 
          className="w-full px-4 py-3.5 bg-bg-surface border border-border rounded-lg text-text-primary text-[15px] focus:outline-none focus:border-accent focus:shadow-[0_0_0_3px_rgba(249,115,22,0.15)] placeholder:text-text-muted"
          placeholder="e.g., B2B warehouse automation for mid-market retailers" 
          value={config.niche} 
          onChange={(e) => setConfig(p => ({ ...p, niche: e.target.value }))} 
        />
        <span className="text-sm text-text-muted mt-2 block">The more specific, the better</span>
      </div>

      <button 
        className="inline-flex items-center gap-2 px-7 py-3.5 bg-accent rounded-lg text-white text-[15px] font-semibold mt-6 hover:bg-accent-dim transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        onClick={() => setStep(2)} 
        disabled={!config.industry}
      >
        Continue <ChevronRight size={20} />
      </button>
    </div>
  );

  // Step 2: Channels
  const renderStep2 = () => (
    <div className="step-content max-w-[680px]">
      <div className="mb-10">
        <span className="font-serif text-6xl font-normal text-accent opacity-30 leading-none block mb-2">02</span>
        <h2 className="font-serif text-4xl font-medium mb-2">Choose Your Channels</h2>
        <p className="text-base text-text-secondary">Where does your audience hang out?</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {channelList.map(ch => (
          <div 
            key={ch.key} 
            className={`bg-bg-surface border rounded-xl p-5 transition-all ${
              config.channels[ch.key].enabled 
                ? 'border-accent shadow-[0_0_30px_rgba(249,115,22,0.15)]' 
                : 'border-border'
            }`}
          >
            <div 
              className="flex items-center gap-3 cursor-pointer"
              onClick={() => updateChannel(ch.key, 'enabled', !config.channels[ch.key].enabled)}
            >
              <ch.Icon size={24} className={config.channels[ch.key].enabled ? 'text-accent' : 'text-text-secondary'} />
              <span className="flex-1 font-medium">{ch.label}</span>
              <div className={`toggle ${config.channels[ch.key].enabled ? 'on' : ''}`}>
                <div className="toggle-knob" />
              </div>
            </div>
            
            {config.channels[ch.key].enabled && (
              <div className="mt-4 pt-4 border-t border-border-subtle flex items-center justify-between">
                <span className="text-sm text-text-muted">{ch.unit}</span>
                <div className="flex items-center gap-3">
                  <button 
                    className="w-8 h-8 flex items-center justify-center bg-bg-elevated border border-border rounded-md text-text-secondary hover:border-accent hover:text-accent transition-colors"
                    onClick={() => updateChannel(ch.key, ch.key === 'blog' ? 'postsPerWeek' : 'postsPerDay', Math.max(1, config.channels[ch.key][ch.key === 'blog' ? 'postsPerWeek' : 'postsPerDay'] - 1))}
                  >
                    <Minus size={16} />
                  </button>
                  <span className="text-lg font-semibold text-accent min-w-[24px] text-center">
                    {config.channels[ch.key][ch.key === 'blog' ? 'postsPerWeek' : 'postsPerDay']}
                  </span>
                  <button 
                    className="w-8 h-8 flex items-center justify-center bg-bg-elevated border border-border rounded-md text-text-secondary hover:border-accent hover:text-accent transition-colors"
                    onClick={() => updateChannel(ch.key, ch.key === 'blog' ? 'postsPerWeek' : 'postsPerDay', Math.min(ch.max, config.channels[ch.key][ch.key === 'blog' ? 'postsPerWeek' : 'postsPerDay'] + 1))}
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex gap-3 mt-8">
        <button className="px-6 py-3.5 bg-transparent border border-border rounded-lg text-text-secondary text-[15px] hover:bg-bg-elevated transition-colors" onClick={() => setStep(1)}>Back</button>
        <button 
          className="inline-flex items-center gap-2 px-7 py-3.5 bg-accent rounded-lg text-white text-[15px] font-semibold hover:bg-accent-dim transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          onClick={() => setStep(3)} 
          disabled={!Object.values(config.channels).some(c => c.enabled)}
        >
          Continue <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );

  // Step 3: Tone & Freshness
  const renderStep3 = () => (
    <div className="step-content max-w-[680px]">
      <div className="mb-10">
        <span className="font-serif text-6xl font-normal text-accent opacity-30 leading-none block mb-2">03</span>
        <h2 className="font-serif text-4xl font-medium mb-2">Set the Vibe</h2>
        <p className="text-base text-text-secondary">How should your content feel?</p>
      </div>

      <div className="mb-8">
        <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-secondary mb-3">
          <Palette size={16} />Brand Tone
        </label>
        <div className="flex flex-col gap-2.5">
          {tones.map(t => (
            <button 
              key={t.id} 
              className={`flex items-center gap-3 px-4 py-3.5 rounded-lg text-left transition-all ${
                config.tone === t.id 
                  ? 'bg-accent/15 border-accent text-text-primary border' 
                  : 'bg-bg-surface border-border text-text-secondary border hover:bg-bg-elevated'
              }`}
              onClick={() => setConfig(p => ({ ...p, tone: t.id }))}
            >
              <span className="text-xl">{t.icon}</span>
              <div className="flex flex-col gap-0.5">
                <span className="font-medium">{t.label}</span>
                <span className={`text-xs ${config.tone === t.id ? 'text-text-secondary' : 'text-text-muted'}`}>{t.description}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="mb-8">
        <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-secondary mb-3">
          <Clock size={16} />Content Freshness
        </label>
        <div className="flex items-center gap-4">
          <span className="text-sm text-text-muted min-w-[90px]">Evergreen</span>
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={config.topicality} 
            onChange={(e) => setConfig(p => ({ ...p, topicality: +e.target.value }))} 
            className="slider flex-1"
          />
          <span className="text-sm text-text-muted min-w-[90px] text-right">Breaking News</span>
        </div>
        <div className="mt-4 p-3 bg-bg-surface rounded-lg text-sm text-text-secondary">
          {config.topicality < 33 ? "📚 Timeless content that stays relevant" : 
           config.topicality < 66 ? "⚡ Mix of trending & foundational" : 
           "🔥 Breaking news focus"}
        </div>
      </div>

      <div className="flex gap-3 mt-8">
        <button className="px-6 py-3.5 bg-transparent border border-border rounded-lg text-text-secondary text-[15px] hover:bg-bg-elevated transition-colors" onClick={() => setStep(2)}>Back</button>
        <button className="inline-flex items-center gap-2 px-7 py-3.5 bg-accent rounded-lg text-white text-[15px] font-semibold hover:bg-accent-dim transition-colors" onClick={() => setStep(4)}>
          Continue <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );

  // Step 4: Brand Context
  const renderStep4 = () => (
    <div className="step-content max-w-[680px]">
      <div className="mb-10">
        <span className="font-serif text-6xl font-normal text-accent opacity-30 leading-none block mb-2">04</span>
        <h2 className="font-serif text-4xl font-medium mb-2">Teach the AI Your Brand</h2>
        <p className="text-base text-text-secondary">Optional: Add context for smarter suggestions</p>
      </div>

      <div className="mb-8">
        <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-secondary mb-3">
          <Globe size={16} />Website URLs to analyze
        </label>
        <div className="flex gap-2">
          <input 
            type="text" 
            className="flex-1 px-4 py-3.5 bg-bg-surface border border-border rounded-lg text-text-primary text-[15px] focus:outline-none focus:border-accent focus:shadow-[0_0_0_3px_rgba(249,115,22,0.15)] placeholder:text-text-muted"
            placeholder="https://yourcompany.com" 
            value={websiteUrl} 
            onChange={(e) => setWebsiteUrl(e.target.value)} 
            onKeyDown={(e) => e.key === 'Enter' && analyzeWebsite(websiteUrl)} 
          />
          <button 
            className="w-12 bg-bg-elevated border border-border rounded-lg text-text-secondary flex items-center justify-center hover:bg-accent hover:border-accent hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => analyzeWebsite(websiteUrl)} 
            disabled={isAnalyzingUrl || !websiteUrl.trim()}
          >
            {isAnalyzingUrl ? <Loader2 size={18} className="spinning" /> : <Plus size={18} />}
          </button>
        </div>
        
        {addedUrls.length > 0 && (
          <div className="mt-4 flex flex-col gap-3">
            {addedUrls.map(url => (
              <div key={url} className="bg-bg-surface border border-border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Check size={14} className="text-green-500" />
                  <span className="text-sm text-accent break-all">{url}</span>
                </div>
                {websiteAnalysis[url] && (
                  <div className="text-sm text-text-secondary leading-relaxed">
                    <p><strong className="text-text-primary">Overview:</strong> {websiteAnalysis[url].overview}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mb-8">
        <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-secondary mb-3">
          <BookOpen size={16} />Additional Context (optional)
        </label>
        <textarea 
          className="w-full px-4 py-3.5 bg-bg-surface border border-border rounded-lg text-text-primary text-[15px] min-h-[100px] resize-y leading-relaxed focus:outline-none focus:border-accent focus:shadow-[0_0_0_3px_rgba(249,115,22,0.15)] placeholder:text-text-muted"
          placeholder="Brand guidelines, personas, messaging..." 
          value={config.brandContext} 
          onChange={(e) => setConfig(p => ({ ...p, brandContext: e.target.value }))} 
          rows={4} 
        />
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded-lg mb-4 text-sm">
          {error}
        </div>
      )}

      <div className="flex gap-3 mt-8">
        <button className="px-6 py-3.5 bg-transparent border border-border rounded-lg text-text-secondary text-[15px] hover:bg-bg-elevated transition-colors" onClick={() => setStep(3)}>Back</button>
        <button 
          className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-gradient-to-r from-accent to-red-600 rounded-lg text-white text-[15px] font-semibold min-w-[280px] hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed"
          onClick={generateContentIdeas} 
          disabled={isGenerating}
        >
          {isGenerating ? (
            <><Loader2 size={20} className="spinning" />{generationStatus}</>
          ) : (
            <><Sparkles size={20} />Generate Content Ideas</>
          )}
        </button>
      </div>
    </div>
  );

  // Suggestions View
  const renderSuggestions = () => {
    const enabled = Object.entries(config.channels).filter(([_, v]) => v.enabled).map(([k]) => k);

    return (
      <div className="min-h-screen p-8 md:p-12 bg-bg-deep">
        <div className="flex items-start justify-between mb-10 pb-6 border-b border-border-subtle">
          <div>
            <h1 className="font-serif text-3xl font-medium">Your Content Board</h1>
            <p className="text-sm text-text-muted mt-1">
              {config.industry} • {tones.find(t => t.id === config.tone)?.label} tone
            </p>
          </div>
          <button 
            className="flex items-center gap-2 px-4 py-2.5 bg-bg-surface border border-border rounded-md text-text-secondary text-sm hover:border-accent hover:text-accent transition-colors disabled:opacity-60"
            onClick={generateContentIdeas} 
            disabled={isGenerating}
          >
            {isGenerating ? <Loader2 size={16} className="spinning" /> : <RefreshCw size={16} />} 
            Refresh All
          </button>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded-lg mb-6 text-sm">
            {error}
          </div>
        )}

        <div 
          className="grid gap-6 items-start"
          style={{ gridTemplateColumns: `repeat(${enabled.length}, 1fr)` }}
        >
          {enabled.map(ch => {
            const Icon = channelIcons[ch];
            const items = suggestions[ch] || [];
            const count = ch === 'blog' ? config.channels[ch].postsPerWeek : config.channels[ch].postsPerDay;

            return (
              <div key={ch} className="bg-bg-surface border border-border-subtle rounded-xl overflow-hidden">
                <div className="flex items-center gap-2.5 px-5 py-4 bg-bg-elevated border-b border-border-subtle">
                  <Icon size={18} className="text-accent" />
                  <span className="flex-1 font-semibold text-sm">{channelLabels[ch]}</span>
                  <span className="text-xs text-text-muted px-2 py-1 bg-bg-surface rounded">
                    {count} {ch === 'blog' ? '/week' : '/day'}
                  </span>
                </div>
                <div className="p-4 flex flex-col gap-4">
                  {items.length > 0 ? (
                    items.map((s, i) => (
                      <SuggestionCard 
                        key={s.id} 
                        suggestion={s} 
                        channel={ch} 
                        index={i} 
                        onRegenerate={regenerateSingleIdea}
                        userDrafts={userDrafts}
                        setUserDrafts={setUserDrafts}
                        expandedCard={expandedCard}
                        setExpandedCard={setExpandedCard}
                        expandedSources={expandedSources}
                        setExpandedSources={setExpandedSources}
                      />
                    ))
                  ) : (
                    <div className="flex flex-col items-center py-10 text-text-muted gap-3">
                      <Loader2 size={24} className="spinning" />
                      <p>Generating...</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div>
      {!showSuggestions ? (
        <div className="min-h-screen flex">
          {/* Sidebar */}
          <aside className="w-[280px] bg-bg-surface border-r border-border-subtle p-8 pt-12 fixed h-screen flex-col hidden md:flex">
            <h1 className="font-serif text-2xl font-semibold mb-2 bg-gradient-to-r from-text-primary to-accent bg-clip-text text-transparent">
              ContentPulse
            </h1>
            <p className="text-sm text-text-muted mb-12">AI-powered idea curation</p>
            
            <nav className="flex-1">
              {[
                { n: 1, t: 'Territory', d: 'Industry & niche' },
                { n: 2, t: 'Channels', d: 'Where to post' },
                { n: 3, t: 'Vibe', d: 'Tone & freshness' },
                { n: 4, t: 'Context', d: 'Brand knowledge' }
              ].map(s => (
                <div 
                  key={s.n} 
                  className={`flex items-start gap-4 py-4 relative ${
                    s.n < 4 ? 'after:content-[""] after:absolute after:left-[15px] after:top-12 after:w-px after:h-[calc(100%-32px)]' : ''
                  } ${step > s.n || step === s.n ? 'after:bg-accent' : 'after:bg-border'}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 transition-all ${
                    step === s.n 
                      ? 'border-2 border-accent text-accent bg-bg-elevated shadow-[0_0_20px_rgba(249,115,22,0.15)]' 
                      : step > s.n 
                        ? 'bg-accent border-2 border-accent text-bg-deep' 
                        : 'bg-bg-elevated border-2 border-border text-text-muted'
                  }`}>
                    {step > s.n ? <Check size={16} /> : s.n}
                  </div>
                  <div>
                    <h4 className={`text-sm font-medium mb-0.5 ${step >= s.n ? 'text-text-primary' : 'text-text-muted'}`}>{s.t}</h4>
                    <p className="text-xs text-text-muted">{s.d}</p>
                  </div>
                </div>
              ))}
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1 md:ml-[280px] p-8 md:p-16 bg-gradient-to-br from-accent/[0.03] to-transparent">
            {step === 1 && renderStep1()}
            {step === 2 && renderStep2()}
            {step === 3 && renderStep3()}
            {step === 4 && renderStep4()}
          </main>
        </div>
      ) : (
        renderSuggestions()
      )}
    </div>
  );
}
