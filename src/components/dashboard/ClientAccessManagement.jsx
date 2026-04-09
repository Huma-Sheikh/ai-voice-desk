import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Trash2, Eye, EyeOff, Copy, RefreshCw, 
  ExternalLink, AlertCircle, Loader2, CheckCircle2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function ClientAccessManagement({ subAccountId: propSubAccountId }) {
  const queryClient = useQueryClient();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newLinkName, setNewLinkName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState({});
  const [copiedLink, setCopiedLink] = useState(null);

  // Get subAccountId from localStorage if not provided as prop
  const subAccountId = propSubAccountId || localStorage.getItem('selectedSubAccountId');

  // Fetch client access links
  const { data: accessLinks = [], isLoading } = useQuery({
    queryKey: ['clientAccessLinks', subAccountId],
    queryFn: () => base44.entities.ShareableClientLink.filter({
      sub_account_id: subAccountId
    }),
    enabled: !!subAccountId
  });

  // Create new access link
  const createMutation = useMutation({
    mutationFn: async (data) => {
      const linkId = Math.random().toString(36).substring(2, 11);
      
      // Hash password
      const encoder = new TextEncoder();
      const encodedPassword = encoder.encode(data.password);
      const hashBuffer = await crypto.subtle.digest('SHA-256', encodedPassword);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const passwordHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

      return base44.entities.ShareableClientLink.create({
        sub_account_id: subAccountId,
        link_id: linkId,
        access_username: data.username,
        access_password_hash: passwordHash,
        access_password_plain: data.password,
        name: data.name,
        is_active: true
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clientAccessLinks', subAccountId] });
      setNewLinkName('');
      setNewUsername('');
      setNewPassword('');
      setShowCreateForm(false);
      toast.success('Client access link created!');
    },
    onError: (err) => {
      toast.error('Failed to create access link');
      console.error(err);
    }
  });

  // Delete access link
  const deleteMutation = useMutation({
    mutationFn: (linkId) => base44.entities.ShareableClientLink.delete(linkId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clientAccessLinks', subAccountId] });
      toast.success('Access link deleted');
    },
    onError: () => {
      toast.error('Failed to delete access link');
    }
  });

  // Toggle active status
  const toggleActiveMutation = useMutation({
    mutationFn: ({ linkId, isActive }) =>
      base44.entities.ShareableClientLink.update(linkId, { is_active: !isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clientAccessLinks', subAccountId] });
      toast.success('Status updated');
    }
  });

  const handleCreateLink = async (e) => {
    e.preventDefault();
    if (!newLinkName || !newUsername || !newPassword) {
      toast.error('Please fill in all fields');
      return;
    }
    if (!subAccountId) {
      toast.error('Sub-account is required');
      return;
    }
    await createMutation.mutateAsync({
      name: newLinkName,
      username: newUsername,
      password: newPassword
    });
  };

  const getClientLoginUrl = (linkId) => {
    return `https://kallee.io/api/functions/clientLoginPage?link=${linkId}`;
  };

  const copyToClipboard = (text, linkId) => {
    navigator.clipboard.writeText(text);
    setCopiedLink(linkId);
    setTimeout(() => setCopiedLink(null), 2000);
  };

  if (!subAccountId) {
    return (
      <Alert className="border-amber-200 bg-amber-50">
        <AlertCircle className="h-4 w-4 text-amber-600" />
        <AlertDescription className="text-amber-800">
          Please select a sub-account to manage client access links.
        </AlertDescription>
      </Alert>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 text-violet-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Client Dashboard Access</h3>
          <p className="text-sm text-slate-600 mt-1">Create shareable links for your clients</p>
        </div>
        <Button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Access Link
        </Button>
      </div>

      {/* Create Form */}
      <AnimatePresence>
        {showCreateForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Card className="border-2 border-violet-200 bg-violet-50">
              <CardHeader>
                <CardTitle>Create New Client Access Link</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateLink} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-900 mb-2">
                      Client Name
                    </label>
                    <Input
                      type="text"
                      value={newLinkName}
                      onChange={(e) => setNewLinkName(e.target.value)}
                      placeholder="e.g., Acme Corp Dashboard"
                      disabled={createMutation.isPending}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-900 mb-2">
                        Username
                      </label>
                      <Input
                        type="text"
                        value={newUsername}
                        onChange={(e) => setNewUsername(e.target.value)}
                        placeholder="e.g., acme_user"
                        disabled={createMutation.isPending}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-900 mb-2">
                        Password
                      </label>
                      <Input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Create a strong password"
                        disabled={createMutation.isPending}
                      />
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      type="submit"
                      disabled={createMutation.isPending}
                      className="bg-violet-600 hover:bg-violet-700"
                    >
                      {createMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Creating...
                        </>
                      ) : (
                        'Create Link'
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowCreateForm(false)}
                      disabled={createMutation.isPending}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Links List */}
      <div className="space-y-3">
        {accessLinks.length > 0 ? (
          accessLinks.map((link) => (
            <motion.div
              key={link.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className={`${link.is_active ? 'border-slate-200' : 'border-slate-100 bg-slate-50'}`}>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-slate-900">{link.name}</h4>
                          {link.is_active ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-100 text-green-800 text-xs font-medium">
                              <CheckCircle2 className="w-3 h-3" />
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-slate-200 text-slate-800 text-xs font-medium">
                              Inactive
                            </span>
                          )}
                        </div>
                        {link.last_accessed && (
                          <p className="text-xs text-slate-600 mt-1">
                            Last accessed: {new Date(link.last_accessed).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteMutation.mutate(link.id)}
                        disabled={deleteMutation.isPending}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    {/* Credentials */}
                    <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-lg">
                      <div>
                        <label className="text-xs font-medium text-slate-600">Username</label>
                        <div className="flex items-center gap-2 mt-2">
                          <code className="text-sm font-mono text-slate-900 flex-1 truncate">
                            {link.access_username}
                          </code>
                          <button
                            onClick={() => copyToClipboard(link.access_username, `user-${link.id}`)}
                            className="p-1 hover:bg-slate-200 rounded"
                          >
                            {copiedLink === `user-${link.id}` ? (
                              <CheckCircle2 className="w-4 h-4 text-green-600" />
                            ) : (
                              <Copy className="w-4 h-4 text-slate-600" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-medium text-slate-600">Password</label>
                        <div className="flex items-center gap-2 mt-2">
                          <code className="text-sm font-mono flex-1 truncate text-slate-900">
                            {showPasswords[link.id] 
                              ? (link.access_password_plain || <span className="text-slate-400 italic text-xs">Password not stored - recreate link to see it</span>) 
                              : '••••••••'}
                          </code>
                          {link.access_password_plain && (
                            <button
                              onClick={() => copyToClipboard(link.access_password_plain, `pass-${link.id}`)}
                              className="p-1 hover:bg-slate-200 rounded"
                            >
                              {copiedLink === `pass-${link.id}` ? (
                                <CheckCircle2 className="w-4 h-4 text-green-600" />
                              ) : (
                                <Copy className="w-4 h-4 text-slate-600" />
                              )}
                            </button>
                          )}
                          <button
                            onClick={() => setShowPasswords(prev => ({
                              ...prev,
                              [link.id]: !prev[link.id]
                            }))}
                            className="p-1 hover:bg-slate-200 rounded"
                          >
                            {showPasswords[link.id] ? (
                              <EyeOff className="w-4 h-4 text-slate-600" />
                            ) : (
                              <Eye className="w-4 h-4 text-slate-600" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Access Link */}
                    <div>
                      <label className="text-xs font-medium text-slate-600">Access Link</label>
                      <div className="flex items-center gap-2 mt-2">
                        <Input
                          type="text"
                          value={getClientLoginUrl(link.link_id)}
                          readOnly
                          className="bg-slate-50 text-xs"
                        />
                        <button
                          onClick={() => copyToClipboard(getClientLoginUrl(link.link_id), `link-${link.id}`)}
                          className="p-2 hover:bg-slate-200 rounded transition-colors"
                        >
                          {copiedLink === `link-${link.id}` ? (
                            <CheckCircle2 className="w-4 h-4 text-green-600" />
                          ) : (
                            <Copy className="w-4 h-4 text-slate-600" />
                          )}
                        </button>
                        <a
                          href={getClientLoginUrl(link.link_id)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 hover:bg-slate-200 rounded transition-colors"
                        >
                          <ExternalLink className="w-4 h-4 text-slate-600" />
                        </a>
                      </div>
                    </div>

                    {/* Toggle Status */}
                    <div className="flex gap-2">
                      <Button
                        variant={link.is_active ? 'outline' : 'default'}
                        size="sm"
                        onClick={() => toggleActiveMutation.mutate({ linkId: link.id, isActive: link.is_active })}
                        disabled={toggleActiveMutation.isPending}
                      >
                        {link.is_active ? 'Deactivate' : 'Activate'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        ) : (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              No client access links yet. Create one to share the dashboard with your clients.
            </AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
}