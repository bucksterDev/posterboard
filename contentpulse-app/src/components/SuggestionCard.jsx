'use client';

import { useState } from 'react';
import { TrendingUp, Clock, Zap, Link2, ChevronDown, ExternalLink, AlertCircle, FileText, Edit3, RefreshCw, Check, Loader2 } from 'lucide-react';

export default function SuggestionCard({ 
  suggestion, 
  channel, 
  index, 
  onRegenerate, 
  userDrafts, 
  setUserDrafts, 
  expandedCard, 
  setExpandedCard, 
  expandedSources, 
  setExpandedSources 
}) {
  const [isRegenerating, setIsRegenerating] = useState(false);
  
  const isExpanded = expandedCard === suggestion.id;
  const sourcesExpanded = expandedSources[suggestion.id];
  const draft = userDrafts[suggestion.id] || '';

  const handleCardClick = () => {
    setExpandedCard(isExpanded ? null : suggestion.id);
  };

  const toggleSources = (e) => {
    e.stopPropagation();
    setExpandedSources(prev => ({ ...prev, [suggestion.id]: !prev[suggestion.id] }));
  };

  const updateDraft = (value) => {
    setUserDrafts(prev => ({ ...prev, [suggestion.id]: value }));
  };

  const handleRegenerate = async (e) => {
    e.stopPropagation();
    setIsRegenerating(true);
    await onRegenerate(channel, index);
    setIsRegenerating(false);
  };

  return (
    <div 
      className={`bg-bg-elevated border rounded-lg p-4 cursor-pointer transition-all duration-200 hover:border-accent hover:-translate-y-0.5 hover:shadow-lg ${isExpanded ? 'border-accent shadow-[0_0_30px_rgba(249,115,22,0.15)]' : 'border-border'}`}
      onClick={handleCardClick}
    >
      {/* Card Top */}
      <div className="flex gap-2 mb-3 flex-wrap">
        <span className={`flex items-center gap-1 text-xs px-2 py-1 rounded ${
          suggestion.engagementPotential === 'high' || suggestion.engagementPotential === 'viral' 
            ? 'bg-green-500/15 text-green-500' 
            : 'bg-yellow-500/15 text-yellow-500'
        }`}>
          <TrendingUp size={12} />
          {suggestion.engagementPotential} potential
        </span>
        {suggestion.bestTimeToPost && (
          <span className="flex items-center gap-1 text-xs px-2 py-1 rounded bg-bg-surface text-text-muted">
            <Clock size={12} />
            {suggestion.bestTimeToPost}
          </span>
        )}
      </div>
      
      {/* Topic & Hook */}
      <h4 className="text-xs font-semibold uppercase tracking-wider text-accent mb-2">{suggestion.topic}</h4>
      <p className="font-serif text-[15px] leading-relaxed text-text-primary italic mb-3">"{suggestion.hook}"</p>
      
      {/* Angle */}
      <div className="mb-2">
        <span className="inline-flex items-center gap-1 text-xs text-text-secondary">
          <Zap size={12} />
          {suggestion.angle}
        </span>
      </div>

      {/* Content Preview */}
      <div className="text-sm text-text-muted leading-relaxed mb-3 p-2.5 bg-bg-surface rounded">
        <p>{suggestion.fullContent?.substring(0, 150)}...</p>
      </div>

      {/* Sources */}
      {suggestion.sources && suggestion.sources.length > 0 && (
        <div className="mb-3">
          <button 
            className="flex items-center gap-1.5 text-xs text-blue-500 bg-blue-500/10 px-2.5 py-1.5 rounded hover:bg-blue-500/20 transition-colors"
            onClick={toggleSources}
          >
            <Link2 size={14} />
            {suggestion.sources.length} Source{suggestion.sources.length > 1 ? 's' : ''}
            <ChevronDown size={14} className={`transition-transform ${sourcesExpanded ? 'rotate-180' : ''}`} />
          </button>
          
          {sourcesExpanded && (
            <div className="mt-2 flex flex-col gap-1.5" onClick={(e) => e.stopPropagation()}>
              {suggestion.sources.map((source, i) => (
                <a 
                  key={i}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start justify-between gap-2 p-2.5 bg-bg-surface rounded text-xs text-text-secondary hover:bg-bg-hover hover:text-text-primary transition-colors"
                >
                  <div className="flex-1">
                    <span className="block font-medium text-blue-500 mb-0.5">{source.name}</span>
                    {source.snippet && <span className="block text-text-muted leading-relaxed">{source.snippet}</span>}
                  </div>
                  <ExternalLink size={14} className="flex-shrink-0 mt-0.5" />
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Hashtags */}
      {suggestion.suggestedHashtags && suggestion.suggestedHashtags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {suggestion.suggestedHashtags.slice(0, 4).map((tag, i) => (
            <span key={i} className="text-xs text-text-muted bg-bg-surface px-2 py-1 rounded">
              #{tag.replace('#', '')}
            </span>
          ))}
        </div>
      )}

      {/* Expanded Content */}
      {isExpanded && (
        <div className="mt-4" onClick={(e) => e.stopPropagation()}>
          <div className="h-px bg-border mb-4" />
          
          {/* Why It Works */}
          <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3.5 mb-4">
            <h5 className="flex items-center gap-1.5 text-xs font-semibold text-green-500 mb-2">
              <AlertCircle size={14} /> Why This Works
            </h5>
            <p className="text-sm text-text-secondary leading-relaxed">{suggestion.whyItWorks}</p>
          </div>

          {/* Full Content */}
          <div className="mb-4">
            <h5 className="flex items-center gap-1.5 text-xs font-semibold text-text-secondary mb-2.5">
              <FileText size={14} /> Full Post (Edit Below)
            </h5>
            <div className="bg-bg-surface border border-border rounded-lg p-3.5 text-sm leading-relaxed text-text-primary whitespace-pre-wrap">
              {suggestion.fullContent}
            </div>
            {suggestion.callToAction && (
              <div className="mt-2.5 p-2.5 bg-accent/10 rounded text-sm text-text-secondary">
                <strong className="text-accent">Suggested CTA:</strong> {suggestion.callToAction}
              </div>
            )}
          </div>

          {/* Draft Section */}
          <div className="bg-bg-surface rounded-lg p-4">
            <h5 className="flex items-center gap-2 text-sm font-semibold text-accent mb-2">
              <Edit3 size={14} />
              Your Version
            </h5>
            <p className="text-sm text-text-muted mb-3">
              Make it yours — adjust the tone, add personal insights, include your unique perspective.
            </p>
            <textarea
              className="w-full min-h-[120px] p-3 bg-bg-elevated border border-border rounded-lg text-text-primary text-sm leading-relaxed resize-y focus:outline-none focus:border-accent focus:shadow-[0_0_0_3px_rgba(249,115,22,0.15)] placeholder:text-text-muted"
              placeholder="Paste the content above and edit it to match your voice..."
              value={draft}
              onChange={(e) => updateDraft(e.target.value)}
            />
            <div className="flex gap-2 mt-3 flex-wrap">
              <button 
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-md text-sm font-medium bg-bg-elevated border border-border text-text-secondary hover:bg-bg-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleRegenerate}
                disabled={isRegenerating}
              >
                {isRegenerating ? <Loader2 size={14} className="spinning" /> : <RefreshCw size={14} />}
                New Angle
              </button>
              <button 
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-md text-sm font-medium bg-bg-elevated border border-border text-text-secondary hover:bg-bg-hover transition-colors"
                onClick={() => updateDraft(suggestion.fullContent)}
              >
                Copy Original
              </button>
              <button 
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-md text-sm font-medium bg-accent text-white hover:bg-accent-dim transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!draft.trim()}
              >
                <Check size={14} />
                Save Draft
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
