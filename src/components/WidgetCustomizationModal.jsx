import React, { useState } from 'react';
import { X, Save, Monitor, Tablet, Smartphone, Sparkles, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import VoiceAIWidget from './VoiceAIWidget';

export default function WidgetCustomizationModal({ open, onClose, widgetConfig, onSave }) {
  const [config, setConfig] = useState(widgetConfig);
  const [previewDevice, setPreviewDevice] = useState('desktop');
  const [activeTab, setActiveTab] = useState('general');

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

  const handleSave = () => {
    onSave(config);
    onClose();
  };

  const handleLogoUpload = async (e, field) => {
    const file = e.target.files[0];
    if (file) {
      // Upload logic here
      const reader = new FileReader();
      reader.onload = (event) => {
        updateConfig(field, event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Customize Widget</DialogTitle>
        </DialogHeader>

        <div className="grid lg:grid-cols-2 gap-6 mt-4">
          {/* Configuration */}
          <div>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid grid-cols-6 w-full">
                <TabsTrigger value="general">General</TabsTrigger>
                <TabsTrigger value="appearance">Appearance</TabsTrigger>
                <TabsTrigger value="branding">Branding</TabsTrigger>
                <TabsTrigger value="layout">Layout</TabsTrigger>
                <TabsTrigger value="popup">Popup</TabsTrigger>
                <TabsTrigger value="animation">Animation</TabsTrigger>
              </TabsList>

              <TabsContent value="general" className="space-y-4 mt-4">
                <div>
                  <Label>Widget Title</Label>
                  <Input
                    value={config.general.title}
                    onChange={(e) => updateConfig('general.title', e.target.value)}
                    placeholder="My Assistant"
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label>Subtitle</Label>
                  <Input
                    value={config.general.subtitle}
                    onChange={(e) => updateConfig('general.subtitle', e.target.value)}
                    placeholder="We're here to help"
                    className="mt-1.5"
                  />
                </div>
              </TabsContent>

              <TabsContent value="appearance" className="space-y-4 mt-4">
                <div>
                  <Label>Widget Color</Label>
                  <p className="text-xs text-slate-500 mt-1">Color of the closed widget button</p>
                  <div className="flex gap-3 mt-1.5">
                    <input
                      type="color"
                      value={config.appearance.widgetColor}
                      onChange={(e) => updateConfig('appearance.widgetColor', e.target.value)}
                      className="h-10 w-20 rounded border border-slate-200"
                    />
                    <Input
                      value={config.appearance.widgetColor}
                      onChange={(e) => updateConfig('appearance.widgetColor', e.target.value)}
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
                      value={config.appearance.callButtonColor}
                      onChange={(e) => updateConfig('appearance.callButtonColor', e.target.value)}
                      className="h-10 w-20 rounded border border-slate-200"
                    />
                    <Input
                      value={config.appearance.callButtonColor}
                      onChange={(e) => updateConfig('appearance.callButtonColor', e.target.value)}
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
                      value={config.appearance.sphereColor}
                      onChange={(e) => updateConfig('appearance.sphereColor', e.target.value)}
                      className="h-10 w-20 rounded border border-slate-200"
                    />
                    <Input
                      value={config.appearance.sphereColor}
                      onChange={(e) => updateConfig('appearance.sphereColor', e.target.value)}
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
                      value={config.appearance.availableDotColor}
                      onChange={(e) => updateConfig('appearance.availableDotColor', e.target.value)}
                      className="h-10 w-20 rounded border border-slate-200"
                    />
                    <Input
                      value={config.appearance.availableDotColor}
                      onChange={(e) => updateConfig('appearance.availableDotColor', e.target.value)}
                      className="flex-1"
                    />
                  </div>
                </div>

                <div>
                  <Label>Background Color</Label>
                  <div className="flex gap-3 mt-1.5">
                    <input
                      type="color"
                      value={config.appearance.backgroundColor}
                      onChange={(e) => updateConfig('appearance.backgroundColor', e.target.value)}
                      className="h-10 w-20 rounded border border-slate-200"
                    />
                    <Input
                      value={config.appearance.backgroundColor}
                      onChange={(e) => updateConfig('appearance.backgroundColor', e.target.value)}
                      className="flex-1"
                    />
                  </div>
                </div>

                <div>
                  <Label>Text Color</Label>
                  <div className="flex gap-3 mt-1.5">
                    <input
                      type="color"
                      value={config.appearance.textColor}
                      onChange={(e) => updateConfig('appearance.textColor', e.target.value)}
                      className="h-10 w-20 rounded border border-slate-200"
                    />
                    <Input
                      value={config.appearance.textColor}
                      onChange={(e) => updateConfig('appearance.textColor', e.target.value)}
                      className="flex-1"
                    />
                  </div>
                </div>

                <div>
                  <Label>Button Shape</Label>
                  <div className="grid grid-cols-2 gap-3 mt-2">
                    <button
                      onClick={() => updateConfig('appearance.buttonShape', 'circle')}
                      className={`p-3 border-2 rounded-lg transition-all flex items-center justify-center gap-2 ${
                        config.appearance.buttonShape === 'circle'
                          ? 'border-violet-500 bg-violet-50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500" />
                      <span className="text-sm">Circle</span>
                    </button>
                    <button
                      onClick={() => updateConfig('appearance.buttonShape', 'square')}
                      className={`p-3 border-2 rounded-lg transition-all flex items-center justify-center gap-2 ${
                        config.appearance.buttonShape === 'square'
                          ? 'border-violet-500 bg-violet-50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-500" />
                      <span className="text-sm">Square</span>
                    </button>
                  </div>
                </div>

                <div>
                  <Label>Button Icon</Label>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    <button
                      onClick={() => updateConfig('appearance.buttonIcon', 'phone')}
                      className={`p-3 border-2 rounded-lg transition-all ${
                        config.appearance.buttonIcon === 'phone'
                          ? 'border-violet-500 bg-violet-50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="text-center">
                        <div className="w-8 h-8 mx-auto mb-1 rounded-full bg-violet-100 flex items-center justify-center">
                          <svg className="w-4 h-4 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                        </div>
                        <span className="text-xs">Phone</span>
                      </div>
                    </button>
                    <button
                      onClick={() => updateConfig('appearance.buttonIcon', 'agent')}
                      className={`p-3 border-2 rounded-lg transition-all ${
                        config.appearance.buttonIcon === 'agent'
                          ? 'border-violet-500 bg-violet-50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="text-center">
                        <div className="w-8 h-8 mx-auto mb-1 rounded-full bg-violet-100 flex items-center justify-center">
                          <svg className="w-4 h-4 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        </div>
                        <span className="text-xs">Agent</span>
                      </div>
                    </button>
                    <label className={`p-3 border-2 rounded-lg transition-all cursor-pointer ${
                      config.appearance.buttonIcon === 'custom'
                        ? 'border-violet-500 bg-violet-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleLogoUpload(e, 'appearance.buttonIconUrl')}
                        className="hidden"
                      />
                      <div className="text-center">
                        {config.appearance.buttonIconUrl ? (
                          <img src={config.appearance.buttonIconUrl} alt="Custom" className="w-8 h-8 mx-auto mb-1 rounded-full object-cover" />
                        ) : (
                          <div className="w-8 h-8 mx-auto mb-1 rounded-full bg-violet-100 flex items-center justify-center">
                            <svg className="w-4 h-4 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                          </div>
                        )}
                        <span className="text-xs">Custom</span>
                      </div>
                    </label>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="branding" className="space-y-4 mt-4">
                <div>
                  <Label>Logo</Label>
                  <label className="mt-1.5 p-4 border-2 border-dashed border-slate-200 rounded-lg text-center block cursor-pointer hover:border-violet-400 transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleLogoUpload(e, 'branding.companyLogo')}
                      className="hidden"
                    />
                    <p className="text-sm text-slate-500">Click to Upload</p>
                  </label>
                  {config.branding.companyLogo && (
                    <img src={config.branding.companyLogo} alt="Logo" className="mt-2 h-12 mx-auto" />
                  )}
                  <Input
                    value={config.branding.companyLogo}
                    onChange={(e) => updateConfig('branding.companyLogo', e.target.value)}
                    placeholder="Or enter URL"
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label>Company Name</Label>
                  <Input
                    value={config.branding.companyName}
                    onChange={(e) => updateConfig('branding.companyName', e.target.value)}
                    placeholder="Your Company"
                    className="mt-1.5"
                  />
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg border">
                  <div>
                    <p className="font-medium text-sm">Show Branding</p>
                    <p className="text-xs text-slate-500">Display company logo</p>
                  </div>
                  <Switch
                    checked={config.branding.showBranding}
                    onCheckedChange={(checked) => updateConfig('branding.showBranding', checked)}
                  />
                </div>
              </TabsContent>

              <TabsContent value="layout" className="space-y-4 mt-4">
                <div>
                  <Label>Widget Positioning</Label>
                  <div className="grid grid-cols-2 gap-3 mt-2">
                    {[
                      { value: 'bottom-right', label: 'Bottom Right' },
                      { value: 'bottom-left', label: 'Bottom Left' },
                      { value: 'top-right', label: 'Top Right' },
                      { value: 'top-left', label: 'Top Left' }
                    ].map(pos => (
                      <button
                        key={pos.value}
                        onClick={() => updateConfig('layout.position', pos.value)}
                        className={`p-3 border-2 rounded-lg text-sm font-medium transition-all ${
                          config.layout.position === pos.value
                            ? 'border-violet-500 bg-violet-50 text-violet-700'
                            : 'border-slate-200 hover:border-slate-300 text-slate-600'
                        }`}
                      >
                        {pos.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Width (px)</Label>
                    <Input
                      type="number"
                      value={config.layout.width}
                      onChange={(e) => updateConfig('layout.width', parseInt(e.target.value))}
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label>Height (px)</Label>
                    <Input
                      type="number"
                      value={config.layout.height}
                      onChange={(e) => updateConfig('layout.height', parseInt(e.target.value))}
                      className="mt-1.5"
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="popup" className="space-y-4 mt-4">
                <div className="flex items-center justify-between p-4 rounded-lg border border-slate-200">
                  <div>
                    <p className="font-medium text-slate-900">Show popup message</p>
                    <p className="text-sm text-slate-500 mt-1">Display a welcome message after delay</p>
                  </div>
                  <Switch
                    checked={config.popup?.enabled || false}
                    onCheckedChange={(checked) => updateConfig('popup.enabled', checked)}
                  />
                </div>

                {config.popup?.enabled && (
                  <>
                    <div>
                      <Label>Popup Message</Label>
                      <Input
                        value={config.popup?.message || ''}
                        onChange={(e) => updateConfig('popup.message', e.target.value)}
                        placeholder="Hi there! Need any help?"
                        className="mt-1.5"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <Label>Popup delay: {config.popup?.delay || 5} seconds</Label>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="30"
                        value={config.popup?.delay || 5}
                        onChange={(e) => updateConfig('popup.delay', parseInt(e.target.value))}
                        className="w-full accent-violet-600"
                      />
                    </div>

                    <div>
                      <Label>Background Color</Label>
                      <div className="flex gap-3 mt-1.5">
                        <input
                          type="color"
                          value={config.popup?.backgroundColor || '#1e293b'}
                          onChange={(e) => updateConfig('popup.backgroundColor', e.target.value)}
                          className="h-10 w-20 rounded border border-slate-200"
                        />
                        <Input
                          value={config.popup?.backgroundColor || '#1e293b'}
                          onChange={(e) => updateConfig('popup.backgroundColor', e.target.value)}
                          className="flex-1"
                        />
                      </div>
                    </div>

                    <div>
                      <Label>Text Color</Label>
                      <div className="flex gap-3 mt-1.5">
                        <input
                          type="color"
                          value={config.popup?.textColor || '#ffffff'}
                          onChange={(e) => updateConfig('popup.textColor', e.target.value)}
                          className="h-10 w-20 rounded border border-slate-200"
                        />
                        <Input
                          value={config.popup?.textColor || '#ffffff'}
                          onChange={(e) => updateConfig('popup.textColor', e.target.value)}
                          className="flex-1"
                        />
                      </div>
                    </div>
                  </>
                )}
              </TabsContent>

              <TabsContent value="animation" className="space-y-4 mt-4">
                <div>
                  <Label>Animation Style</Label>
                  <div className="grid grid-cols-2 gap-3 mt-2">
                    {[
                      { value: 'bounce', label: 'Bounce', desc: 'Playful bouncing' },
                      { value: 'slide', label: 'Slide', desc: 'Smooth sliding' },
                      { value: 'fade', label: 'Fade', desc: 'Gentle fade' },
                      { value: 'scale', label: 'Scale', desc: 'Growing effect' },
                      { value: 'none', label: 'None', desc: 'No animation' }
                    ].map(anim => (
                      <button
                        key={anim.value}
                        onClick={() => updateConfig('animation.style', anim.value)}
                        className={`p-3 border-2 rounded-lg text-left transition-all ${
                          (config.animation?.style || 'bounce') === anim.value
                            ? 'border-emerald-500 bg-emerald-50'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="font-semibold text-xs text-slate-900 mb-1">{anim.label}</div>
                        <div className="text-xs text-slate-500">{anim.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>Transition Speed</Label>
                  <Select
                    value={config.animation?.speed || 'normal'}
                    onValueChange={(value) => updateConfig('animation.speed', value)}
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
                    checked={config.animation?.enableEntrance !== false}
                    onCheckedChange={(checked) => updateConfig('animation.enableEntrance', checked)}
                  />
                </div>
              </TabsContent>
            </Tabs>

            <div className="flex gap-3 mt-6">
              <Button variant="outline" onClick={onClose} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleSave} className="flex-1 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white">
                <Save className="w-4 h-4 mr-2" />
                Save
              </Button>
            </div>
          </div>

          {/* Live Preview */}
          <div>
            <Card>
              <CardContent className="p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Preview</Label>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setPreviewDevice('desktop')}
                      className={previewDevice === 'desktop' ? 'bg-violet-100' : ''}
                    >
                      <Monitor className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setPreviewDevice('mobile')}
                      className={previewDevice === 'mobile' ? 'bg-violet-100' : ''}
                    >
                      <Smartphone className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-lg p-6 min-h-[500px] flex items-center justify-center">
                  <div
                    className="relative rounded-2xl overflow-hidden"
                    style={{
                      width: `${config.layout.width}px`,
                      height: `${config.layout.height}px`
                    }}
                  >
                    <VoiceAIWidget
                      key={JSON.stringify(config)}
                      config={config}
                      agentName={config.branding.companyName}
                      previewMode={true}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}