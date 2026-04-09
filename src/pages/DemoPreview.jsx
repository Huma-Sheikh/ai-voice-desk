import React, { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import VoiceAIWidget from '@/components/VoiceAIWidget';

export default function DemoPreview() {
  const [searchParams] = useSearchParams();
  const demoId = searchParams.get('id');

  const { data: demo, isLoading } = useQuery({
    queryKey: ['demo-preview', demoId],
    queryFn: async () => {
      if (!demoId) return null;
      try {
        // Try by shareable_link first
        let demos = await base44.entities.Demo.filter({ shareable_link: demoId });
        if (!demos || demos.length === 0) {
          // Try by id
          demos = await base44.entities.Demo.filter({ id: demoId });
        }
        const foundDemo = demos[0] || null;
        console.log('Found demo:', foundDemo);
        return foundDemo;
      } catch (error) {
        console.error('Error fetching demo:', error);
        return null;
      }
    },
    enabled: !!demoId
  });

  useEffect(() => {
    if (demo && demo.id) {
      // Track view
      base44.entities.Demo.update(demo.id, {
        views: (demo.views || 0) + 1
      }).catch(err => console.error('Failed to track view:', err));
    }
  }, [demo]);

  const handleCallStart = () => {
    if (demo && demo.id) {
      // Track engagement
      base44.entities.Demo.update(demo.id, {
        engagements: (demo.engagements || 0) + 1
      }).catch(err => console.error('Failed to track engagement:', err));
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-white text-lg">Loading demo...</div>
      </div>
    );
  }

  if (!demo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-white text-center">
          <h1 className="text-2xl font-bold mb-2">Demo not found</h1>
          <p className="text-slate-400">The demo you're looking for doesn't exist or has been removed.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 relative">
      <VoiceAIWidget
        key={JSON.stringify(demo.config)}
        config={demo.config}
        agentName={demo.agent_name || demo.config?.branding?.companyName || demo.config?.general?.title || 'AI Agent'}
        onCallStart={handleCallStart}
        previewMode={false}
      />
    </div>
  );
}