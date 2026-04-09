import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { 
  ArrowRight, Calendar, User, Tag, Search, TrendingUp,
  Headphones, Shield, Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

export default function Blog() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { id: 'all', label: 'All Posts' },
    { id: 'ai-trends', label: 'AI Trends' },
    { id: 'guides', label: 'Guides & Tutorials' },
    { id: 'case-studies', label: 'Case Studies' },
    { id: 'product-updates', label: 'Product Updates' },
  ];

  const posts = [
    {
      id: 1,
      title: "The Future of Voice AI in Customer Service",
      excerpt: "Explore how AI-powered voice agents are transforming customer interactions and what's next for the industry.",
      category: 'ai-trends',
      author: 'Sarah Chen',
      date: '2025-12-28',
      readTime: '5 min read',
      image: 'https://images.unsplash.com/photo-1589254065878-42c9da997008?w=800&h=400&fit=crop'
    },
    {
      id: 2,
      title: "10 Best Practices for AI Agent Scripts",
      excerpt: "Master the art of creating effective conversation flows that sound natural and convert callers.",
      category: 'guides',
      author: 'Michael Torres',
      date: '2025-12-25',
      readTime: '8 min read',
      image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=400&fit=crop'
    },
    {
      id: 3,
      title: "Case Study: How Acme Healthcare Reduced Missed Calls by 95%",
      excerpt: "Learn how a busy medical practice transformed their phone operations with VoiceDesk AI.",
      category: 'case-studies',
      author: 'Emma Williams',
      date: '2025-12-22',
      readTime: '6 min read',
      image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&h=400&fit=crop'
    },
    {
      id: 4,
      title: "Integrating VoiceDesk AI with Your CRM",
      excerpt: "Step-by-step guide to seamlessly connect your AI agent with popular CRM platforms.",
      category: 'guides',
      author: 'David Kim',
      date: '2025-12-20',
      readTime: '10 min read',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=400&fit=crop'
    },
    {
      id: 5,
      title: "New Feature: Multi-Language Support",
      excerpt: "Your AI agent can now speak 30+ languages fluently. Here's how to set it up.",
      category: 'product-updates',
      author: 'Product Team',
      date: '2025-12-18',
      readTime: '4 min read',
      image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&h=400&fit=crop'
    },
    {
      id: 6,
      title: "Understanding AI Voice Synthesis Technology",
      excerpt: "Deep dive into how natural-sounding AI voices are created and what makes them sound human.",
      category: 'ai-trends',
      author: 'Sarah Chen',
      date: '2025-12-15',
      readTime: '7 min read',
      image: 'https://images.unsplash.com/photo-1589254065878-42c9da997008?w=800&h=400&fit=crop'
    },
  ];

  const filteredPosts = posts.filter(post => {
    const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to={createPageUrl('Home')} className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                <Headphones className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-slate-900">VoiceDesk AI</span>
            </Link>
            
            <div className="hidden md:flex items-center gap-8">
              <Link to={createPageUrl('Product')} className="text-slate-600 hover:text-slate-900 transition-colors font-medium">Product</Link>
              <Link to={createPageUrl('Blog')} className="text-violet-600 font-medium">Blog</Link>
              <Link to={createPageUrl('Pricing')} className="text-slate-600 hover:text-slate-900 transition-colors font-medium">Pricing</Link>
            </div>

            <div className="flex items-center gap-3">
              <Link to={createPageUrl('Dashboard')}>
                <Button variant="ghost" className="text-slate-600 font-medium">Sign In</Button>
              </Link>
              <Link to={createPageUrl('Dashboard')}>
                <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-medium px-6">
                  Start Free Trial
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge className="bg-violet-100 text-violet-700 hover:bg-violet-100 mb-6 py-1.5 px-4 text-sm font-medium">
              Resource Center
            </Badge>
            <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-6">
              Learn, Explore, & Master Voice AI
            </h1>
            <p className="text-lg sm:text-xl text-slate-600 max-w-3xl mx-auto mb-10">
              Guides, case studies, and insights to help you get the most out of VoiceDesk AI
            </p>

            {/* Search */}
            <div className="relative max-w-xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input
                type="text"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-12 sm:h-14 text-base sm:text-lg border-slate-200 focus:border-violet-500 focus:ring-violet-500"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="pb-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 sm:px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Blog Posts */}
      <section className="pb-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredPosts.map((post, idx) => (
              <motion.article
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl transition-all duration-300 group cursor-pointer"
              >
                <div className="relative h-48 overflow-hidden">
                  <img 
                    src={post.image} 
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-4 left-4">
                    <Badge className="bg-white/90 text-slate-700 hover:bg-white/90">
                      {categories.find(c => c.id === post.category)?.label}
                    </Badge>
                  </div>
                </div>
                
                <div className="p-6">
                  <h2 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-violet-600 transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-slate-600 mb-4 line-clamp-2">
                    {post.excerpt}
                  </p>
                  
                  <div className="flex items-center justify-between text-sm text-slate-500">
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1">
                        <User className="w-4 h-4" />
                        {post.author}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {post.readTime}
                      </span>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <Button variant="ghost" className="group-hover:text-violet-600 p-0 h-auto font-semibold">
                      Read More
                      <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>

          {filteredPosts.length === 0 && (
            <div className="text-center py-12">
              <p className="text-slate-600">No articles found matching your search.</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 bg-gradient-to-r from-violet-600 to-indigo-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Ready to transform your phone experience?
          </h2>
          <p className="text-lg sm:text-xl text-violet-200 mb-10">
            Start your free trial today and see how VoiceDesk AI can help your business.
          </p>
          <Link to={createPageUrl('Dashboard')}>
            <Button size="lg" className="bg-white text-violet-600 hover:bg-violet-50 font-semibold px-8 sm:px-10 h-12 sm:h-14 text-base sm:text-lg">
              Get Started Free
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                <Headphones className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">VoiceDesk AI</span>
            </div>
            <p className="text-slate-500 text-sm">© 2025 VoiceDesk AI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}