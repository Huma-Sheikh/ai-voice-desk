import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { 
  LayoutDashboard, Phone, Calendar, Users, Bot, 
  PhoneCall, Link2, BarChart3, Settings, CreditCard,
  ChevronLeft, ChevronRight, LogOut, Bell, Search,
  Headphones, HelpCircle, Sparkles, Building2, Plus,
  CheckCircle2, Zap, BookOpen, Share2, FlaskConical, Menu, X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/components/LanguageContext';
import { useQuery } from '@tanstack/react-query';
import GlobalSearch from '@/components/dashboard/GlobalSearch';
import NotificationCenter from '@/components/dashboard/NotificationCenter';

function UserMenu() {
  const { t } = useLanguage();
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const initials = user?.full_name 
    ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="gap-2 px-2">
          {user?.profile_photo ? (
            <img src={user.profile_photo} alt="Profile" className="w-8 h-8 rounded-full object-cover" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white font-medium text-sm">
              {initials}
            </div>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <div>
            <p className="font-medium">{user?.full_name || 'User'}</p>
            <p className="text-xs text-slate-500">{user?.email || ''}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to={createPageUrl('Settings')} className="flex items-center">
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to={createPageUrl('Billing')} className="flex items-center">
            <CreditCard className="w-4 h-4 mr-2" />
            Billing
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem 
          className="text-red-600 cursor-pointer"
          onClick={() => base44.auth.logout('/')}
        >
          <LogOut className="w-4 h-4 mr-2" />
          {t('logout')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function DashboardLayout({ children, currentPage }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSubAccounts, setShowSubAccounts] = useState(false);
  const [currentSubAccount, setCurrentSubAccount] = useState(null);
  const [subAccounts, setSubAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    loadSubAccounts();
  }, []);

  const loadSubAccounts = async () => {
    try {
      const user = await base44.auth.me();
      const accounts = await base44.entities.SubAccount.filter({ owner_id: user.id });
      
      if (accounts.length === 0) {
        const defaultAccount = await base44.entities.SubAccount.create({
          name: 'Main Account',
          owner_id: user.id,
          status: 'active',
          integrations: {}
        });
        setSubAccounts([defaultAccount]);
        setCurrentSubAccount(defaultAccount);
        localStorage.setItem('currentSubAccountId', defaultAccount.id);
      } else {
        setSubAccounts(accounts);
        const savedId = localStorage.getItem('currentSubAccountId');
        const validSaved = accounts.find(a => a.id === savedId);
        const selected = validSaved || accounts[0];
        setCurrentSubAccount(selected);
        localStorage.setItem('currentSubAccountId', selected.id);
      }
    } catch (error) {
      console.error('Failed to load sub-accounts:', error);
    } finally {
      setLoading(false);
    }
  };

  const navItems = [
    { icon: LayoutDashboard, labelKey: 'dashboard', page: 'Dashboard' },
    { icon: Phone, labelKey: 'calls', page: 'Calls' },
    { icon: Calendar, labelKey: 'calendar', page: 'Calendar' },
    { icon: Users, labelKey: 'leads', page: 'Leads' },
    { icon: Bot, labelKey: 'agents', page: 'AIAgents' },
    { icon: FlaskConical, labelKey: 'abTesting', page: 'ABTesting' },
    { icon: BarChart3, labelKey: 'agentAnalytics', page: 'AgentAnalytics' },
    { icon: BookOpen, labelKey: 'knowledgeManager', page: 'KnowledgeBaseManager' },
    { icon: Headphones, labelKey: 'voiceLibrary', page: 'VoiceLibrary' },
    { icon: Sparkles, labelKey: 'demoGallery', page: 'DemoGallery' },
    { icon: PhoneCall, labelKey: 'phoneNumbers', page: 'PhoneNumbers' },
    { icon: Link2, labelKey: 'integrations', page: 'Integrations' },
  ];

  const bottomNavItems = [
    { icon: Settings, labelKey: 'settings', page: 'Settings' },
    { icon: CreditCard, labelKey: 'billing', page: 'Billing' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed left-0 top-0 h-full bg-white border-r border-slate-200 z-50 transition-all duration-300 
          ${collapsed ? 'w-20' : 'w-64'}
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="flex flex-col h-full">
                  {/* Logo */}
                  <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <Link to={createPageUrl('Home')} className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center flex-shrink-0">
                        <Headphones className="w-5 h-5 text-white" />
                      </div>
                      {!collapsed && <span className="text-lg font-bold text-slate-900">Kallee</span>}
                    </Link>
                    {/* Mobile close button */}
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="lg:hidden"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <X className="w-5 h-5" />
                    </Button>
                  </div>

                    {/* Sub-Account Selector */}
                    {!collapsed && (
                    <div className="px-4 py-3 border-b border-slate-100 relative">
                      {currentSubAccount && (
                        <button
                          onClick={() => setShowSubAccounts(!showSubAccounts)}
                          className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors"
                        >
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                              {currentSubAccount.name[0]}
                            </div>
                            <div className="flex-1 min-w-0 text-left">
                              <p className="text-sm font-semibold text-slate-900 truncate">{currentSubAccount.name}</p>
                              <p className="text-xs text-slate-500">Click to switch</p>
                            </div>
                          </div>
                          <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform flex-shrink-0 ${showSubAccounts ? 'rotate-90' : ''}`} />
                        </button>
                      )}

                      {/* Dropdown */}
                      {showSubAccounts && (
                        <div className="absolute left-4 right-4 top-full mt-1 bg-white rounded-xl shadow-xl border border-slate-200 z-50 max-h-80 overflow-y-auto">
                          <div className="p-2">
                            {subAccounts.map((account) => (
                              <button
                                key={account.id}
                                onClick={() => {
                                  localStorage.setItem('currentSubAccountId', account.id);
                                  window.location.reload();
                                }}
                                className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors mb-1 ${
                                  currentSubAccount.id === account.id 
                                    ? 'bg-violet-50 ring-2 ring-violet-500' 
                                    : 'hover:bg-slate-50'
                                }`}
                              >
                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white font-bold text-sm">
                                  {account.name[0]}
                                </div>
                                <div className="flex-1 text-left">
                                  <p className="text-sm font-medium text-slate-900">{account.name}</p>
                                  <Badge className={`mt-1 ${account.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                                    {account.status}
                                  </Badge>
                                </div>
                                {currentSubAccount.id === account.id && (
                                  <CheckCircle2 className="w-5 h-5 text-violet-600" />
                                )}
                              </button>
                            ))}
                          </div>
                          <div className="border-t border-slate-100 p-2">
                            <Link to={createPageUrl('SubAccounts')}>
                              <button 
                                className="w-full flex items-center gap-2 p-3 rounded-lg hover:bg-slate-50 transition-colors text-violet-600 font-medium"
                                onClick={() => setShowSubAccounts(false)}
                              >
                                <Plus className="w-4 h-4" />
                                Create New Sub-Account
                              </button>
                            </Link>
                          </div>
                        </div>
                      )}
                    </div>
                    )}

                    {/* Nav Items */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const isActive = currentPage === item.page;
              return (
                <Link
                  key={item.page}
                  to={createPageUrl(item.page)}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                    isActive 
                      ? 'bg-violet-50 text-violet-700' 
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <item.icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-violet-600' : ''}`} />
                  {!collapsed && <span className="font-medium">{t(item.labelKey)}</span>}
                </Link>
              );
            })}
          </nav>

          {/* Bottom Nav */}
          <div className="p-4 border-t border-slate-100 space-y-1">
            {bottomNavItems.map((item) => {
              const isActive = currentPage === item.page;
              return (
                <Link
                  key={item.page}
                  to={createPageUrl(item.page)}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                    isActive 
                      ? 'bg-violet-50 text-violet-700' 
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <item.icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-violet-600' : ''}`} />
                  {!collapsed && <span className="font-medium">{t(item.labelKey)}</span>}
                </Link>
              );
            })}

            {/* Collapse Button */}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl w-full text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all"
            >
              {collapsed ? (
                <ChevronRight className="w-5 h-5" />
              ) : (
                <>
                  <ChevronLeft className="w-5 h-5" />
                  <span className="font-medium">{t('collapse')}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`flex-1 transition-all duration-300 ${collapsed ? 'lg:ml-20' : 'lg:ml-64'} ml-0`}>
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-3 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            {/* Mobile menu button */}
            <Button 
              variant="ghost" 
              size="icon" 
              className="lg:hidden flex-shrink-0"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </Button>

            <div className="hidden sm:flex items-center gap-4 flex-1 max-w-xl">
              <GlobalSearch placeholder={t('search') + '...'} />
            </div>

            <div className="flex items-center gap-2 sm:gap-4 ml-auto">
              {/* Plan Badge - hidden on mobile */}
              <Badge className="hidden md:flex bg-violet-100 text-violet-700 hover:bg-violet-100 font-medium">
                <Sparkles className="w-3 h-3 mr-1" />
                Pro Plan
              </Badge>

              {/* Help */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-slate-500 hover:text-slate-700">
                    <HelpCircle className="w-5 h-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem asChild>
                    <Link to={createPageUrl('ContactSupport')} className="flex items-center cursor-pointer">
                      <HelpCircle className="w-4 h-4 mr-2" />
                      <div>
                        <p className="font-medium">Need help?</p>
                        <p className="text-xs text-slate-500">Contact Support</p>
                      </div>
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Notifications */}
              <NotificationCenter />

              {/* User Menu */}
              <UserMenu />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-3 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}