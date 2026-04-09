import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save, Monitor, Tablet, Smartphone, Copy, ExternalLink, Settings as SettingsIcon, Palette, User, Type, Layout as LayoutIcon, Zap, MessageSquare, Code, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import VoiceAIWidget from '@/components/VoiceAIWidget';

export default function DemoEditor() {
  const [searchParams] = useSearchParams();
  const demoId = searchParams.get('id');
  const queryClient = useQueryClient();
  const [previewDevice, setPreviewDevice] = useState('desktop');
  const [activeTab, setActiveTab] = useState('general');

  const [config, setConfig] = useState({
    name: 'My Demo',
    description: 'Brief description of your widget',
    agent_id: '',
    agent_name: '',
    status: 'active',
    config: {
      general: {
        title: 'My Demo',
        subtitle: "e.g., We're here to help",
        greeting: 'Hi there! 👋 Need any help?'
      },
      appearance: {
        widgetColor: '#10b981',
        callButtonColor: '#6366f1',
        sphereColor: '#10b981',
        availableDotColor: '#10b981',
        backgroundColor: '#1e293b',
        textColor: '#ffffff',
        buttonShape: 'circle',
        buttonIcon: 'phone',
        buttonIconUrl: ''
      },
      branding: {
        companyLogo: '',
        companyName: 'AI Agent',
        showBranding: true
      },
      layout: {
        desktopWidth: 400,
        desktopHeight: 600,
        tabletWidth: 380,
        tabletHeight: 550,
        mobileWidth: 350,
        mobileHeight: 500,
        padding: 16,
        margin: 8,
        position: 'bottom-right'
      },
      popup: {
        enabled: false,
        message: 'Hi there! Need any help?',
        delay: 5,
        backgroundColor: '#1e293b',
        textColor: '#ffffff'
      },
      animation: {
        style: 'bounce',
        speed: 'normal',
        enableEntrance: true
      }
    }
  });

  const { data: agents = [] } = useQuery({
    queryKey: ['agents'],
    queryFn: () => base44.entities.AIAgent.list(),
    initialData: []
  });

  const { data: existingDemo } = useQuery({
    queryKey: ['demo', demoId],
    queryFn: async () => {
      if (!demoId) return null;
      const demos = await base44.entities.Demo.filter({ id: demoId });
      return demos[0] || null;
    },
    enabled: !!demoId
  });

  useEffect(() => {
    if (existingDemo) {
      setConfig({
        ...existingDemo,
        config: {
          ...existingDemo.config,
          popup: existingDemo.config?.popup || { enabled: false, message: 'Hi there! Need any help?', delay: 5, backgroundColor: '#1e293b', textColor: '#ffffff' },
          animation: existingDemo.config?.animation || { style: 'bounce', speed: 'normal', enableEntrance: true }
        }
      });
    }
  }, [existingDemo]);

  const saveDemoMutation = useMutation({
    mutationFn: async (data) => {
      console.log('Mutation starting with data:', data);
      
      if (!data.agent_id) {
        throw new Error('Agent is required');
      }
      
      const saveData = {
        name: data.name,
        description: data.description || '',
        agent_id: data.agent_id,
        agent_name: data.agent_name || '',
        status: 'active',
        config: data.config
      };
      
      console.log('Prepared save data:', saveData);
      
      if (demoId) {
        console.log('Updating existing demo:', demoId);
        const result = await base44.entities.Demo.update(demoId, saveData);
        console.log('Update result:', result);
        return { ...result, id: demoId, shareable_link: data.shareable_link };
      } else {
        console.log('Creating new demo');
        const shareableLink = 'demo_' + Math.random().toString(36).substring(2, 15);
        const createData = { 
          ...saveData, 
          shareable_link: shareableLink, 
          views: 0, 
          engagements: 0 
        };
        console.log('Creating with data:', createData);
        const result = await base44.entities.Demo.create(createData);
        console.log('Create result:', result);
        return result;
      }
    },
    onSuccess: (data) => {
      console.log('Save success, data:', data);
      queryClient.invalidateQueries(['demos']);
      queryClient.invalidateQueries(['demo', demoId]);
      setConfig(prev => ({ 
        ...prev, 
        shareable_link: data.shareable_link,
        id: data.id 
      }));
      toast.success('✓ Demo saved! You can now copy the link.');
    },
    onError: (error) => {
      console.error('Save mutation error:', error);
      toast.error('Save failed: ' + (error.message || 'Unknown error'));
    }
  });

  const handleSave = () => {
    console.log('handleSave clicked!');
    console.log('Config:', config);
    
    if (!config.name) {
      toast.error('Please enter a widget name');
      return;
    }
    
    if (!config.agent_id) {
      toast.error('Please select an agent');
      return;
    }
    
    saveDemoMutation.mutate(config);
  };

  const uploadFile = async (file) => {
    try {
      const result = await base44.integrations.Core.UploadFile({ file });
      return result.file_url;
    } catch (err) {
      console.error('Upload error:', err);
      toast.error('Failed to upload file');
      return null;
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = await uploadFile(file);
      if (url) {
        updateConfig('config.branding.companyLogo', url);
        toast.success('Logo uploaded successfully');
      }
    }
  };

  const handleCopyEmbedCode = () => {
    const embedCode = `<iframe src="${window.location.origin}${createPageUrl('DemoPreview')}?id=${config.shareable_link || demoId}" width="400" height="600" frameborder="0"></iframe>`;
    navigator.clipboard.writeText(embedCode);
    toast.success('Embed code copied!');
  };

  const copyShareLink = () => {
    console.log('copyShareLink clicked!');
    
    const linkId = config.shareable_link || config.id || demoId;
    console.log('Link ID:', linkId);
    
    if (!linkId) {
      toast.error('Please save the demo first!');
      return;
    }
    
    const link = `${window.location.origin}${createPageUrl('DemoPreview')}?id=${linkId}`;
    
    navigator.clipboard.writeText(link).then(() => {
      toast.success('✓ Link copied to clipboard!');
      console.log('Link copied:', link);
    }).catch(() => {
      toast.success('Link: ' + link);
      console.log('Fallback - showing link:', link);
    });
  };

  const handleButtonIconUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = await uploadFile(file);
      if (url) {
        updateConfig('config.appearance.buttonIconUrl', url);
        updateConfig('config.appearance.buttonIcon', 'custom');
        toast.success('Icon uploaded successfully');
      }
    }
  };

  const updateConfig = (path, value) => {
    setConfig(prev => {
      const newConfig = { ...prev };
      const keys = path.split('.');
      let current = newConfig;
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      return newConfig;
    });
  };

  const selectedAgent = agents.find(a => a.id === config.agent_id);

  return (
    <DashboardLayout currentPage="DemoEditor">
      <div className="space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl('DemoGallery')}>
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                {demoId ? 'Edit Demo' : 'Create New Demo'}
              </h1>
              <p className="text-sm text-slate-600">Configure your interactive demo experience</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:ml-auto">
            <Button 
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                copyShareLink();
              }}
              type="button"
            >
              <Copy className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Copy Link</span>
            </Button>
            <Button 
              size="sm"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleSave();
              }}
              type="button"
              disabled={saveDemoMutation.isPending}
              className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white"
            >
              <Save className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">{saveDemoMutation.isPending ? 'Saving...' : 'Save Demo'}</span>
              <span className="sm:hidden">{saveDemoMutation.isPending ? '...' : 'Save'}</span>
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-[250px_1fr] gap-4 lg:gap-6">
          {/* Left Sidebar - Configuration */}
          <Card className="h-fit order-2 lg:order-1">
            <CardContent className="p-4">
              <div className="space-y-1">
                {[
                  { id: 'general', icon: SettingsIcon, label: 'General' },
                  { id: 'appearance', icon: Palette, label: 'Appearance' },
                  { id: 'branding', icon: User, label: 'Branding' },
                  { id: 'layout', icon: LayoutIcon, label: 'Layout' },
                  { id: 'popup', icon: MessageSquare, label: 'Popup' },
                  { id: 'animation', icon: Zap, label: 'Animation' },
                  { id: 'advanced', icon: Code, label: 'Advanced' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-left ${
                      activeTab === tab.id
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <tab.icon className="w-4 h-4" />
                    <span className="font-medium text-sm">{tab.label}</span>
                  </button>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t">
                <h4 className="text-sm font-semibold text-slate-900 mb-3">Embed Code</h4>
                <Button variant="outline" size="sm" className="w-full" onClick={handleCopyEmbedCode} disabled={!demoId}>
                  <Copy className="w-4 h-4 mr-2" />
                  Copy Embed Code
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Main Content */}
          <div className="grid xl:grid-cols-[1fr_400px] gap-4 lg:gap-6 order-1 lg:order-2">
            {/* Configuration Panel */}
            <Card>
              <CardContent className="p-6">
                {activeTab === 'general' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 mb-1">Widget Information</h3>
                      <p className="text-sm text-slate-500 mb-6">Basic information about your demo widget</p>

                      <div className="space-y-4">
                        <div>
                          <Label>Widget Name *</Label>
                          <Input
                            value={config.name}
                            onChange={(e) => {
                              setConfig({ ...config, name: e.target.value });
                              updateConfig('config.general.title', e.target.value);
                            }}
                            placeholder="My Demo"
                            className="mt-1.5"
                          />
                          <p className="text-xs text-slate-500 mt-1">This will be the demo name in the gallery</p>
                        </div>

                        <div>
                          <Label>Description</Label>
                          <Textarea
                            value={config.description}
                            onChange={(e) => setConfig({ ...config, description: e.target.value })}
                            placeholder="Brief description of your widget..."
                            rows={3}
                            className="mt-1.5"
                          />
                        </div>


                      </div>
                    </div>

                    <div className="pt-6 border-t">
                      <h4 className="font-semibold text-slate-900 mb-4">Agent Selection</h4>
                      <div>
                        <Label>Select Agent *</Label>
                        <Select
                          value={config.agent_id}
                          onValueChange={(value) => {
                            const agent = agents.find(a => a.id === value);
                            setConfig({ ...config, agent_id: value, agent_name: agent?.name || '' });
                          }}
                        >
                          <SelectTrigger className="mt-1.5">
                            <SelectValue placeholder="Choose an agent" />
                          </SelectTrigger>
                          <SelectContent className="max-h-[300px]">
                            {agents.length === 0 ? (
                              <div className="p-4 text-sm text-slate-500 text-center">
                                No agents available. Create one first.
                              </div>
                            ) : (
                              agents.map(agent => (
                                <SelectItem key={agent.id} value={agent.id}>
                                  {agent.name} - {agent.role || 'Agent'}
                                </SelectItem>
                              ))
                            )}
                          </SelectContent>
                        </Select>
                        {selectedAgent && (
                          <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                            <p className="text-sm text-blue-900 flex items-center gap-2">
                              <span className="font-medium">✓ Agent selected:</span> {selectedAgent.name}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-6 border-t">
                      <h4 className="font-semibold text-slate-900 mb-4">Display Settings</h4>
                      <div className="space-y-4">
                        <div>
                          <Label>Widget Title</Label>
                          <Input
                            value={config.config.general.title}
                            onChange={(e) => updateConfig('config.general.title', e.target.value)}
                            placeholder="My Demo"
                            className="mt-1.5"
                          />
                        </div>

                        <div>
                          <Label>Subtitle</Label>
                          <Input
                            value={config.config.general.subtitle}
                            onChange={(e) => updateConfig('config.general.subtitle', e.target.value)}
                            placeholder="e.g., We're here to help"
                            className="mt-1.5"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'appearance' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 mb-1">Widget Button</h3>
                      <p className="text-sm text-slate-500 mb-6">Customize the closed widget appearance</p>

                      <div className="space-y-4">
                        <div>
                          <Label>Button Shape</Label>
                          <div className="grid grid-cols-2 gap-3 mt-2">
                            <button
                              onClick={() => updateConfig('config.appearance.buttonShape', 'circle')}
                              className={`p-4 border-2 rounded-lg transition-all flex items-center justify-center gap-2 ${
                                config.config.appearance.buttonShape === 'circle'
                                  ? 'border-violet-500 bg-violet-50'
                                  : 'border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500" />
                              <span className="font-medium text-sm">Circle</span>
                            </button>
                            <button
                              onClick={() => updateConfig('config.appearance.buttonShape', 'square')}
                              className={`p-4 border-2 rounded-lg transition-all flex items-center justify-center gap-2 ${
                                config.config.appearance.buttonShape === 'square'
                                  ? 'border-violet-500 bg-violet-50'
                                  : 'border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-500" />
                              <span className="font-medium text-sm">Square</span>
                            </button>
                          </div>
                        </div>

                        <div>
                          <Label>Button Icon</Label>
                          <div className="grid grid-cols-3 gap-3 mt-2">
                            <button
                              onClick={() => updateConfig('config.appearance.buttonIcon', 'phone')}
                              className={`p-4 border-2 rounded-lg transition-all ${
                                config.config.appearance.buttonIcon === 'phone'
                                  ? 'border-violet-500 bg-violet-50'
                                  : 'border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              <div className="text-center">
                                <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-violet-100 flex items-center justify-center">
                                  <svg className="w-5 h-5 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                  </svg>
                                </div>
                                <span className="text-xs font-medium">Phone</span>
                              </div>
                            </button>
                            <button
                              onClick={() => updateConfig('config.appearance.buttonIcon', 'agent')}
                              className={`p-4 border-2 rounded-lg transition-all ${
                                config.config.appearance.buttonIcon === 'agent'
                                  ? 'border-violet-500 bg-violet-50'
                                  : 'border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              <div className="text-center">
                                <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-violet-100 flex items-center justify-center">
                                  <svg className="w-5 h-5 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                  </svg>
                                </div>
                                <span className="text-xs font-medium">Agent</span>
                              </div>
                            </button>
                            <label className={`p-4 border-2 rounded-lg transition-all cursor-pointer ${
                              config.config.appearance.buttonIcon === 'custom'
                                ? 'border-violet-500 bg-violet-50'
                                : 'border-slate-200 hover:border-slate-300'
                            }`}>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleButtonIconUpload}
                                className="hidden"
                              />
                              <div className="text-center">
                                {config.config.appearance.buttonIconUrl ? (
                                  <img src={config.config.appearance.buttonIconUrl} alt="Custom" className="w-10 h-10 mx-auto mb-2 rounded-full object-cover" />
                                ) : (
                                  <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-violet-100 flex items-center justify-center">
                                    <svg className="w-5 h-5 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                  </div>
                                )}
                                <span className="text-xs font-medium">Custom</span>
                              </div>
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-6 border-t">
                      <h3 className="text-lg font-semibold text-slate-900 mb-1">Colors</h3>
                      <p className="text-sm text-slate-500 mb-6">Customize the widget's color scheme</p>

                      <div className="space-y-4">
                        <div>
                          <Label>Widget Color</Label>
                          <p className="text-xs text-slate-500 mt-1">Color of the closed widget button</p>
                          <div className="flex gap-3 mt-1.5">
                            <input
                              type="color"
                              value={config.config.appearance.widgetColor}
                              onChange={(e) => updateConfig('config.appearance.widgetColor', e.target.value)}
                              className="h-10 w-20 rounded border border-slate-200"
                            />
                            <Input
                              value={config.config.appearance.widgetColor}
                              onChange={(e) => updateConfig('config.appearance.widgetColor', e.target.value)}
                              className="flex-1"
                            />
                          </div>
                        </div>

                        <div>
                          <Label>Call Button</Label>
                          <p className="text-xs text-slate-500 mt-1">Color of the "Start a call" button</p>
                          <div className="flex gap-3 mt-1.5">
                            <input
                              type="color"
                              value={config.config.appearance.callButtonColor}
                              onChange={(e) => updateConfig('config.appearance.callButtonColor', e.target.value)}
                              className="h-10 w-20 rounded border border-slate-200"
                            />
                            <Input
                              value={config.config.appearance.callButtonColor}
                              onChange={(e) => updateConfig('config.appearance.callButtonColor', e.target.value)}
                              className="flex-1"
                            />
                          </div>
                        </div>

                        <div>
                          <Label>Sphere Color</Label>
                          <p className="text-xs text-slate-500 mt-1">Color of the animated sphere</p>
                          <div className="flex gap-3 mt-1.5">
                            <input
                              type="color"
                              value={config.config.appearance.sphereColor}
                              onChange={(e) => updateConfig('config.appearance.sphereColor', e.target.value)}
                              className="h-10 w-20 rounded border border-slate-200"
                            />
                            <Input
                              value={config.config.appearance.sphereColor}
                              onChange={(e) => updateConfig('config.appearance.sphereColor', e.target.value)}
                              className="flex-1"
                            />
                          </div>
                        </div>

                        <div>
                          <Label>Available Dot</Label>
                          <p className="text-xs text-slate-500 mt-1">Color of the availability indicator</p>
                          <div className="flex gap-3 mt-1.5">
                            <input
                              type="color"
                              value={config.config.appearance.availableDotColor}
                              onChange={(e) => updateConfig('config.appearance.availableDotColor', e.target.value)}
                              className="h-10 w-20 rounded border border-slate-200"
                            />
                            <Input
                              value={config.config.appearance.availableDotColor}
                              onChange={(e) => updateConfig('config.appearance.availableDotColor', e.target.value)}
                              className="flex-1"
                            />
                          </div>
                        </div>

                        <div>
                          <Label>Background Color</Label>
                          <div className="flex gap-3 mt-1.5">
                            <input
                              type="color"
                              value={config.config.appearance.backgroundColor}
                              onChange={(e) => updateConfig('config.appearance.backgroundColor', e.target.value)}
                              className="h-10 w-20 rounded border border-slate-200"
                            />
                            <Input
                              value={config.config.appearance.backgroundColor}
                              onChange={(e) => updateConfig('config.appearance.backgroundColor', e.target.value)}
                              className="flex-1"
                            />
                          </div>
                        </div>

                        <div>
                          <Label>Text Color</Label>
                          <div className="flex gap-3 mt-1.5">
                            <input
                              type="color"
                              value={config.config.appearance.textColor}
                              onChange={(e) => updateConfig('config.appearance.textColor', e.target.value)}
                              className="h-10 w-20 rounded border border-slate-200"
                            />
                            <Input
                              value={config.config.appearance.textColor}
                              onChange={(e) => updateConfig('config.appearance.textColor', e.target.value)}
                              className="flex-1"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'branding' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 mb-1">Logo</h3>
                      <p className="text-sm text-slate-500 mb-6">Upload your company logo</p>

                      <div className="space-y-4">
                        <div>
                          <Label>Company Logo</Label>
                          <label className="mt-1.5 p-6 border-2 border-dashed border-slate-200 rounded-lg text-center block cursor-pointer hover:border-violet-400 transition-colors">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleLogoUpload}
                              className="hidden"
                            />
                            <p className="text-sm text-slate-500">Click to Upload Company Logo</p>
                            <p className="text-xs text-slate-400 mt-1">PNG, JPG up to 5MB</p>
                          </label>
                          {config.config.branding.companyLogo && (
                            <img src={config.config.branding.companyLogo} alt="Logo" className="mt-2 h-16 mx-auto" />
                          )}
                          <Input
                            value={config.config.branding.companyLogo}
                            onChange={(e) => updateConfig('config.branding.companyLogo', e.target.value)}
                            placeholder="Or enter URL"
                            className="mt-2"
                          />
                        </div>

                        <div className="pt-4 border-t">
                          <h4 className="font-semibold text-slate-900 mb-4">Company Information</h4>
                          
                          <div className="space-y-4">
                            <div>
                              <Label>Company Name</Label>
                              <Input
                                value={config.config.branding.companyName}
                                onChange={(e) => updateConfig('config.branding.companyName', e.target.value)}
                                placeholder="Your Company Name"
                                className="mt-1.5"
                              />
                              <p className="text-xs text-slate-500 mt-1">This will replace "AI Agent" in the widget</p>
                            </div>

                            <div className="flex items-center justify-between p-4 rounded-lg border">
                              <div>
                                <p className="font-medium text-slate-900">Show Branding</p>
                                <p className="text-sm text-slate-500">Display company branding in widget</p>
                              </div>
                              <Switch
                                checked={config.config.branding.showBranding}
                                onCheckedChange={(checked) => updateConfig('config.branding.showBranding', checked)}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'layout' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 mb-1">Widget Positioning</h3>
                      <p className="text-sm text-slate-500 mb-6">Choose where the widget appears on the page</p>

                      <div className="grid grid-cols-3 gap-3 mb-6">
                        {[
                          { value: 'top-left', label: 'Top Left', desc: 'Header area' },
                          { value: 'top-right', label: 'Top Right', desc: 'Above the fold' },
                          { value: 'bottom-left', label: 'Bottom Left', desc: 'Alternative bottom position' },
                          { value: 'bottom-right', label: 'Bottom Right', desc: 'Most common position' },
                          { value: 'center', label: 'Center', desc: 'Modal style' }
                        ].map(pos => (
                          <button
                            key={pos.value}
                            onClick={() => updateConfig('config.layout.position', pos.value)}
                            className={`p-4 border-2 rounded-lg text-left transition-all ${
                              config.config.layout.position === pos.value
                                ? 'border-violet-500 bg-violet-50'
                                : 'border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <div className="font-semibold text-sm text-slate-900 mb-1">{pos.label}</div>
                            <div className="text-xs text-slate-500">{pos.desc}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-6 border-t">
                      <h3 className="text-lg font-semibold text-slate-900 mb-1">Dimensions</h3>
                      <p className="text-sm text-slate-500 mb-6">Configure widget size for different devices</p>

                      <div className="space-y-6">
                        <div>
                          <Label className="text-base font-semibold">Desktop</Label>
                          <div className="grid grid-cols-2 gap-4 mt-3">
                            <div>
                              <Label className="text-sm">Width (px)</Label>
                              <Input
                                type="number"
                                value={config.config.layout.desktopWidth}
                                onChange={(e) => updateConfig('config.layout.desktopWidth', parseInt(e.target.value))}
                                className="mt-1.5"
                              />
                            </div>
                            <div>
                              <Label className="text-sm">Height (px)</Label>
                              <Input
                                type="number"
                                value={config.config.layout.desktopHeight}
                                onChange={(e) => updateConfig('config.layout.desktopHeight', parseInt(e.target.value))}
                                className="mt-1.5"
                              />
                            </div>
                          </div>
                        </div>

                        <div>
                          <Label className="text-base font-semibold">Tablet</Label>
                          <div className="grid grid-cols-2 gap-4 mt-3">
                            <div>
                              <Label className="text-sm">Width (px)</Label>
                              <Input
                                type="number"
                                value={config.config.layout.tabletWidth}
                                onChange={(e) => updateConfig('config.layout.tabletWidth', parseInt(e.target.value))}
                                className="mt-1.5"
                              />
                            </div>
                            <div>
                              <Label className="text-sm">Height (px)</Label>
                              <Input
                                type="number"
                                value={config.config.layout.tabletHeight}
                                onChange={(e) => updateConfig('config.layout.tabletHeight', parseInt(e.target.value))}
                                className="mt-1.5"
                              />
                            </div>
                          </div>
                        </div>

                        <div>
                          <Label className="text-base font-semibold">Mobile</Label>
                          <div className="grid grid-cols-2 gap-4 mt-3">
                            <div>
                              <Label className="text-sm">Width (px)</Label>
                              <Input
                                type="number"
                                value={config.config.layout.mobileWidth}
                                onChange={(e) => updateConfig('config.layout.mobileWidth', parseInt(e.target.value))}
                                className="mt-1.5"
                              />
                            </div>
                            <div>
                              <Label className="text-sm">Height (px)</Label>
                              <Input
                                type="number"
                                value={config.config.layout.mobileHeight}
                                onChange={(e) => updateConfig('config.layout.mobileHeight', parseInt(e.target.value))}
                                className="mt-1.5"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="pt-6 border-t">
                          <Label className="text-base font-semibold mb-4 block">Spacing</Label>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label className="text-sm">Padding: {config.config.layout.padding}px</Label>
                              <input
                                type="range"
                                min="8"
                                max="32"
                                value={config.config.layout.padding}
                                onChange={(e) => updateConfig('config.layout.padding', parseInt(e.target.value))}
                                className="w-full mt-2"
                              />
                            </div>
                            <div>
                              <Label className="text-sm">Margin: {config.config.layout.margin}px</Label>
                              <input
                                type="range"
                                min="0"
                                max="24"
                                value={config.config.layout.margin}
                                onChange={(e) => updateConfig('config.layout.margin', parseInt(e.target.value))}
                                className="w-full mt-2"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'popup' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 mb-1">Popup Settings</h3>
                      <p className="text-sm text-slate-500 mb-6">Configure welcome popup message</p>
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-lg border border-slate-200">
                      <div>
                        <p className="font-medium text-slate-900">Show popup message</p>
                        <p className="text-sm text-slate-500 mt-1">Display a welcome message after delay</p>
                      </div>
                      <Switch
                        checked={config.config.popup.enabled}
                        onCheckedChange={(checked) => updateConfig('config.popup.enabled', checked)}
                      />
                    </div>

                    {config.config.popup.enabled && (
                      <>
                        <div>
                          <Label>Popup Message</Label>
                          <Input
                            value={config.config.popup.message}
                            onChange={(e) => updateConfig('config.popup.message', e.target.value)}
                            placeholder="Hi there! Need any help?"
                            className="mt-1.5"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <Label>Popup delay: {config.config.popup.delay} seconds</Label>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="30"
                            value={config.config.popup.delay}
                            onChange={(e) => updateConfig('config.popup.delay', parseInt(e.target.value))}
                            className="w-full accent-violet-600"
                          />
                          <div className="flex justify-between text-xs text-slate-500 mt-1">
                            <span>Instant</span>
                            <span>15s</span>
                            <span>30s</span>
                          </div>
                        </div>

                        <div>
                          <Label>Background Color</Label>
                          <div className="flex gap-3 mt-1.5">
                            <input
                              type="color"
                              value={config.config.popup.backgroundColor}
                              onChange={(e) => updateConfig('config.popup.backgroundColor', e.target.value)}
                              className="h-10 w-20 rounded border border-slate-200"
                            />
                            <Input
                              value={config.config.popup.backgroundColor}
                              onChange={(e) => updateConfig('config.popup.backgroundColor', e.target.value)}
                              className="flex-1"
                            />
                          </div>
                        </div>

                        <div>
                          <Label>Text Color</Label>
                          <div className="flex gap-3 mt-1.5">
                            <input
                              type="color"
                              value={config.config.popup.textColor}
                              onChange={(e) => updateConfig('config.popup.textColor', e.target.value)}
                              className="h-10 w-20 rounded border border-slate-200"
                            />
                            <Input
                              value={config.config.popup.textColor}
                              onChange={(e) => updateConfig('config.popup.textColor', e.target.value)}
                              className="flex-1"
                            />
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {activeTab === 'animation' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 mb-1 flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-violet-600" />
                        Animations
                      </h3>
                      <p className="text-sm text-slate-500 mb-6">Customize widget button animations</p>
                    </div>

                    <div>
                      <Label>Animation Style</Label>
                      <div className="grid grid-cols-2 gap-3 mt-2">
                        {[
                          { value: 'bounce', label: 'Bounce', desc: 'Playful bouncing effect' },
                          { value: 'slide', label: 'Slide', desc: 'Smooth sliding motion' },
                          { value: 'fade', label: 'Fade', desc: 'Gentle fade in/out' },
                          { value: 'scale', label: 'Scale', desc: 'Growing/shrinking effect' },
                          { value: 'none', label: 'None', desc: 'No animation' }
                        ].map(anim => (
                          <button
                            key={anim.value}
                            onClick={() => updateConfig('config.animation.style', anim.value)}
                            className={`p-4 border-2 rounded-lg text-left transition-all ${
                              config.config.animation.style === anim.value
                                ? 'border-emerald-500 bg-emerald-50'
                                : 'border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <div className="font-semibold text-sm text-slate-900 mb-1">{anim.label}</div>
                            <div className="text-xs text-slate-500">{anim.desc}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <Label>Transition Speed</Label>
                      <Select
                        value={config.config.animation.speed}
                        onValueChange={(value) => updateConfig('config.animation.speed', value)}
                      >
                        <SelectTrigger className="mt-1.5">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="slow">Slow</SelectItem>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="fast">Fast</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-lg border border-slate-200">
                      <div>
                        <p className="font-medium text-slate-900">Enable entrance animation</p>
                        <p className="text-sm text-slate-500 mt-1">Animate when widget first appears</p>
                      </div>
                      <Switch
                        checked={config.config.animation.enableEntrance}
                        onCheckedChange={(checked) => updateConfig('config.animation.enableEntrance', checked)}
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'advanced' && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">Embed Code</h3>
                    <div className="bg-slate-900 rounded-lg p-4">
                      <code className="text-sm text-emerald-400 font-mono block overflow-x-auto whitespace-pre">
                        {`<iframe\n  src="${window.location.origin}${createPageUrl('DemoPreview')}?id=${config.shareable_link || demoId || 'DEMO_ID'}"\n  width="400"\n  height="600"\n  frameborder="0"\n></iframe>`}
                      </code>
                    </div>
                    <Button variant="outline" className="w-full" onClick={handleCopyEmbedCode} disabled={!demoId}>
                      <Copy className="w-4 h-4 mr-2" />
                      Copy embed code
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Live Preview */}
            <Card>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">Live Preview</h3>
                    <p className="text-sm text-slate-500">See changes in real-time</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setPreviewDevice('desktop')}
                      className={previewDevice === 'desktop' ? 'bg-violet-100 text-violet-700' : ''}
                    >
                      <Monitor className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setPreviewDevice('tablet')}
                      className={previewDevice === 'tablet' ? 'bg-violet-100 text-violet-700' : ''}
                    >
                      <Tablet className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setPreviewDevice('mobile')}
                      className={previewDevice === 'mobile' ? 'bg-violet-100 text-violet-700' : ''}
                    >
                      <Smartphone className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-lg p-8 min-h-[600px] flex items-center justify-center">
                  <div
                    className="transition-all relative bg-white/5 backdrop-blur-sm rounded-2xl overflow-hidden"
                    style={{
                      width: previewDevice === 'desktop' ? `${config.config.layout.desktopWidth}px` :
                             previewDevice === 'tablet' ? `${config.config.layout.tabletWidth}px` :
                             `${config.config.layout.mobileWidth}px`,
                      height: previewDevice === 'desktop' ? `${config.config.layout.desktopHeight}px` :
                              previewDevice === 'tablet' ? `${config.config.layout.tabletHeight}px` :
                              `${config.config.layout.mobileHeight}px`
                    }}
                  >
                    <VoiceAIWidget
                      key={JSON.stringify(config.config)}
                      config={config.config}
                      agentName={config.agent_name || 'AI Agent'}
                      previewMode={true}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}