import React, { useState, useEffect, useRef } from 'react';
import { 
  Settings as SettingsIcon, User, Building2, Bell, Shield, Key,
  Globe, Palette, Save, Eye, EyeOff, Check, Mail, Phone, Link2, Loader2, Camera
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import ClientAccessManagement from '@/components/dashboard/ClientAccessManagement';
import { LanguageProvider, useLanguage } from '@/components/LanguageContext';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';

function SettingsContent() {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { language, setLanguage } = useLanguage();
  const [selectedLanguage, setSelectedLanguage] = useState(language);
  const [selectedSubAccountId, setSelectedSubAccountId] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef(null);

  // Profile state
  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: 'admin',
    profile_photo: ''
  });

  // Company state
  const [company, setCompany] = useState({
    companyName: '',
    industry: 'healthcare',
    website: '',
    companyPhone: '',
    address: '',
    timezone: 'pst'
  });

  // Notifications state
  const [notifications, setNotifications] = useState({
    newCallReceived: true,
    appointmentBooked: true,
    leadCaptured: true,
    dailySummary: false,
    weeklyReport: true,
    urgentCallsOnly: true,
    hotLeads: false,
    notificationEmail: '',
    notificationPhone: ''
  });

  // Compliance state
  const [compliance, setCompliance] = useState({
    gdprMode: false,
    callRecordingConsent: true,
    dataRetentionPeriod: '90'
  });

  // Preferences state
  const [preferences, setPreferences] = useState({
    dateFormat: 'mdy',
    defaultView: 'overview'
  });

  // 2FA state
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  const { data: subAccounts = [] } = useQuery({
    queryKey: ['subAccounts'],
    queryFn: () => base44.entities.SubAccount.list(),
  });

  // Load user data on mount
  useEffect(() => {
    const loadUserData = async () => {
      try {
        const user = await base44.auth.me();
        if (user) {
          const nameParts = (user.full_name || '').split(' ');
          setProfile({
            firstName: nameParts[0] || '',
            lastName: nameParts.slice(1).join(' ') || '',
            email: user.email || '',
            phone: user.phone || '',
            role: user.role || 'admin',
            profile_photo: user.profile_photo || ''
          });
          
          if (user.company) setCompany(user.company);
          if (user.notifications) setNotifications(user.notifications);
          if (user.compliance) setCompliance(user.compliance);
          if (user.preferences) {
            setPreferences(prev => ({ ...prev, ...user.preferences }));
            if (user.preferences.language) setSelectedLanguage(user.preferences.language);
          }
          if (user.two_factor_enabled !== undefined) setTwoFactorEnabled(user.two_factor_enabled);
        }
      } catch (error) {
        console.error('Error loading user data:', error);
      }
    };
    loadUserData();
  }, []);

  useEffect(() => {
    if (subAccounts.length > 0 && !selectedSubAccountId) {
      setSelectedSubAccountId(subAccounts[0].id);
    }
  }, [subAccounts, selectedSubAccountId]);

  // Handle photo upload
  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error('File size must be less than 2MB');
      return;
    }

    setUploadingPhoto(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setProfile(prev => ({ ...prev, profile_photo: file_url }));
      await base44.auth.updateMe({ profile_photo: file_url });
      toast.success('Profile photo updated!');
    } catch (error) {
      console.error('Error uploading photo:', error);
      toast.error('Failed to upload photo');
    } finally {
      setUploadingPhoto(false);
    }
  };

  // Save Profile
  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await base44.auth.updateMe({
        full_name: `${profile.firstName} ${profile.lastName}`.trim(),
        phone: profile.phone
      });
      toast.success('Profile saved successfully!');
    } catch (error) {
      console.error('Error saving profile:', error);
      toast.error('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  // Save Company
  const handleSaveCompany = async () => {
    setSaving(true);
    try {
      await base44.auth.updateMe({ company });
      toast.success('Company information saved!');
    } catch (error) {
      console.error('Error saving company:', error);
      toast.error('Failed to save company information');
    } finally {
      setSaving(false);
    }
  };

  // Save Notifications
  const handleSaveNotifications = async () => {
    setSaving(true);
    try {
      await base44.auth.updateMe({ notifications });
      toast.success('Notification preferences saved!');
    } catch (error) {
      console.error('Error saving notifications:', error);
      toast.error('Failed to save notification preferences');
    } finally {
      setSaving(false);
    }
  };

  // Save Compliance
  const handleSaveCompliance = async () => {
    setSaving(true);
    try {
      await base44.auth.updateMe({ compliance });
      toast.success('Compliance settings saved!');
    } catch (error) {
      console.error('Error saving compliance:', error);
      toast.error('Failed to save compliance settings');
    } finally {
      setSaving(false);
    }
  };

  // Save Preferences
  const handleSavePreferences = async () => {
    setSaving(true);
    try {
      setLanguage(selectedLanguage);
      await base44.auth.updateMe({ 
        preferred_language: selectedLanguage,
        preferences: { ...preferences, language: selectedLanguage }
      });
      toast.success('Preferences saved!');
      setTimeout(() => window.location.reload(), 500);
    } catch (error) {
      console.error('Error saving preferences:', error);
      toast.error('Failed to save preferences');
    } finally {
      setSaving(false);
    }
  };

  const handleLanguageSave = handleSavePreferences;

  return (
    <DashboardLayout currentPage="Settings">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
          <p className="text-slate-600">Manage your account and preferences</p>
        </div>

        <Tabs defaultValue="profile" className="space-y-6">
          <div className="overflow-x-auto -mx-3 px-3 pb-2">
            <TabsList className="inline-flex w-max lg:w-auto lg:grid lg:grid-cols-7 gap-1">
              <TabsTrigger value="profile" className="text-xs sm:text-sm whitespace-nowrap px-2 sm:px-3">Profile</TabsTrigger>
              <TabsTrigger value="company" className="text-xs sm:text-sm whitespace-nowrap px-2 sm:px-3">Company</TabsTrigger>
              <TabsTrigger value="notifications" className="text-xs sm:text-sm whitespace-nowrap px-2 sm:px-3">Notifications</TabsTrigger>
              <TabsTrigger value="security" className="text-xs sm:text-sm whitespace-nowrap px-2 sm:px-3">Security</TabsTrigger>
              <TabsTrigger value="compliance" className="text-xs sm:text-sm whitespace-nowrap px-2 sm:px-3">Compliance</TabsTrigger>
              <TabsTrigger value="preferences" className="text-xs sm:text-sm whitespace-nowrap px-2 sm:px-3">Preferences</TabsTrigger>
              <TabsTrigger value="client-access" className="text-xs sm:text-sm whitespace-nowrap px-2 sm:px-3">Client Access</TabsTrigger>
            </TabsList>
          </div>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>Update your personal details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-6">
                  <div className="relative">
                    {profile.profile_photo ? (
                      <img 
                        src={profile.profile_photo} 
                        alt="Profile" 
                        className="w-20 h-20 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white text-2xl font-bold">
                        {profile.firstName?.[0]?.toUpperCase() || ''}{profile.lastName?.[0]?.toUpperCase() || ''}
                      </div>
                    )}
                    {uploadingPhoto && (
                      <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                        <Loader2 className="w-6 h-6 text-white animate-spin" />
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handlePhotoUpload}
                      accept="image/jpeg,image/png,image/gif"
                      className="hidden"
                    />
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingPhoto}
                      >
                        <Camera className="w-4 h-4 mr-2" />
                        Change Photo
                      </Button>
                      {profile.profile_photo && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={async () => {
                            try {
                              setProfile(prev => ({ ...prev, profile_photo: '' }));
                              await base44.auth.updateMe({ profile_photo: '' });
                              toast.success('Profile photo removed');
                            } catch (error) {
                              console.error('Error removing photo:', error);
                              toast.error('Failed to remove photo');
                            }
                          }}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">JPG, PNG or GIF. Max 2MB</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input 
                      id="firstName" 
                      value={profile.firstName}
                      onChange={(e) => setProfile(prev => ({ ...prev, firstName: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input 
                      id="lastName" 
                      value={profile.lastName}
                      onChange={(e) => setProfile(prev => ({ ...prev, lastName: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input 
                      id="email" 
                      type="email" 
                      value={profile.email}
                      disabled
                      className="bg-slate-50"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input 
                      id="phone" 
                      type="tel" 
                      value={profile.phone}
                      onChange={(e) => setProfile(prev => ({ ...prev, phone: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Select value={profile.role} disabled>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Administrator</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                      <SelectItem value="user">User</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button 
                  onClick={handleSaveProfile}
                  disabled={saving}
                  className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white"
                >
                  {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Company Tab */}
          <TabsContent value="company" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Company Information</CardTitle>
                <CardDescription>Manage your business details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Company Name</Label>
                    <Input 
                      id="companyName" 
                      value={company.companyName}
                      onChange={(e) => setCompany(prev => ({ ...prev, companyName: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="industry">Industry</Label>
                    <Select 
                      value={company.industry}
                      onValueChange={(value) => setCompany(prev => ({ ...prev, industry: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="healthcare">Healthcare</SelectItem>
                        <SelectItem value="real-estate">Real Estate</SelectItem>
                        <SelectItem value="restaurant">Restaurant</SelectItem>
                        <SelectItem value="professional">Professional Services</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="website">Website</Label>
                    <Input 
                      id="website" 
                      value={company.website}
                      onChange={(e) => setCompany(prev => ({ ...prev, website: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="companyPhone">Business Phone</Label>
                    <Input 
                      id="companyPhone" 
                      value={company.companyPhone}
                      onChange={(e) => setCompany(prev => ({ ...prev, companyPhone: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Business Address</Label>
                  <Textarea 
                    id="address" 
                    value={company.address}
                    onChange={(e) => setCompany(prev => ({ ...prev, address: e.target.value }))}
                    rows={2} 
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select 
                    value={company.timezone}
                    onValueChange={(value) => setCompany(prev => ({ ...prev, timezone: value }))}
                  >
                    <SelectTrigger className="w-64">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pst">Pacific Time (PST)</SelectItem>
                      <SelectItem value="mst">Mountain Time (MST)</SelectItem>
                      <SelectItem value="cst">Central Time (CST)</SelectItem>
                      <SelectItem value="est">Eastern Time (EST)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button 
                  onClick={handleSaveCompany}
                  disabled={saving}
                  className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white"
                >
                  {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Notification Preferences</CardTitle>
                <CardDescription>Choose how you want to be notified</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Notification Contact Info */}
                <div className="space-y-4 p-4 bg-violet-50 rounded-lg border border-violet-200">
                  <h3 className="font-medium text-slate-900 flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Notification Contact Details
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="notificationEmail">Email for Notifications</Label>
                      <Input 
                        id="notificationEmail"
                        type="email"
                        placeholder="notifications@example.com"
                        value={notifications.notificationEmail || ''}
                        onChange={(e) => setNotifications(prev => ({ ...prev, notificationEmail: e.target.value }))}
                      />
                      <p className="text-xs text-slate-500">Email address where you'll receive notifications</p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="notificationPhone">Phone for SMS Notifications</Label>
                      <Input 
                        id="notificationPhone"
                        type="tel"
                        placeholder="+1 (555) 123-4567"
                        value={notifications.notificationPhone || ''}
                        onChange={(e) => setNotifications(prev => ({ ...prev, notificationPhone: e.target.value }))}
                      />
                      <p className="text-xs text-slate-500">Phone number for SMS alerts</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-medium text-slate-900">Email Notifications</h3>
                  <div className="space-y-4">
                    {[
                      { key: 'newCallReceived', label: 'New call received', description: 'Get notified when a new call comes in' },
                      { key: 'appointmentBooked', label: 'Appointment booked', description: 'When an appointment is scheduled' },
                      { key: 'leadCaptured', label: 'Lead captured', description: 'New leads from calls' },
                      { key: 'dailySummary', label: 'Daily summary', description: 'End of day performance report' },
                      { key: 'weeklyReport', label: 'Weekly report', description: 'Weekly analytics digest' },
                    ].map((item) => (
                      <div key={item.key} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                        <div>
                          <p className="font-medium text-slate-900">{item.label}</p>
                          <p className="text-sm text-slate-500">{item.description}</p>
                        </div>
                        <Switch 
                          checked={notifications[item.key]}
                          onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, [item.key]: checked }))}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-medium text-slate-900">SMS Notifications</h3>
                  <div className="space-y-4">
                    {[
                      { key: 'urgentCallsOnly', label: 'Urgent calls only', description: 'Transferred or missed calls' },
                      { key: 'hotLeads', label: 'Hot leads', description: 'High-priority lead alerts' },
                    ].map((item) => (
                      <div key={item.key} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                        <div>
                          <p className="font-medium text-slate-900">{item.label}</p>
                          <p className="text-sm text-slate-500">{item.description}</p>
                        </div>
                        <Switch 
                          checked={notifications[item.key]}
                          onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, [item.key]: checked }))}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <Button 
                  onClick={handleSaveNotifications}
                  disabled={saving}
                  className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white"
                >
                  {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Save Preferences
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Security Settings</CardTitle>
                <CardDescription>Manage your password and security options</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h3 className="font-medium text-slate-900">Change Password</h3>
                  <div className="max-w-md space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="currentPassword">Current Password</Label>
                      <div className="relative">
                        <Input 
                          id="currentPassword" 
                          type={showCurrentPassword ? 'text' : 'password'}
                          placeholder="••••••••"
                        />
                        <button
                          type="button"
                          onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                          {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="newPassword">New Password</Label>
                      <div className="relative">
                        <Input 
                          id="newPassword" 
                          type={showNewPassword ? 'text' : 'password'}
                          placeholder="••••••••"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                          {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm New Password</Label>
                      <div className="relative">
                        <Input 
                          id="confirmPassword" 
                          type={showConfirmPassword ? 'text' : 'password'}
                          placeholder="••••••••"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                          {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                    <Button variant="outline">Update Password</Button>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-200 space-y-4">
                  <h3 className="font-medium text-slate-900">Two-Factor Authentication</h3>
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <div>
                      <p className="font-medium text-slate-900">Enable 2FA</p>
                      <p className="text-sm text-slate-500">Add an extra layer of security to your account</p>
                    </div>
                    <Switch />
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-200 space-y-4">
                  <h3 className="font-medium text-slate-900">Active Sessions</h3>
                  <p className="text-sm text-slate-500 mb-3">Your current active session</p>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                          <Globe className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">
                            {typeof navigator !== 'undefined' ? (
                              navigator.userAgent.includes('Chrome') ? 'Chrome' :
                              navigator.userAgent.includes('Firefox') ? 'Firefox' :
                              navigator.userAgent.includes('Safari') ? 'Safari' :
                              navigator.userAgent.includes('Edge') ? 'Edge' : 'Browser'
                            ) : 'Browser'} on {typeof navigator !== 'undefined' ? (
                              navigator.userAgent.includes('Windows') ? 'Windows' :
                              navigator.userAgent.includes('Mac') ? 'MacOS' :
                              navigator.userAgent.includes('Linux') ? 'Linux' :
                              navigator.userAgent.includes('Android') ? 'Android' :
                              navigator.userAgent.includes('iPhone') ? 'iPhone' : 'Device'
                            ) : 'Device'}
                          </p>
                          <p className="text-sm text-slate-500">Current session • Last activity: Just now</p>
                        </div>
                      </div>
                      <Badge className="bg-emerald-100 text-emerald-700">Active</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

          </TabsContent>

          {/* Compliance Tab */}
          <TabsContent value="compliance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Data Protection</CardTitle>
                <CardDescription>Configure GDPR and data retention settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <div>
                      <p className="font-medium text-slate-900">GDPR Mode</p>
                      <p className="text-sm text-slate-500">Automatically delete call logs after 30 days and mask PII</p>
                    </div>
                    <Switch 
                      checked={compliance.gdprMode}
                      onCheckedChange={(checked) => setCompliance(prev => ({ ...prev, gdprMode: checked }))}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <div>
                      <p className="font-medium text-slate-900">Call Recording Consent</p>
                      <p className="text-sm text-slate-500">Play "This call is being recorded" message before connecting agent</p>
                    </div>
                    <Switch 
                      checked={compliance.callRecordingConsent}
                      onCheckedChange={(checked) => setCompliance(prev => ({ ...prev, callRecordingConsent: checked }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Data Retention Period</Label>
                    <Select 
                      value={compliance.dataRetentionPeriod}
                      onValueChange={(value) => setCompliance(prev => ({ ...prev, dataRetentionPeriod: value }))}
                    >
                      <SelectTrigger className="w-64">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="30">30 days</SelectItem>
                        <SelectItem value="90">90 days</SelectItem>
                        <SelectItem value="180">180 days</SelectItem>
                        <SelectItem value="365">1 year</SelectItem>
                        <SelectItem value="unlimited">Unlimited</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button 
                  onClick={handleSaveCompliance}
                  disabled={saving}
                  className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white"
                >
                  {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Save Compliance Settings
                </Button>
              </CardContent>
            </Card>

            <Card className="border-amber-200 bg-amber-50">
              <CardHeader>
                <CardTitle className="text-amber-800 flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Certifications & Compliance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-amber-700 mb-4">Your data is protected with enterprise-grade security.</p>
                <div className="flex flex-wrap gap-3">
                  <Badge className="bg-amber-200 text-amber-800">SOC 2 Type II</Badge>
                  <Badge className="bg-amber-200 text-amber-800">GDPR Compliant</Badge>
                  <Badge className="bg-amber-200 text-amber-800">HIPAA Ready</Badge>
                  <Badge className="bg-amber-200 text-amber-800">256-bit Encryption</Badge>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Preferences Tab */}
          <TabsContent value="preferences" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Display Preferences</CardTitle>
                <CardDescription>Customize your dashboard experience</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Language</Label>
                  <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fr">🇫🇷 French (Français)</SelectItem>
                      <SelectItem value="en">🇬🇧 English</SelectItem>
                      <SelectItem value="de">🇩🇪 German (Deutsch)</SelectItem>
                      <SelectItem value="ar">🇸🇦 Arabic (العربية)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Date Format</Label>
                  <Select 
                    value={preferences.dateFormat}
                    onValueChange={(value) => setPreferences(prev => ({ ...prev, dateFormat: value }))}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mdy">MM/DD/YYYY</SelectItem>
                      <SelectItem value="dmy">DD/MM/YYYY</SelectItem>
                      <SelectItem value="ymd">YYYY-MM-DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Default Dashboard View</Label>
                  <Select 
                    value={preferences.defaultView}
                    onValueChange={(value) => setPreferences(prev => ({ ...prev, defaultView: value }))}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="overview">Overview</SelectItem>
                      <SelectItem value="calls">Calls</SelectItem>
                      <SelectItem value="analytics">Analytics</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button 
                  onClick={handleSavePreferences}
                  disabled={saving}
                  className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white"
                >
                  {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Save Preferences
                </Button>
              </CardContent>
            </Card>
            </TabsContent>

            {/* Client Access Tab */}
            <TabsContent value="client-access" className="space-y-6">
            <Card>
             <CardHeader>
               <CardTitle className="flex items-center gap-2">
                 <Link2 className="w-5 h-5" />
                 Client Access Links
               </CardTitle>
               <CardDescription>Create and manage shareable dashboard links for your clients</CardDescription>
             </CardHeader>
             <CardContent className="space-y-6">
               <div className="space-y-2">
                 <Label>Select Sub-Account</Label>
                 <Select value={selectedSubAccountId} onValueChange={setSelectedSubAccountId}>
                   <SelectTrigger className="w-full max-w-md">
                     <SelectValue placeholder="Choose a sub-account..." />
                   </SelectTrigger>
                   <SelectContent>
                     {subAccounts.map((account) => (
                       <SelectItem key={account.id} value={account.id}>
                         {account.name}
                       </SelectItem>
                     ))}
                   </SelectContent>
                 </Select>
               </div>
               {selectedSubAccountId && <ClientAccessManagement subAccountId={selectedSubAccountId} />}
             </CardContent>
            </Card>
            </TabsContent>
            </Tabs>
            </div>
            </DashboardLayout>
            );
            }

            export default function Settings() {
              return <SettingsContent />;
            }