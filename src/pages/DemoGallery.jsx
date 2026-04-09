import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Plus, Eye, Sparkles, Settings, Trash2, ExternalLink, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import DashboardLayout from '@/components/dashboard/DashboardLayout';

export default function DemoGallery() {
  const queryClient = useQueryClient();

  const subAccountId = localStorage.getItem('currentSubAccountId');

  const { data: demos = [], isLoading } = useQuery({
    queryKey: ['demos', subAccountId],
    queryFn: async () => {
      if (!subAccountId) return [];
      return await base44.entities.Demo.filter({ sub_account_id: subAccountId }, '-created_date');
    },
    enabled: !!subAccountId,
    initialData: []
  });

  const { data: agents = [] } = useQuery({
    queryKey: ['agents', subAccountId],
    queryFn: async () => {
      if (!subAccountId) return [];
      return await base44.entities.AIAgent.filter({ sub_account_id: subAccountId });
    },
    enabled: !!subAccountId,
    initialData: []
  });

  const deleteDemoMutation = useMutation({
    mutationFn: (id) => base44.entities.Demo.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['demos']);
      toast.success('Demo deleted');
    }
  });

  const totalDemos = demos.length;
  const totalViews = demos.reduce((acc, d) => acc + (d.views || 0), 0);
  const totalEngagements = demos.reduce((acc, d) => acc + (d.engagements || 0), 0);

  const copyShareLink = (demo) => {
    const link = `${window.location.origin}${createPageUrl('DemoPreview')}?id=${demo.shareable_link || demo.id}`;
    navigator.clipboard.writeText(link);
    toast.success('Link copied to clipboard!');
  };

  return (
    <DashboardLayout currentPage="DemoEditor">
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 sm:gap-6">
          <Card className="bg-gradient-to-br from-slate-800 to-slate-900 text-white border-0">
            <CardContent className="p-3 sm:p-6">
              <div className="text-2xl sm:text-4xl font-bold mb-1 sm:mb-2">{totalDemos}</div>
              <div className="text-xs sm:text-base text-slate-300">Total Demos</div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-slate-800 to-slate-900 text-white border-0">
            <CardContent className="p-3 sm:p-6">
              <div className="text-2xl sm:text-4xl font-bold mb-1 sm:mb-2">{totalViews}</div>
              <div className="text-xs sm:text-base text-slate-300">Total Views</div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-slate-800 to-slate-900 text-white border-0">
            <CardContent className="p-3 sm:p-6">
              <div className="text-2xl sm:text-4xl font-bold mb-1 sm:mb-2">{totalEngagements}</div>
              <div className="text-xs sm:text-base text-slate-300">Engagements</div>
            </CardContent>
          </Card>
        </div>

        {/* CTA Section */}
        <Card className="bg-gradient-to-br from-violet-600 via-purple-600 to-pink-600 border-0 overflow-hidden relative">
          <div className="absolute inset-0 bg-black/10" />
          <CardContent className="p-6 sm:p-12 text-center relative z-10">
            <h2 className="text-2xl sm:text-4xl font-bold text-white mb-3 sm:mb-4">
              Ready to Create Your First Demo?
            </h2>
            <p className="text-sm sm:text-xl text-white/90 mb-6 sm:mb-8 max-w-2xl mx-auto">
              Transform your AI agents into interactive experiences that captivate your audience.
            </p>
            <Link to={createPageUrl('DemoEditor')}>
              <Button size="default" className="bg-white text-violet-600 hover:bg-violet-50 font-semibold sm:h-14 sm:px-8">
                <Plus className="w-4 sm:w-5 h-4 sm:h-5 mr-2" />
                Create New Demo
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Demo Gallery */}
        <div>
          <h3 className="text-2xl font-bold text-slate-900 mb-6">Your Demo Gallery</h3>
          <p className="text-slate-600 mb-8">
            Explore your collection of interactive demos designed to showcase your AI agents in stunning detail.
          </p>

          {demos.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-10 h-10 text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">No demos yet</h3>
                <p className="text-slate-600 mb-6">Create your first demo to get started</p>
                <Link to={createPageUrl('DemoEditor')}>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Demo
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {demos.map((demo, idx) => (
                <motion.div
                  key={demo.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 border-0 text-white overflow-hidden group hover:shadow-xl transition-all">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 rounded-lg bg-white/20 backdrop-blur flex items-center justify-center">
                          <Sparkles className="w-6 h-6" />
                        </div>
                        <Badge className="bg-white/20 text-white hover:bg-white/30">
                          {demo.status || 'active'}
                        </Badge>
                      </div>

                      <h3 className="text-xl font-bold mb-2">{demo.name}</h3>
                      <p className="text-white/80 text-sm mb-4 line-clamp-2">
                        {demo.description || 'No description'}
                      </p>

                      <div className="flex items-center gap-4 mb-4 text-sm">
                        <div className="flex items-center gap-1">
                          <Eye className="w-4 h-4" />
                          <span>{demo.views || 0} views</span>
                        </div>
                        <div>
                          {demo.engagements || 0} engaged
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Link to={`${createPageUrl('DemoEditor')}?id=${demo.id}`} className="flex-1">
                          <Button variant="outline" size="sm" className="w-full bg-white/10 border-white/20 text-white hover:bg-white/20">
                            <Settings className="w-4 h-4 mr-1" />
                            Edit
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                          onClick={() => copyShareLink(demo)}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Link to={`${createPageUrl('DemoPreview')}?id=${demo.shareable_link || demo.id}`} target="_blank">
                          <Button
                            variant="outline"
                            size="sm"
                            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}