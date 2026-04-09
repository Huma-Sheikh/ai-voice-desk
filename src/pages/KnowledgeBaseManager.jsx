import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { 
  ArrowLeft, Plus, Search, FileText, Globe, Upload, Folder,
  MoreVertical, Edit2, Trash2, Copy, Eye, CheckCircle2, Clock,
  AlertCircle, Tag, Filter, Download, RefreshCw, BookOpen,
  Link2, File, Image, Sparkles, ChevronRight, X, Save
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function KnowledgeBaseManager() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showTestModal, setShowTestModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [testQuery, setTestQuery] = useState('');
  const [testResults, setTestResults] = useState(null);
  const [isTestLoading, setIsTestLoading] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);

  const queryClient = useQueryClient();

  const { data: knowledgeItems = [], isLoading } = useQuery({
    queryKey: ['knowledgeBase'],
    queryFn: async () => {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      if (!subAccountId) return [];
      return base44.entities.KnowledgeBase.filter({ sub_account_id: subAccountId });
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      return base44.entities.KnowledgeBase.create({ ...data, sub_account_id: subAccountId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['knowledgeBase']);
      setShowAddModal(false);
      setEditingItem(null);
      toast.success('Article added successfully');
    },
    onError: (error) => {
      toast.error('Error: ' + error.message);
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      return base44.entities.KnowledgeBase.update(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['knowledgeBase']);
      setShowAddModal(false);
      setEditingItem(null);
      toast.success('Article updated');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      return base44.entities.KnowledgeBase.delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['knowledgeBase']);
      toast.success('Article deleted');
    }
  });

  const categories = [
    { id: 'all', name: 'All', icon: Folder, count: knowledgeItems.length },
    { id: 'text', name: 'Text', icon: FileText, count: knowledgeItems.filter(i => i.type === 'text').length },
    { id: 'url', name: 'Web Pages', icon: Globe, count: knowledgeItems.filter(i => i.type === 'url').length },
    { id: 'file', name: 'Files', icon: File, count: knowledgeItems.filter(i => i.type === 'file').length },
  ];

  const filteredItems = knowledgeItems.filter(item => {
    const matchesSearch = item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.content?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.type === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleTestRetrieval = async () => {
    if (!testQuery.trim()) return;
    setIsTestLoading(true);
    try {
      // Simulate retrieval test
      await new Promise(resolve => setTimeout(resolve, 1500));
      setTestResults({
        query: testQuery,
        results: [
          { title: 'Return Policy', relevance: 95, excerpt: 'Returns are accepted within 30 days of purchase...' },
          { title: 'Shipping FAQ', relevance: 78, excerpt: 'Delivery times vary depending on destination...' },
          { title: 'Size Guide', relevance: 45, excerpt: 'Check our guide to find your ideal size...' },
        ]
      });
    } catch (error) {
      toast.error('Error during test');
    } finally {
      setIsTestLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ready':
        return <Badge className="bg-emerald-100 text-emerald-700"><CheckCircle2 className="w-3 h-3 mr-1" /> Ready</Badge>;
      case 'processing':
        return <Badge className="bg-amber-100 text-amber-700"><Clock className="w-3 h-3 mr-1" /> Processing</Badge>;
      case 'error':
        return <Badge className="bg-red-100 text-red-700"><AlertCircle className="w-3 h-3 mr-1" /> Error</Badge>;
      default:
        return <Badge variant="outline"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>;
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'url': return <Globe className="w-4 h-4 text-blue-500" />;
      case 'file': return <File className="w-4 h-4 text-amber-500" />;
      default: return <FileText className="w-4 h-4 text-violet-500" />;
    }
  };

  return (
    <DashboardLayout currentPage="KnowledgeBaseManager">
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
        {/* Sidebar - hidden on mobile, shown as horizontal scroll on tablet */}
        <div className="lg:w-64 flex-shrink-0">
          <div className="flex lg:flex-col gap-4">
            <Card className="flex-1 lg:flex-none">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Categories</CardTitle>
              </CardHeader>
              <CardContent className="p-2">
                <div className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
                  {categories.map(cat => {
                    const Icon = cat.icon;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors whitespace-nowrap ${
                          selectedCategory === cat.id
                            ? 'bg-violet-100 text-violet-700'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4" />
                          {cat.name}
                        </div>
                        <span className="text-xs bg-slate-200 px-2 py-0.5 rounded-full ml-2">{cat.count}</span>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card className="hidden lg:block">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-5 h-5 text-violet-500" />
                  <h3 className="font-medium text-slate-900 text-sm">Retrieval Test</h3>
                </div>
                <p className="text-xs text-slate-500 mb-3">
                  Test how AI retrieves information from your knowledge base.
                </p>
                <Button 
                  variant="outline" 
                  className="w-full text-sm"
                  onClick={() => setShowTestModal(true)}
                >
                  <Search className="w-4 h-4 mr-2" />
                  Test a query
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 min-w-0 space-y-4 lg:space-y-6">
          {/* Header */}
          <div className="flex flex-col gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Knowledge Base</h1>
              <p className="text-sm text-slate-600">Manage information your agents use</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => queryClient.invalidateQueries(['knowledgeBase'])}>
                <RefreshCw className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Refresh</span>
              </Button>
              <Button 
                size="sm"
                className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white"
                onClick={() => { setEditingItem(null); setShowAddModal(true); }}
              >
                <Plus className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Add content</span>
              </Button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              placeholder="Search in knowledge base..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Content Grid */}
          {isLoading ? (
            <div className="text-center py-12">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto text-slate-400" />
              <p className="text-slate-500 mt-2">Loading...</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <BookOpen className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                <h3 className="font-semibold text-slate-900 mb-2">No content found</h3>
                <p className="text-slate-500 mb-4">
                  {searchQuery ? 'No results for your search.' : 'Start by adding content to your knowledge base.'}
                </p>
                <Button onClick={() => setShowAddModal(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add content
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredItems.map((item) => (
                <Card key={item.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                          {getTypeIcon(item.type)}
                        </div>
                        <div>
                          <h3 className="font-medium text-slate-900 text-sm line-clamp-1">{item.title}</h3>
                          <p className="text-xs text-slate-500 capitalize">{item.type}</p>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => { setEditingItem(item); setShowAddModal(true); }}>
                            <Edit2 className="w-4 h-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setPreviewItem(item)}>
                            <Eye className="w-4 h-4 mr-2" />
                            Preview
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => {
                            createMutation.mutate({
                              title: `${item.title} (Copy)`,
                              content: item.content,
                              type: item.type,
                              status: 'processing',
                              metadata: item.metadata
                            });
                          }}>
                            <Copy className="w-4 h-4 mr-2" />
                            Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            className="text-red-600"
                            onClick={() => {
                              if (confirm('Delete this article?')) {
                                deleteMutation.mutate(item.id);
                              }
                            }}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <p className="text-sm text-slate-600 line-clamp-2 mb-3">
                      {item.content?.substring(0, 120)}...
                    </p>

                    <div className="flex items-center justify-between">
                      {getStatusBadge(item.status)}
                      <span className="text-xs text-slate-400">
                        {item.metadata?.word_count || '—'} words
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit article' : 'Add content'}</DialogTitle>
            <DialogDescription>
              Add information that your agents can use to answer questions.
            </DialogDescription>
          </DialogHeader>
          <AddContentForm
            initialData={editingItem}
            onSave={(data) => {
              if (editingItem) {
                updateMutation.mutate({ id: editingItem.id, data });
              } else {
                createMutation.mutate(data);
              }
            }}
            onCancel={() => { setShowAddModal(false); setEditingItem(null); }}
            isLoading={createMutation.isPending || updateMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Preview Modal */}
      <Dialog open={!!previewItem} onOpenChange={(open) => !open && setPreviewItem(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {previewItem && getTypeIcon(previewItem.type)}
              {previewItem?.title}
            </DialogTitle>
            <DialogDescription>
              {previewItem?.type === 'text' ? 'Text content' : 
               previewItem?.type === 'url' ? 'Web page URL' : 'Uploaded file'}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 space-y-4">
            <div className="flex items-center gap-4 text-sm text-slate-500">
              {previewItem && getStatusBadge(previewItem.status)}
              {previewItem?.metadata?.word_count && (
                <span>{previewItem.metadata.word_count} words</span>
              )}
            </div>
            {previewItem?.type === 'url' ? (
              <div className="p-4 bg-slate-50 rounded-lg">
                <a 
                  href={previewItem.content} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-violet-600 hover:underline break-all"
                >
                  {previewItem.content}
                </a>
              </div>
            ) : previewItem?.type === 'file' ? (
              <div className="p-4 bg-slate-50 rounded-lg">
                <a 
                  href={previewItem.content} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-violet-600 hover:underline break-all flex items-center gap-2"
                >
                  <File className="w-4 h-4" />
                  View/Download file
                </a>
              </div>
            ) : (
              <div className="p-4 bg-slate-50 rounded-lg whitespace-pre-wrap text-sm text-slate-700 max-h-96 overflow-y-auto">
                {previewItem?.content}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Test Modal */}
      <Dialog open={showTestModal} onOpenChange={setShowTestModal}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Retrieval Test</DialogTitle>
            <DialogDescription>
              Enter a question to see how AI retrieves relevant information.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="flex gap-2">
              <Input
                placeholder="E.g.: What is your return policy?"
                value={testQuery}
                onChange={(e) => setTestQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleTestRetrieval()}
              />
              <Button onClick={handleTestRetrieval} disabled={isTestLoading}>
                {isTestLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              </Button>
            </div>

            {testResults && (
              <div className="space-y-3">
                <p className="text-sm font-medium text-slate-700">
                  Results for: "{testResults.query}"
                </p>
                {testResults.results.map((result, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-slate-900 text-sm">{result.title}</span>
                      <Badge variant="outline" className={
                        result.relevance >= 80 ? 'text-emerald-600 border-emerald-200' :
                        result.relevance >= 50 ? 'text-amber-600 border-amber-200' :
                        'text-slate-500 border-slate-200'
                      }>
                        {result.relevance}% relevant
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600">{result.excerpt}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

function AddContentForm({ initialData, onSave, onCancel, isLoading }) {
  const [contentType, setContentType] = useState(initialData?.type || 'text');
  const [title, setTitle] = useState(initialData?.title || '');
  const [content, setContent] = useState(initialData?.content || '');
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setContent(file_url);
      if (!title) setTitle(file.name);
      toast.success('File uploaded');
    } catch (error) {
      toast.error('Error during upload');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = () => {
    if (!title || !content) {
      toast.error('Please fill in all fields');
      return;
    }
    onSave({
      title,
      content,
      type: contentType,
      status: 'processing',
      metadata: {
        word_count: contentType === 'text' ? content.split(/\s+/).length : null
      }
    });
  };

  return (
    <div className="space-y-6 mt-4">
      {/* Content Type Selection */}
      <div className="space-y-3">
        <Label>Content Type</Label>
        <div className="grid grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setContentType('text')}
            className={`p-4 border-2 rounded-xl text-center transition-all ${
              contentType === 'text'
                ? 'border-violet-500 bg-violet-50'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <FileText className={`w-6 h-6 mx-auto mb-2 ${contentType === 'text' ? 'text-violet-600' : 'text-slate-400'}`} />
            <span className="text-sm font-medium">Text</span>
          </button>
          <button
            type="button"
            onClick={() => setContentType('url')}
            className={`p-4 border-2 rounded-xl text-center transition-all ${
              contentType === 'url'
                ? 'border-violet-500 bg-violet-50'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <Globe className={`w-6 h-6 mx-auto mb-2 ${contentType === 'url' ? 'text-violet-600' : 'text-slate-400'}`} />
            <span className="text-sm font-medium">Web Page</span>
          </button>
          <button
            type="button"
            onClick={() => setContentType('file')}
            className={`p-4 border-2 rounded-xl text-center transition-all ${
              contentType === 'file'
                ? 'border-violet-500 bg-violet-50'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <Upload className={`w-6 h-6 mx-auto mb-2 ${contentType === 'file' ? 'text-violet-600' : 'text-slate-400'}`} />
            <span className="text-sm font-medium">File</span>
          </button>
        </div>
      </div>

      {/* Title */}
      <div className="space-y-2">
        <Label>Title <span className="text-red-500">*</span></Label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="E.g.: Return Policy"
        />
      </div>

      {/* Content based on type */}
      {contentType === 'text' && (
        <div className="space-y-2">
          <Label>Content <span className="text-red-500">*</span></Label>
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Enter textual content that the agent can use..."
            rows={8}
          />
          <p className="text-xs text-slate-500">
            {content.split(/\s+/).filter(Boolean).length} words
          </p>
        </div>
      )}

      {contentType === 'url' && (
        <div className="space-y-2">
          <Label>Page URL <span className="text-red-500">*</span></Label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="https://example.com/page"
                className="pl-10"
              />
            </div>
          </div>
          <p className="text-xs text-slate-500">
            Page content will be automatically extracted and indexed.
          </p>
        </div>
      )}

      {contentType === 'file' && (
        <div className="space-y-2">
          <Label>File <span className="text-red-500">*</span></Label>
          {content ? (
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
              <File className="w-5 h-5 text-violet-500" />
              <span className="text-sm text-slate-700 flex-1 truncate">{content}</span>
              <Button variant="ghost" size="sm" onClick={() => setContent('')}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-violet-400 hover:bg-violet-50 transition-colors">
              <Upload className="w-8 h-8 text-slate-400 mb-2" />
              <span className="text-sm text-slate-600">
                {isUploading ? 'Uploading...' : 'Click to select a file'}
              </span>
              <span className="text-xs text-slate-400 mt-1">PDF, TXT, DOCX (max 10MB)</span>
              <input
                type="file"
                className="hidden"
                accept=".pdf,.txt,.docx"
                onChange={handleFileUpload}
                disabled={isUploading}
              />
            </label>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 justify-end pt-4 border-t">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button 
          onClick={handleSubmit}
          disabled={isLoading || !title || !content}
          className="bg-gradient-to-r from-violet-600 to-indigo-600"
        >
          <Save className="w-4 h-4 mr-2" />
          {isLoading ? 'Saving...' : initialData ? 'Update' : 'Add'}
        </Button>
      </div>
    </div>
  );
}