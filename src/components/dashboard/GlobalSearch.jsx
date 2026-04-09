import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Search, Phone, Calendar, Users, Bot, FileText, Settings, X, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const navPages = [
  { name: 'Dashboard', icon: '📊', keywords: ['dashboard', 'home', 'overview', 'tableau de bord'] },
  { name: 'Calls', icon: '📞', keywords: ['calls', 'phone', 'appels', 'téléphone'] },
  { name: 'CallSimulator', icon: '🎯', keywords: ['simulator', 'test', 'simulateur'] },
  { name: 'Calendar', icon: '📅', keywords: ['calendar', 'events', 'appointments', 'calendrier', 'rendez-vous'] },
  { name: 'Leads', icon: '👥', keywords: ['leads', 'contacts', 'prospects', 'clients'] },
  { name: 'AIAgents', icon: '🤖', keywords: ['agents', 'ai', 'bot', 'assistant'] },
  { name: 'VoiceLibrary', icon: '🎤', keywords: ['voice', 'voices', 'voix', 'audio'] },
  { name: 'DemoGallery', icon: '🎬', keywords: ['demo', 'gallery', 'galerie', 'demos'] },
  { name: 'Actions', icon: '⚡', keywords: ['actions', 'workflows', 'automation'] },
  { name: 'PhoneNumbers', icon: '📱', keywords: ['phone', 'numbers', 'numéros', 'téléphone'] },
  { name: 'KnowledgeBase', icon: '📚', keywords: ['knowledge', 'base', 'documents', 'connaissance'] },
  { name: 'Integrations', icon: '🔗', keywords: ['integrations', 'connect', 'api', 'intégrations'] },
  { name: 'Analytics', icon: '📈', keywords: ['analytics', 'stats', 'statistics', 'analytique'] },
  { name: 'Settings', icon: '⚙️', keywords: ['settings', 'config', 'paramètres', 'configuration'] },
  { name: 'Billing', icon: '💳', keywords: ['billing', 'payment', 'subscription', 'facturation', 'paiement'] },
  { name: 'ContactSupport', icon: '💬', keywords: ['support', 'help', 'contact', 'aide'] },
];

export default function GlobalSearch({ placeholder = "Search..." }) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState({ pages: [], leads: [], agents: [], calls: [], events: [] });
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  const subAccountId = localStorage.getItem('currentSubAccountId');

  const { data: leads = [] } = useQuery({
    queryKey: ['searchLeads', subAccountId],
    queryFn: async () => {
      if (!subAccountId) return [];
      return base44.entities.Lead.filter({ sub_account_id: subAccountId });
    },
    enabled: !!subAccountId
  });

  const { data: agents = [] } = useQuery({
    queryKey: ['searchAgents', subAccountId],
    queryFn: async () => {
      if (!subAccountId) return [];
      return base44.entities.AIAgent.filter({ sub_account_id: subAccountId });
    },
    enabled: !!subAccountId
  });

  const { data: events = [] } = useQuery({
    queryKey: ['searchEvents', subAccountId],
    queryFn: async () => {
      if (!subAccountId) return [];
      return base44.entities.CalendarEvent.filter({ sub_account_id: subAccountId });
    },
    enabled: !!subAccountId
  });

  const { data: conversations = [] } = useQuery({
    queryKey: ['searchConversations', subAccountId],
    queryFn: async () => {
      if (!subAccountId) return [];
      return base44.entities.Conversation.filter({ sub_account_id: subAccountId });
    },
    enabled: !!subAccountId
  });

  useEffect(() => {
    if (!query.trim()) {
      setResults({ pages: [], leads: [], agents: [], calls: [], events: [] });
      return;
    }

    const q = query.toLowerCase();

    // Search pages
    const matchingPages = navPages.filter(page => 
      page.name.toLowerCase().includes(q) ||
      page.keywords.some(k => k.includes(q))
    );

    // Search leads
    const matchingLeads = leads.filter(lead =>
      (lead.name && lead.name.toLowerCase().includes(q)) ||
      (lead.email && lead.email.toLowerCase().includes(q)) ||
      (lead.phone && lead.phone.includes(q)) ||
      (lead.company && lead.company.toLowerCase().includes(q))
    ).slice(0, 5);

    // Search agents
    const matchingAgents = agents.filter(agent =>
      (agent.name && agent.name.toLowerCase().includes(q)) ||
      (agent.role && agent.role.toLowerCase().includes(q))
    ).slice(0, 5);

    // Search events
    const matchingEvents = events.filter(event =>
      (event.title && event.title.toLowerCase().includes(q)) ||
      (event.customer_name && event.customer_name.toLowerCase().includes(q))
    ).slice(0, 5);

    // Search calls/conversations
    const matchingCalls = conversations.filter(conv =>
      (conv.caller_name && conv.caller_name.toLowerCase().includes(q)) ||
      (conv.caller_phone && conv.caller_phone.includes(q))
    ).slice(0, 5);

    setResults({
      pages: matchingPages,
      leads: matchingLeads,
      agents: matchingAgents,
      events: matchingEvents,
      calls: matchingCalls
    });
  }, [query, leads, agents, events, conversations]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target) &&
          inputRef.current && !inputRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const hasResults = results.pages.length > 0 || results.leads.length > 0 || 
                     results.agents.length > 0 || results.events.length > 0 || 
                     results.calls.length > 0;

  return (
    <div className="relative flex-1">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
      <Input
        ref={inputRef}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setIsOpen(true)}
        placeholder={placeholder}
        className="pl-10 bg-slate-50 border-slate-200"
      />
      {query && (
        <button
          onClick={() => { setQuery(''); setIsOpen(false); }}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      {isOpen && query && (
        <div
          ref={dropdownRef}
          className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-slate-200 z-50 max-h-96 overflow-y-auto"
        >
          {!hasResults ? (
            <div className="p-4 text-center text-slate-500">
              No results found for "{query}"
            </div>
          ) : (
            <div className="p-2">
              {/* Pages */}
              {results.pages.length > 0 && (
                <div className="mb-3">
                  <p className="px-3 py-1 text-xs font-semibold text-slate-500 uppercase">Pages</p>
                  {results.pages.map(page => (
                    <Link
                      key={page.name}
                      to={createPageUrl(page.name)}
                      onClick={() => { setIsOpen(false); setQuery(''); }}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      <span className="text-xl">{page.icon}</span>
                      <span className="font-medium text-slate-700">{page.name}</span>
                      <ArrowRight className="w-4 h-4 text-slate-400 ml-auto" />
                    </Link>
                  ))}
                </div>
              )}

              {/* Leads */}
              {results.leads.length > 0 && (
                <div className="mb-3">
                  <p className="px-3 py-1 text-xs font-semibold text-slate-500 uppercase">Leads</p>
                  {results.leads.map(lead => (
                    <Link
                      key={lead.id}
                      to={createPageUrl('Leads')}
                      onClick={() => { setIsOpen(false); setQuery(''); }}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      <Users className="w-5 h-5 text-violet-500" />
                      <div className="flex-1">
                        <p className="font-medium text-slate-700">{lead.name}</p>
                        <p className="text-xs text-slate-500">{lead.email || lead.phone}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {/* Agents */}
              {results.agents.length > 0 && (
                <div className="mb-3">
                  <p className="px-3 py-1 text-xs font-semibold text-slate-500 uppercase">AI Agents</p>
                  {results.agents.map(agent => (
                    <Link
                      key={agent.id}
                      to={createPageUrl('AIAgentsNew') + '?id=' + agent.id}
                      onClick={() => { setIsOpen(false); setQuery(''); }}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      <Bot className="w-5 h-5 text-indigo-500" />
                      <div className="flex-1">
                        <p className="font-medium text-slate-700">{agent.name}</p>
                        <p className="text-xs text-slate-500">{agent.role}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {/* Events */}
              {results.events.length > 0 && (
                <div className="mb-3">
                  <p className="px-3 py-1 text-xs font-semibold text-slate-500 uppercase">Events</p>
                  {results.events.map(event => (
                    <Link
                      key={event.id}
                      to={createPageUrl('Calendar')}
                      onClick={() => { setIsOpen(false); setQuery(''); }}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      <Calendar className="w-5 h-5 text-blue-500" />
                      <div className="flex-1">
                        <p className="font-medium text-slate-700">{event.title}</p>
                        <p className="text-xs text-slate-500">{event.date} {event.start_time}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {/* Calls */}
              {results.calls.length > 0 && (
                <div>
                  <p className="px-3 py-1 text-xs font-semibold text-slate-500 uppercase">Calls</p>
                  {results.calls.map(call => (
                    <Link
                      key={call.id}
                      to={createPageUrl('Calls')}
                      onClick={() => { setIsOpen(false); setQuery(''); }}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      <Phone className="w-5 h-5 text-emerald-500" />
                      <div className="flex-1">
                        <p className="font-medium text-slate-700">{call.caller_name || 'Unknown'}</p>
                        <p className="text-xs text-slate-500">{call.caller_phone}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}