import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const url = new URL(req.url);
    const linkId = url.searchParams.get('link');
    const page = url.searchParams.get('page') || 'dashboard';

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Client Dashboard</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    .nav-item { transition: all 0.2s; }
    .nav-item:hover { background: rgba(139, 92, 246, 0.1); }
    .nav-item.active { background: rgba(139, 92, 246, 0.15); color: #7c3aed; border-right: 3px solid #7c3aed; }
    .stat-card { transition: transform 0.2s; }
    .stat-card:hover { transform: translateY(-2px); }
    .page-section { display: none; }
    .page-section.active { display: block; }
    .time-slot:hover { background: rgba(139, 92, 246, 0.1); }
    .event-block { transition: all 0.2s; }
    .event-block:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
  </style>
</head>
<body class="bg-slate-50 min-h-screen">
  <div class="flex h-screen">
    <!-- Sidebar -->
    <aside class="w-64 bg-white border-r border-slate-200 flex flex-col">
      <!-- Logo -->
      <div class="p-4 border-b border-slate-200">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div>
            <h1 class="text-sm font-semibold text-slate-900" id="clientName">Client Portal</h1>
            <p class="text-xs text-slate-500">VoiceDesk AI</p>
          </div>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 p-3 space-y-1">
        <button onclick="showPage('dashboard')" class="nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700" data-page="dashboard">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
          Dashboard
        </button>
        <button onclick="showPage('calls')" class="nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700" data-page="calls">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
          Calls
        </button>
        <button onclick="showPage('leads')" class="nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700" data-page="leads">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
          Leads
        </button>
        <button onclick="showPage('agents')" class="nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700" data-page="agents">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
          AI Agents
        </button>
        <button onclick="showPage('voices')" class="nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700" data-page="voices">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"/></svg>
          Voice Library
        </button>
        <button onclick="showPage('phones')" class="nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700" data-page="phones">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
          Phone Numbers
        </button>
        <button onclick="showPage('knowledge')" class="nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700" data-page="knowledge">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
          Knowledge Base
        </button>
        <button onclick="showPage('calendar')" class="nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700" data-page="calendar">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
          Calendar
        </button>
        <button onclick="showPage('availability')" class="nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700" data-page="availability">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          Availability
        </button>
      </nav>

      <!-- Logout -->
      <div class="p-3 border-t border-slate-200">
        <button onclick="handleLogout()" class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
          Logout
        </button>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="flex-1 overflow-auto">
      <!-- Header -->
      <header class="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-10">
        <h2 class="text-xl font-semibold text-slate-900" id="pageTitle">Dashboard</h2>
      </header>

      <!-- Loading State -->
      <div id="loadingState" class="flex items-center justify-center min-h-[60vh]">
        <div class="text-center">
          <svg class="w-8 h-8 text-violet-600 animate-spin mx-auto mb-4" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p class="text-slate-600">Loading...</p>
        </div>
      </div>

      <!-- Error State -->
      <div id="errorState" class="hidden flex items-center justify-center min-h-[60vh]">
        <div class="text-center bg-white p-8 rounded-2xl shadow-lg max-w-md">
          <div class="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 class="text-xl font-semibold text-slate-900 mb-2">Session Expired</h2>
          <p class="text-slate-600 mb-6" id="errorMessage">Please log in again.</p>
          <button onclick="redirectToLogin()" class="px-6 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors">Back to Login</button>
        </div>
      </div>

      <!-- Page Content -->
      <div id="pageContent" class="hidden p-6">
        <!-- Dashboard Page -->
        <section id="page-dashboard" class="page-section">
          <!-- Export Buttons -->
          <div class="flex justify-end gap-3 mb-4">
            <button onclick="exportToCSV()" class="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              Export CSV
            </button>
            <button onclick="exportToPDF()" class="px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-lg text-sm font-medium hover:from-violet-700 hover:to-indigo-700 flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
              Export PDF
            </button>
          </div>

          <div class="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <div class="stat-card bg-white rounded-xl p-4 shadow-sm border border-slate-200">
              <div class="flex items-start justify-between">
                <div>
                  <p class="text-sm text-slate-600 mb-1">Total Calls</p>
                  <p class="text-2xl font-bold text-slate-900" id="totalCalls">0</p>
                  <div class="flex items-center gap-1 mt-1 text-sm" id="callsTrend">
                    <span class="text-slate-400">--</span>
                  </div>
                </div>
                <div class="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center">
                  <svg class="w-5 h-5 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                </div>
              </div>
            </div>
            <div class="stat-card bg-white rounded-xl p-4 shadow-sm border border-slate-200">
              <div class="flex items-start justify-between">
                <div>
                  <p class="text-sm text-slate-600 mb-1">Appointments</p>
                  <p class="text-2xl font-bold text-slate-900" id="totalAppointments">0</p>
                  <div class="flex items-center gap-1 mt-1 text-sm" id="appointmentsTrend">
                    <span class="text-slate-400">--</span>
                  </div>
                </div>
                <div class="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                  <svg class="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                </div>
              </div>
            </div>
            <div class="stat-card bg-white rounded-xl p-4 shadow-sm border border-slate-200">
              <div class="flex items-start justify-between">
                <div>
                  <p class="text-sm text-slate-600 mb-1">Leads Captured</p>
                  <p class="text-2xl font-bold text-slate-900" id="totalLeads">0</p>
                  <div class="flex items-center gap-1 mt-1 text-sm" id="leadsTrend">
                    <span class="text-slate-400">--</span>
                  </div>
                </div>
                <div class="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                </div>
              </div>
            </div>
            <div class="stat-card bg-white rounded-xl p-4 shadow-sm border border-slate-200">
              <div class="flex items-start justify-between">
                <div>
                  <p class="text-sm text-slate-600 mb-1">Avg. Duration</p>
                  <p class="text-2xl font-bold text-slate-900" id="avgDuration">0:00</p>
                  <div class="flex items-center gap-1 mt-1 text-sm text-slate-500">
                    <span>per call</span>
                  </div>
                </div>
                <div class="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                  <svg class="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                </div>
              </div>
            </div>
            <div class="stat-card bg-white rounded-xl p-4 shadow-sm border border-slate-200">
              <div class="flex items-start justify-between">
                <div>
                  <p class="text-sm text-slate-600 mb-1">Success Rate</p>
                  <p class="text-2xl font-bold text-slate-900" id="successRate">0%</p>
                  <div class="flex items-center gap-1 mt-1 text-sm text-slate-500">
                    <span>completed calls</span>
                  </div>
                </div>
                <div class="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                  <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                </div>
              </div>
            </div>
          </div>
          
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div class="bg-white rounded-xl shadow-sm border border-slate-200">
              <div class="p-6 border-b border-slate-200 flex items-center justify-between">
                <h3 class="text-lg font-semibold text-slate-900">Call Volume (Last 7 Days)</h3>
                <select id="chartPeriod" onchange="updateCharts()" class="text-sm border border-slate-200 rounded-lg px-3 py-1.5">
                  <option value="7">Last 7 days</option>
                  <option value="14">Last 14 days</option>
                  <option value="30">Last 30 days</option>
                </select>
              </div>
              <div class="p-6">
                <canvas id="callVolumeChart" height="200"></canvas>
              </div>
            </div>
            <div class="bg-white rounded-xl shadow-sm border border-slate-200">
              <div class="p-6 border-b border-slate-200">
                <h3 class="text-lg font-semibold text-slate-900">Call Outcomes</h3>
              </div>
              <div class="p-6 flex items-center gap-6">
                <div class="w-40 h-40">
                  <canvas id="outcomesChart"></canvas>
                </div>
                <div id="callOutcomes" class="flex-1 space-y-3"></div>
              </div>
            </div>
          </div>

          <!-- Additional Analytics Row -->
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <div class="bg-white rounded-xl shadow-sm border border-slate-200">
              <div class="p-6 border-b border-slate-200">
                <h3 class="text-lg font-semibold text-slate-900">Lead Sources</h3>
              </div>
              <div class="p-6">
                <canvas id="leadSourcesChart" height="180"></canvas>
              </div>
            </div>
            <div class="bg-white rounded-xl shadow-sm border border-slate-200">
              <div class="p-6 border-b border-slate-200">
                <h3 class="text-lg font-semibold text-slate-900">Call Duration Distribution</h3>
              </div>
              <div class="p-6">
                <canvas id="durationChart" height="180"></canvas>
              </div>
            </div>
            <div class="bg-white rounded-xl shadow-sm border border-slate-200">
              <div class="p-6 border-b border-slate-200">
                <h3 class="text-lg font-semibold text-slate-900">Sentiment Analysis</h3>
              </div>
              <div class="p-6">
                <canvas id="sentimentChart" height="180"></canvas>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="bg-white rounded-xl shadow-sm border border-slate-200">
              <div class="p-6 border-b border-slate-200"><h3 class="text-lg font-semibold text-slate-900">Recent Calls</h3></div>
              <div class="p-6" id="recentCallsList"><p class="text-slate-500 text-center py-4">No recent calls</p></div>
            </div>
            <div class="bg-white rounded-xl shadow-sm border border-slate-200">
              <div class="p-6 border-b border-slate-200"><h3 class="text-lg font-semibold text-slate-900">Recent Leads</h3></div>
              <div class="p-6" id="recentLeadsList"><p class="text-slate-500 text-center py-4">No recent leads</p></div>
            </div>
          </div>
        </section>

        <!-- Calls Page -->
        <section id="page-calls" class="page-section">
          <div class="flex gap-6">
            <div class="flex-1">
              <div class="bg-white rounded-xl shadow-sm border border-slate-200">
                <div class="p-6 border-b border-slate-200 flex items-center justify-between">
                  <h3 class="text-lg font-semibold text-slate-900">All Calls</h3>
                  <span class="text-sm text-slate-500" id="callsCount">0 calls</span>
                </div>
                <div class="p-6" id="allCallsList"><p class="text-slate-500 text-center py-8">No calls found</p></div>
              </div>
            </div>
            <div id="callDetailPanel" class="hidden w-96 bg-white rounded-xl shadow-sm border border-slate-200 h-fit sticky top-6 max-h-[calc(100vh-120px)] overflow-y-auto"></div>
          </div>
        </section>

        <!-- Leads Page -->
        <section id="page-leads" class="page-section">
          <!-- Lead Stats -->
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div class="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center">
                  <svg class="w-5 h-5 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                </div>
                <div>
                  <p class="text-2xl font-bold text-slate-900" id="totalLeadsStat">0</p>
                  <p class="text-sm text-slate-500">Total Leads</p>
                </div>
              </div>
            </div>
            <div class="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                  <span class="text-lg">🔥</span>
                </div>
                <div>
                  <p class="text-2xl font-bold text-slate-900" id="hotLeadsStat">0</p>
                  <p class="text-sm text-slate-500">Hot Leads</p>
                </div>
              </div>
            </div>
            <div class="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                  <span class="text-lg">🌡️</span>
                </div>
                <div>
                  <p class="text-2xl font-bold text-slate-900" id="warmLeadsStat">0</p>
                  <p class="text-sm text-slate-500">Warm Leads</p>
                </div>
              </div>
            </div>
            <div class="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <span class="text-lg">❄️</span>
                </div>
                <div>
                  <p class="text-2xl font-bold text-slate-900" id="coldLeadsStat">0</p>
                  <p class="text-sm text-slate-500">Cold Leads</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Filters -->
          <div class="flex flex-col sm:flex-row gap-4 mb-6">
            <div class="relative flex-1">
              <input type="text" id="leadsSearchInput" placeholder="Search by name, email, phone..." 
                onkeyup="filterLeads()"
                class="w-full pl-4 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500">
            </div>
            <select id="leadsInterestFilter" onchange="filterLeads()" class="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500">
              <option value="all">All Interest</option>
              <option value="high">Hot</option>
              <option value="medium">Warm</option>
              <option value="low">Cold</option>
            </select>
            <select id="leadsStatusFilter" onchange="filterLeads()" class="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500">
              <option value="all">All Status</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="qualified">Qualified</option>
              <option value="converted">Converted</option>
              <option value="lost">Lost</option>
            </select>
          </div>

          <div class="bg-white rounded-xl shadow-sm border border-slate-200">
            <div class="p-6 border-b border-slate-200 flex items-center justify-between">
              <h3 class="text-lg font-semibold text-slate-900">All Leads</h3>
              <span class="text-sm text-slate-500" id="leadsCount">0 leads</span>
            </div>
            <div class="p-6" id="allLeadsList"><p class="text-slate-500 text-center py-8">No leads found</p></div>
          </div>
        </section>

        <!-- AI Agents Page -->
        <section id="page-agents" class="page-section">
          <div class="bg-white rounded-xl shadow-sm border border-slate-200">
            <div class="p-6 border-b border-slate-200 flex items-center justify-between">
              <h3 class="text-lg font-semibold text-slate-900">AI Agents</h3>
              <span class="text-sm text-slate-500" id="agentsCount">0 agents</span>
            </div>
            <div class="p-6" id="allAgentsList"><p class="text-slate-500 text-center py-8">No agents found</p></div>
          </div>
        </section>

        <!-- Voice Library Page -->
        <section id="page-voices" class="page-section">
          <div class="bg-white rounded-xl shadow-sm border border-slate-200">
            <div class="p-6 border-b border-slate-200 flex items-center justify-between">
              <h3 class="text-lg font-semibold text-slate-900">Voice Library</h3>
              <span class="text-sm text-slate-500" id="voicesCount">0 voices</span>
            </div>
            <div class="p-6" id="allVoicesList"><p class="text-slate-500 text-center py-8">No voices found</p></div>
          </div>
        </section>

        <!-- Phone Numbers Page -->
        <section id="page-phones" class="page-section">
          <div class="bg-white rounded-xl shadow-sm border border-slate-200">
            <div class="p-6 border-b border-slate-200 flex items-center justify-between">
              <h3 class="text-lg font-semibold text-slate-900">Phone Numbers</h3>
              <span class="text-sm text-slate-500" id="phonesCount">0 numbers</span>
            </div>
            <div class="p-6" id="allPhonesList"><p class="text-slate-500 text-center py-8">No phone numbers found</p></div>
          </div>
        </section>

        <!-- Knowledge Base Page -->
        <section id="page-knowledge" class="page-section">
          <div class="bg-white rounded-xl shadow-sm border border-slate-200">
            <div class="p-6 border-b border-slate-200 flex items-center justify-between">
              <h3 class="text-lg font-semibold text-slate-900">Knowledge Base</h3>
              <span class="text-sm text-slate-500" id="knowledgeCount">0 items</span>
            </div>
            <div class="p-6" id="allKnowledgeList"><p class="text-slate-500 text-center py-8">No knowledge base items found</p></div>
          </div>
        </section>

        <!-- Availability Page -->
        <section id="page-availability" class="page-section">
          <div class="bg-white rounded-xl shadow-sm border border-slate-200">
            <div class="p-6 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 class="text-lg font-semibold text-slate-900">Working Hours</h3>
                <p class="text-sm text-slate-500 mt-1">Set your weekly availability schedule</p>
              </div>
              <button onclick="saveAvailability()" class="px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-sm font-medium rounded-lg flex items-center gap-2">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                Save Changes
              </button>
            </div>
            <div class="p-6">
              <div class="space-y-4" id="availabilityContainer">
                <!-- Days will be rendered here -->
              </div>
            </div>
          </div>
        </section>

        <!-- Calendar Page -->
        <section id="page-calendar" class="page-section">
          <div class="bg-white rounded-xl shadow-sm border border-slate-200">
            <!-- Calendar Header -->
            <div class="p-6 border-b border-slate-200">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-4">
                  <button onclick="changeCalendarMonth(-1)" class="p-2 hover:bg-slate-100 rounded-lg">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
                  </button>
                  <h3 class="text-xl font-semibold text-slate-900" id="calendarMonthYear"></h3>
                  <button onclick="changeCalendarMonth(1)" class="p-2 hover:bg-slate-100 rounded-lg">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
                  </button>
                  <button onclick="goToToday()" class="px-3 py-1.5 text-sm font-medium bg-slate-100 hover:bg-slate-200 rounded-lg">Today</button>
                </div>
                <div class="flex items-center gap-3">
                  <div class="flex bg-slate-100 rounded-lg p-1">
                    <button onclick="setCalendarViewMode('list')" id="calListViewBtn" class="px-3 py-1.5 text-sm font-medium rounded-md bg-white shadow-sm text-slate-900">List</button>
                    <button onclick="setCalendarViewMode('week')" id="calWeekViewBtn" class="px-3 py-1.5 text-sm font-medium rounded-md text-slate-600">Week</button>
                  </div>
                  <button onclick="openNewEventModal()" class="px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-sm font-medium rounded-lg flex items-center gap-2">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                    New Event
                  </button>
                </div>
              </div>
            </div>
            
            <!-- Calendar Content -->
            <div class="p-6">
              <!-- List View -->
              <div id="calendarListViewContent">
                <div id="calendarEventsListContent"><p class="text-slate-500 text-center py-8">No events found</p></div>
              </div>
              
              <!-- Week View -->
              <div id="calendarWeekViewContent" class="hidden">
                <!-- Week Navigation -->
                <div class="flex items-center justify-between mb-4 px-2">
                  <span class="text-sm text-slate-600" id="weekRangeLabel">Week of Jan 1</span>
                  <div class="flex gap-2">
                    <button onclick="changeWeek(-1)" class="p-1.5 hover:bg-slate-100 rounded border border-slate-200">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
                    </button>
                    <button onclick="changeWeek(1)" class="p-1.5 hover:bg-slate-100 rounded border border-slate-200">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
                    </button>
                  </div>
                </div>
                
                <!-- Week Grid -->
                <div class="border border-slate-200 rounded-lg overflow-hidden">
                  <!-- Week Header -->
                  <div class="grid grid-cols-8 bg-slate-50 border-b border-slate-200">
                    <div class="p-3 border-r border-slate-200 text-xs font-medium text-slate-500"></div>
                    <div id="weekDay0" class="p-3 border-r border-slate-200 text-center"></div>
                    <div id="weekDay1" class="p-3 border-r border-slate-200 text-center"></div>
                    <div id="weekDay2" class="p-3 border-r border-slate-200 text-center"></div>
                    <div id="weekDay3" class="p-3 border-r border-slate-200 text-center"></div>
                    <div id="weekDay4" class="p-3 border-r border-slate-200 text-center"></div>
                    <div id="weekDay5" class="p-3 border-r border-slate-200 text-center"></div>
                    <div id="weekDay6" class="p-3 text-center"></div>
                  </div>
                  
                  <!-- Time Grid -->
                  <div class="relative" style="height: 720px; overflow-y: auto;">
                    <div id="timeGrid" class="grid grid-cols-8" style="height: 1440px;"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  </div>

  <!-- Event Modal -->
  <div id="eventModal" class="hidden fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div class="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4">
      <div class="p-6 border-b border-slate-200">
        <h3 class="text-lg font-semibold text-slate-900" id="eventModalTitle">New Event</h3>
      </div>
      <div class="p-6 space-y-4">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-2">Event Title</label>
          <input type="text" id="eventTitleInput" class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500" placeholder="e.g., Doctor Appointment">
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-2">Date</label>
          <input type="date" id="eventDateInput" class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500">
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-2">Start Time</label>
            <input type="time" id="eventStartInput" class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500" value="09:00">
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-2">End Time</label>
            <input type="time" id="eventEndInput" class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500" value="10:00">
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-2">Type</label>
          <select id="eventTypeInput" class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500">
            <option value="appointment">Appointment</option>
            <option value="meeting">Meeting</option>
            <option value="call">Phone Call</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-2">Customer Name (optional)</label>
          <input type="text" id="eventCustomerInput" class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500" placeholder="John Doe">
        </div>
      </div>
      <div class="p-6 border-t border-slate-200 flex justify-between">
        <button id="deleteEventBtn" onclick="deleteEvent()" class="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg text-sm font-medium hidden">Delete</button>
        <div class="flex gap-3 ml-auto">
          <button onclick="closeEventModal()" class="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50">Cancel</button>
          <button onclick="saveEvent()" class="px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-lg text-sm font-medium hover:from-violet-700 hover:to-indigo-700">Save Event</button>
        </div>
      </div>
    </div>
  </div>

  <script>
    const linkId = '${linkId || ''}';
    let currentPage = '${page}';
    let sessionData = null;
    const BASE_URL = 'https://kl.ink/api';

    const pageTitles = {
      dashboard: 'Dashboard',
      calls: 'Calls',
      leads: 'Leads',
      agents: 'AI Agents',
      voices: 'Voice Library',
      phones: 'Phone Numbers',
      knowledge: 'Knowledge Base',
      calendar: 'Calendar',
      availability: 'Availability'
    };

    let calendarEvents = [];
    let currentCalendarDate = new Date();
    let calendarViewMode = 'list';
    let weekStartDate = new Date();
    let refreshInterval = null;
    let editingEventId = null;
    let subAccountAvailability = {};
    let allConversations = [];

    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const hours = Array.from({ length: 24 }, (_, i) => i);

    function showPage(page) {
      currentPage = page;
      document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));
      document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
      document.getElementById('page-' + page)?.classList.add('active');
      document.querySelector('[data-page="' + page + '"]')?.classList.add('active');
      document.getElementById('pageTitle').textContent = pageTitles[page] || 'Dashboard';
      history.replaceState(null, '', '?link=' + linkId + '&page=' + page);
      
      if (page === 'calendar') {
        updateCalendarHeader();
        renderCalendar();
      }
    }

    function handleLogout() {
      localStorage.removeItem('client_session');
      redirectToLogin();
    }

    function redirectToLogin() {
      window.location.href = 'https://kallee.io/api/functions/clientLoginPage?link=' + linkId;
    }

    function showError(message) {
      document.getElementById('loadingState').classList.add('hidden');
      document.getElementById('pageContent').classList.add('hidden');
      document.getElementById('errorState').classList.remove('hidden');
      if (message) document.getElementById('errorMessage').textContent = message;
    }

    function showDashboard() {
      document.getElementById('loadingState').classList.add('hidden');
      document.getElementById('errorState').classList.add('hidden');
      document.getElementById('pageContent').classList.remove('hidden');
      showPage(currentPage);
    }

    async function fetchData(endpoint, body) {
      try {
        const res = await fetch('https://kallee.io/api/functions/' + endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...body, session_token: sessionData.session_token })
        });
        return await res.json();
      } catch (e) {
        console.error('Fetch error:', e);
        return null;
      }
    }

    // Calendar Functions
    function updateCalendarHeader() {
      document.getElementById('calendarMonthYear').textContent = currentCalendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    }

    function changeCalendarMonth(delta) {
      currentCalendarDate.setMonth(currentCalendarDate.getMonth() + delta);
      weekStartDate = new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth(), 1);
      updateCalendarHeader();
      renderCalendar();
    }

    function goToToday() {
      currentCalendarDate = new Date();
      weekStartDate = getWeekStart(new Date());
      updateCalendarHeader();
      renderCalendar();
    }

    function getWeekStart(date) {
      const d = new Date(date);
      const day = d.getDay();
      d.setDate(d.getDate() - day);
      return d;
    }

    function changeWeek(delta) {
      weekStartDate.setDate(weekStartDate.getDate() + (delta * 7));
      renderCalendar();
    }

    function setCalendarViewMode(mode) {
      calendarViewMode = mode;
      document.getElementById('calListViewBtn').className = mode === 'list' ? 'px-3 py-1.5 text-sm font-medium rounded-md bg-white shadow-sm text-slate-900' : 'px-3 py-1.5 text-sm font-medium rounded-md text-slate-600';
      document.getElementById('calWeekViewBtn').className = mode === 'week' ? 'px-3 py-1.5 text-sm font-medium rounded-md bg-white shadow-sm text-slate-900' : 'px-3 py-1.5 text-sm font-medium rounded-md text-slate-600';
      document.getElementById('calendarListViewContent').classList.toggle('hidden', mode !== 'list');
      document.getElementById('calendarWeekViewContent').classList.toggle('hidden', mode !== 'week');
      renderCalendar();
    }

    function renderCalendar() {
      if (calendarViewMode === 'list') {
        renderListView();
      } else {
        renderWeekView();
      }
    }

    function renderListView() {
      const container = document.getElementById('calendarEventsListContent');
      if (calendarEvents.length === 0) {
        container.innerHTML = '<p class="text-slate-500 text-center py-8">No events found</p>';
        return;
      }

      const sortedEvents = [...calendarEvents].sort((a, b) => {
        const dateA = new Date(a.date + 'T' + a.start_time);
        const dateB = new Date(b.date + 'T' + b.start_time);
        return dateA - dateB;
      });

      const colorClasses = {
        violet: 'border-l-violet-500 bg-violet-50',
        blue: 'border-l-blue-500 bg-blue-50',
        green: 'border-l-green-500 bg-green-50',
        emerald: 'border-l-emerald-500 bg-emerald-50',
        amber: 'border-l-amber-500 bg-amber-50',
        red: 'border-l-red-500 bg-red-50'
      };

      container.innerHTML = '<div class="space-y-3">' + sortedEvents.map(event => {
        const colorClass = colorClasses[event.color] || colorClasses.violet;
        return \`
          <div class="flex items-center justify-between p-4 rounded-lg border-l-4 \${colorClass} cursor-pointer hover:shadow-md transition-shadow" onclick="openEditEventModal('\${event.id}')">
            <div>
              <p class="font-medium text-slate-900">\${event.title || 'Untitled Event'}</p>
              <p class="text-sm text-slate-500">\${new Date(event.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} • \${event.start_time} - \${event.end_time}</p>
              \${event.customer_name ? \`<p class="text-sm text-slate-600 mt-1">👤 \${event.customer_name}</p>\` : ''}
            </div>
            <div class="flex items-center gap-2">
              <span class="px-2 py-1 bg-white rounded-full text-xs font-medium text-slate-600">\${event.type || 'appointment'}</span>
            </div>
          </div>
        \`;
      }).join('') + '</div>';
    }

    function renderWeekView() {
      // Update week range label
      const weekEnd = new Date(weekStartDate);
      weekEnd.setDate(weekEnd.getDate() + 6);
      document.getElementById('weekRangeLabel').textContent = \`Week of \${weekStartDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}\`;

      // Update week day headers
      for (let i = 0; i < 7; i++) {
        const day = new Date(weekStartDate);
        day.setDate(day.getDate() + i);
        const isToday = day.toDateString() === new Date().toDateString();
        document.getElementById('weekDay' + i).innerHTML = \`
          <div class="text-xs text-slate-500">\${weekDays[day.getDay()]}</div>
          <div class="text-lg font-semibold \${isToday ? 'text-violet-600' : 'text-slate-900'}">\${day.getDate()}</div>
        \`;
      }

      // Build time grid
      let gridHtml = '';
      
      // Time column
      gridHtml += '<div class="border-r border-slate-200">';
      for (const hour of hours) {
        gridHtml += \`<div class="h-[60px] border-b border-slate-100 px-2 text-xs text-slate-500 text-right pt-1">\${hour === 0 ? '12 AM' : hour < 12 ? hour + ' AM' : hour === 12 ? '12 PM' : (hour - 12) + ' PM'}</div>\`;
      }
      gridHtml += '</div>';

      // Day columns
      for (let dayIdx = 0; dayIdx < 7; dayIdx++) {
        const day = new Date(weekStartDate);
        day.setDate(day.getDate() + dayIdx);
        const dayStr = day.toISOString().split('T')[0];
        const dayEvents = calendarEvents.filter(e => e.date === dayStr);
        
        // Get availability for this day
        const dayName = dayNames[day.getDay()];
        const slots = subAccountAvailability[dayName] || [];

        gridHtml += \`<div class="relative border-r border-slate-200">\`;
        
        // Hour slots with unavailable background
        for (const hour of hours) {
          // Check if this hour is within any available slot
          let isAvailable = false;
          for (const slot of slots) {
            const startH = parseInt(slot.startTime.split(':')[0]);
            const endH = parseInt(slot.endTime.split(':')[0]);
            if (hour >= startH && hour < endH) {
              isAvailable = true;
              break;
            }
          }
          const bgClass = isAvailable ? '' : 'bg-slate-100';
          gridHtml += \`<div class="h-[60px] border-b border-slate-100 time-slot cursor-pointer \${bgClass}" onclick="openNewEventModalWithTime('\${dayStr}', \${hour})"></div>\`;
        }

        // Available time slot indicators (green overlay)
        for (const slot of slots) {
          const [startH, startM] = slot.startTime.split(':').map(Number);
          const [endH, endM] = slot.endTime.split(':').map(Number);
          const top = (startH + startM / 60) * 60;
          const height = Math.max(((endH + endM / 60) - (startH + startM / 60)) * 60, 30);
          
          gridHtml += \`
            <div class="absolute left-0 right-0 bg-emerald-50 border-l-2 border-emerald-300 pointer-events-none opacity-50" 
                 style="top: \${top}px; height: \${height}px; z-index: 1;"></div>
          \`;
        }

        // Events
        for (const event of dayEvents) {
          const [startH, startM] = event.start_time.split(':').map(Number);
          const [endH, endM] = event.end_time.split(':').map(Number);
          const top = (startH + startM / 60) * 60;
          const height = Math.max(((endH + endM / 60) - (startH + startM / 60)) * 60, 30);
          
          const colors = {
            violet: 'bg-violet-100 border-violet-500 text-violet-800',
            blue: 'bg-blue-100 border-blue-500 text-blue-800',
            green: 'bg-green-100 border-green-500 text-green-800',
            emerald: 'bg-emerald-100 border-emerald-500 text-emerald-800',
            amber: 'bg-amber-100 border-amber-500 text-amber-800'
          };
          const colorClass = colors[event.color] || colors.violet;

          gridHtml += \`
            <div class="event-block absolute left-1 right-1 \${colorClass} border-l-4 rounded px-2 py-1 cursor-pointer overflow-hidden" 
                 style="top: \${top}px; height: \${height}px; z-index: 10;"
                 onclick="openEditEventModal('\${event.id}')">
              <p class="text-xs font-semibold truncate">\${event.title}</p>
              <p class="text-xs opacity-75">\${event.start_time} - \${event.end_time}</p>
            </div>
          \`;
        }

        gridHtml += '</div>';
      }

      document.getElementById('timeGrid').innerHTML = gridHtml;
    }

    function openNewEventModal() {
      editingEventId = null;
      document.getElementById('eventModalTitle').textContent = 'New Event';
      document.getElementById('eventTitleInput').value = '';
      document.getElementById('eventDateInput').value = new Date().toISOString().split('T')[0];
      document.getElementById('eventStartInput').value = '09:00';
      document.getElementById('eventEndInput').value = '10:00';
      document.getElementById('eventTypeInput').value = 'appointment';
      document.getElementById('eventCustomerInput').value = '';
      document.getElementById('deleteEventBtn').classList.add('hidden');
      document.getElementById('eventModal').classList.remove('hidden');
    }

    function openNewEventModalWithTime(date, hour) {
      editingEventId = null;
      document.getElementById('eventModalTitle').textContent = 'New Event';
      document.getElementById('eventTitleInput').value = '';
      document.getElementById('eventDateInput').value = date;
      document.getElementById('eventStartInput').value = String(hour).padStart(2, '0') + ':00';
      document.getElementById('eventEndInput').value = String(hour + 1).padStart(2, '0') + ':00';
      document.getElementById('eventTypeInput').value = 'appointment';
      document.getElementById('eventCustomerInput').value = '';
      document.getElementById('deleteEventBtn').classList.add('hidden');
      document.getElementById('eventModal').classList.remove('hidden');
    }

    function openEditEventModal(eventId) {
      const event = calendarEvents.find(e => e.id === eventId);
      if (!event) return;

      editingEventId = eventId;
      document.getElementById('eventModalTitle').textContent = 'Edit Event';
      document.getElementById('eventTitleInput').value = event.title || '';
      document.getElementById('eventDateInput').value = event.date;
      document.getElementById('eventStartInput').value = event.start_time;
      document.getElementById('eventEndInput').value = event.end_time;
      document.getElementById('eventTypeInput').value = event.type || 'appointment';
      document.getElementById('eventCustomerInput').value = event.customer_name || '';
      document.getElementById('deleteEventBtn').classList.remove('hidden');
      document.getElementById('eventModal').classList.remove('hidden');
    }

    function closeEventModal() {
      document.getElementById('eventModal').classList.add('hidden');
      editingEventId = null;
    }

    async function saveEvent() {
      const title = document.getElementById('eventTitleInput').value.trim();
      const date = document.getElementById('eventDateInput').value;
      const startTime = document.getElementById('eventStartInput').value;
      const endTime = document.getElementById('eventEndInput').value;
      const type = document.getElementById('eventTypeInput').value;
      const customerName = document.getElementById('eventCustomerInput').value.trim();

      if (!title || !date || !startTime || !endTime) {
        alert('Please fill in all required fields');
        return;
      }

      const eventData = {
        sub_account_id: sessionData.sub_account_id,
        title,
        date,
        start_time: startTime,
        end_time: endTime,
        type,
        customer_name: customerName,
        color: ['violet', 'blue', 'emerald', 'amber'][Math.floor(Math.random() * 4)],
        status: 'scheduled'
      };

      if (editingEventId) {
        // Update existing event
        const res = await fetchData('updateClientCalendarEvent', { event_id: editingEventId, ...eventData });
        if (res && res.success) {
          calendarEvents = calendarEvents.map(e => e.id === editingEventId ? { ...e, ...eventData } : e);
          closeEventModal();
          renderCalendar();
        } else {
          alert('Failed to update event: ' + (res?.error || 'Unknown error'));
          return;
        }
      } else {
        // Create new event
        const res = await fetchData('createClientCalendarEvent', eventData);
        if (res && res.success && res.id) {
          calendarEvents.push({ id: res.id, ...eventData });
          closeEventModal();
          renderCalendar();
        } else {
          alert('Failed to create event: ' + (res?.error || 'Unknown error'));
          return;
        }
      }
    }

    async function deleteEvent() {
      if (!editingEventId) return;
      
      if (!confirm('Are you sure you want to delete this event?')) return;

      const res = await fetchData('deleteClientCalendarEvent', { event_id: editingEventId });
      if (res && res.success) {
        calendarEvents = calendarEvents.filter(e => e.id !== editingEventId);
        closeEventModal();
        renderCalendar();
      } else {
        alert('Failed to delete event: ' + (res?.error || 'Unknown error'));
      }
    }

    // Render functions for other entities
    let selectedCallId = null;

    function renderCallItem(call) {
      const statusColors = {
        completed: 'bg-green-100 text-green-800',
        active: 'bg-blue-100 text-blue-800',
        transferred: 'bg-violet-100 text-violet-800',
        failed: 'bg-red-100 text-red-800'
      };
      const duration = call.duration ? Math.floor(call.duration/60) + ':' + String(call.duration%60).padStart(2, '0') : '0:00';
      return \`
        <div class="flex items-center justify-between p-4 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100 transition-colors" onclick="showCallDetails('\${call.id}')">
          <div class="flex items-center gap-4">
            <div class="w-10 h-10 rounded-full \${statusColors[call.status]?.split(' ')[0] || 'bg-slate-100'} flex items-center justify-center">
              <svg class="w-5 h-5 \${call.status === 'completed' ? 'text-green-600' : call.status === 'transferred' ? 'text-violet-600' : 'text-red-600'}" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
            </div>
            <div>
              <p class="font-medium text-slate-900">\${call.caller_name || call.caller_phone || 'Unknown'}</p>
              <p class="text-sm text-slate-500">\${call.caller_phone || ''}</p>
            </div>
          </div>
          <div class="text-right">
            <span class="px-2 py-1 \${statusColors[call.status] || 'bg-slate-100 text-slate-800'} text-xs font-medium rounded-full">\${call.status || 'Unknown'}</span>
            <p class="text-sm text-slate-500 mt-1">\${duration} • \${call.created_date ? new Date(call.created_date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : ''}</p>
          </div>
        </div>
      \`;
    }

    function showCallDetails(callId) {
      selectedCallId = callId;
      const call = allConversations.find(c => c.id === callId);
      if (!call) return;

      const duration = call.duration ? Math.floor(call.duration/60) + ':' + String(call.duration%60).padStart(2, '0') : '0:00';
      const statusColors = {
        completed: 'bg-green-100 text-green-800',
        active: 'bg-blue-100 text-blue-800',
        transferred: 'bg-violet-100 text-violet-800',
        failed: 'bg-red-100 text-red-800'
      };

      const transcript = call.messages || [];
      const transcriptHtml = transcript.length > 0 ? transcript.map(msg => \`
        <div class="p-3 rounded-lg text-sm \${msg.role === 'agent' ? 'bg-violet-50 border border-violet-100' : 'bg-slate-50 border border-slate-100'}">
          <p class="text-xs font-medium mb-1 \${msg.role === 'agent' ? 'text-violet-600' : 'text-slate-600'}">\${msg.role === 'agent' ? 'AI Agent' : 'Caller'}</p>
          <p class="text-slate-700">\${msg.content || ''}</p>
        </div>
      \`).join('') : '<p class="text-sm text-slate-500 italic">No transcript available</p>';

      document.getElementById('callDetailPanel').innerHTML = \`
        <div class="p-6">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-lg font-semibold text-slate-900">Call Details</h2>
            <button onclick="closeCallDetails()" class="p-2 hover:bg-slate-100 rounded-lg">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>

          <div class="bg-slate-50 rounded-xl p-4 mb-6">
            <div class="flex items-center gap-4 mb-4">
              <div class="w-12 h-12 rounded-full \${statusColors[call.status]?.split(' ')[0] || 'bg-slate-100'} flex items-center justify-center">
                <svg class="w-6 h-6 \${call.status === 'completed' ? 'text-green-600' : call.status === 'transferred' ? 'text-violet-600' : 'text-red-600'}" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
              </div>
              <div>
                <p class="font-semibold text-slate-900">\${call.caller_name || 'Unknown'}</p>
                <p class="text-sm text-slate-500">\${call.caller_phone || 'N/A'}</p>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p class="text-slate-500">Duration</p>
                <p class="font-medium text-slate-900">\${duration}</p>
              </div>
              <div>
                <p class="text-slate-500">Time</p>
                <p class="font-medium text-slate-900">\${call.created_date ? new Date(call.created_date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : ''}</p>
              </div>
              <div>
                <p class="text-slate-500">Agent</p>
                <p class="font-medium text-slate-900">\${call.agent_id ? 'AI Agent' : 'Unknown'}</p>
              </div>
              <div>
                <p class="text-slate-500">Status</p>
                <span class="px-2 py-1 \${statusColors[call.status] || 'bg-slate-100 text-slate-800'} text-xs font-medium rounded-full">\${call.status || 'Unknown'}</span>
              </div>
            </div>
          </div>

          <div class="mb-6">
            <h3 class="font-semibold text-slate-900 mb-2 flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              AI Summary
            </h3>
            <p class="text-slate-600 text-sm bg-violet-50 rounded-lg p-3">\${call.metadata?.summary || 'No summary available'}</p>
          </div>

          <div class="mb-6">
            <h3 class="font-semibold text-slate-900 mb-2 flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15.536a5 5 0 001.414 1.414m2.828-9.9a9 9 0 012.828-2.828"/></svg>
              Call Recording
            </h3>
            <div class="bg-slate-100 rounded-lg p-4">
              <div class="flex items-center gap-3">
                <button class="w-10 h-10 bg-violet-600 hover:bg-violet-700 rounded-full flex items-center justify-center">
                  <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                </button>
                <div class="flex-1">
                  <div class="h-1 bg-slate-300 rounded-full">
                    <div class="w-0 h-full bg-violet-600 rounded-full"></div>
                  </div>
                  <div class="flex justify-between mt-1 text-xs text-slate-500">
                    <span>0:00</span>
                    <span>\${duration}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 class="font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              Transcript
            </h3>
            <div class="space-y-3 max-h-64 overflow-y-auto">\${transcriptHtml}</div>
          </div>
        </div>
      \`;
      document.getElementById('callDetailPanel').classList.remove('hidden');
    }

    function closeCallDetails() {
      selectedCallId = null;
      document.getElementById('callDetailPanel').classList.add('hidden');
    }

    function renderLeadItem(lead, detailed = false) {
      const statusColors = {
        new: 'bg-emerald-100 text-emerald-800',
        contacted: 'bg-blue-100 text-blue-800',
        qualified: 'bg-violet-100 text-violet-800',
        converted: 'bg-green-100 text-green-800',
        lost: 'bg-slate-100 text-slate-800'
      };
      const interestColors = {
        high: 'bg-red-100 text-red-800',
        medium: 'bg-amber-100 text-amber-800',
        low: 'bg-blue-100 text-blue-800'
      };
      const interestLabels = {
        high: '🔥 Hot',
        medium: '🌡️ Warm',
        low: '❄️ Cold'
      };
      const sourceLabels = {
        phone_call: 'Phone Call',
        website_widget: 'Widget',
        demo: 'Demo',
        referral: 'Referral',
        other: 'Other'
      };
      
      if (!detailed) {
        return \`
          <div class="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white text-xs font-medium">\${(lead.name || '?').split(' ').map(n => n[0]).join('').slice(0,2)}</div>
              <div>
                <p class="font-medium text-slate-900">\${lead.name || 'Unknown'}</p>
                <p class="text-sm text-slate-500">\${lead.email || lead.phone || 'No contact'}</p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <span class="px-2 py-1 \${interestColors[lead.interest_level] || 'bg-slate-100 text-slate-800'} text-xs font-medium rounded-full">\${interestLabels[lead.interest_level] || 'Unknown'}</span>
            </div>
          </div>
        \`;
      }
      
      return \`
        <div class="p-4 bg-slate-50 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors" onclick="toggleLeadDetails('\${lead.id}')">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-4">
              <div class="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white font-medium">\${(lead.name || '?').split(' ').map(n => n[0]).join('').slice(0,2)}</div>
              <div>
                <p class="font-medium text-slate-900">\${lead.name || 'Unknown'}</p>
                <div class="flex items-center gap-2 text-sm text-slate-500">
                  \${lead.email ? '<span class="flex items-center gap-1"><svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>' + lead.email + '</span>' : ''}
                </div>
                \${lead.phone ? '<p class="text-sm text-slate-500">' + lead.phone + '</p>' : ''}
              </div>
            </div>
            <div class="text-right flex items-center gap-3">
              \${lead.company ? '<span class="text-sm text-slate-500 hidden md:block">' + lead.company + '</span>' : ''}
              <div class="space-y-1">
                <span class="px-2 py-1 \${interestColors[lead.interest_level] || 'bg-slate-100 text-slate-800'} text-xs font-medium rounded-full block">\${interestLabels[lead.interest_level] || 'Unknown'}</span>
                <span class="px-2 py-1 \${statusColors[lead.status] || 'bg-slate-100 text-slate-800'} text-xs font-medium rounded-full block">\${lead.status || 'new'}</span>
              </div>
            </div>
          </div>
          <div id="lead-details-\${lead.id}" class="hidden mt-4 pt-4 border-t border-slate-200">
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
              <div>
                <p class="text-slate-500">Company</p>
                <p class="font-medium text-slate-900">\${lead.company || '-'}</p>
              </div>
              <div>
                <p class="text-slate-500">Source</p>
                <p class="font-medium text-slate-900">\${sourceLabels[lead.source] || lead.source || 'Other'}</p>
              </div>
              <div>
                <p class="text-slate-500">Created</p>
                <p class="font-medium text-slate-900">\${lead.created_date ? new Date(lead.created_date).toLocaleDateString() : '-'}</p>
              </div>
              <div>
                <p class="text-slate-500">Score</p>
                <p class="font-medium text-slate-900">\${lead.score || 0}/100</p>
              </div>
            </div>
            \${lead.notes ? '<div class="mb-4"><p class="text-sm text-slate-500 mb-1">Notes</p><p class="text-sm bg-white rounded-lg p-3 text-slate-700">' + lead.notes + '</p></div>' : ''}
            \${lead.tags && lead.tags.length > 0 ? '<div class="mb-4"><p class="text-sm text-slate-500 mb-2">Tags</p><div class="flex flex-wrap gap-2">' + lead.tags.map(tag => '<span class="px-2 py-1 bg-white border border-slate-200 rounded-full text-xs text-slate-600">' + tag + '</span>').join('') + '</div></div>' : ''}
            <div class="flex gap-2">
              \${lead.phone ? '<a href="tel:' + lead.phone + '" class="px-3 py-1.5 border border-slate-200 rounded-lg text-sm font-medium hover:bg-white flex items-center gap-2"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>Call</a>' : ''}
              \${lead.email ? '<a href="mailto:' + lead.email + '" class="px-3 py-1.5 border border-slate-200 rounded-lg text-sm font-medium hover:bg-white flex items-center gap-2"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>Email</a>' : ''}
            </div>
          </div>
        </div>
      \`;
    }
    
    function toggleLeadDetails(leadId) {
      const el = document.getElementById('lead-details-' + leadId);
      if (el) el.classList.toggle('hidden');
    }

    function renderAgentItem(agent) {
      return \`
        <div class="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white font-semibold">\${(agent.name || 'A')[0].toUpperCase()}</div>
            <div>
              <p class="font-medium text-slate-900">\${agent.name || 'Unnamed Agent'}</p>
              <p class="text-sm text-slate-500">\${agent.role || 'No role'}</p>
            </div>
          </div>
          <span class="px-2 py-1 \${agent.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-800'} text-xs font-medium rounded-full">\${agent.status || 'inactive'}</span>
        </div>
      \`;
    }

    function renderVoiceItem(voice) {
      return \`
        <div class="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center">
              <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"/></svg>
            </div>
            <div>
              <p class="font-medium text-slate-900">\${voice.name || 'Unnamed Voice'}</p>
              <p class="text-sm text-slate-500">\${voice.provider || 'Unknown'} • \${voice.gender || ''} • \${voice.accent || ''}</p>
            </div>
          </div>
        </div>
      \`;
    }

    function renderKnowledgeItem(kb) {
      const typeIcons = { text: '📝', url: '🔗', file: '📄' };
      return \`
        <div class="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
          <div class="flex items-center gap-3">
            <span class="text-2xl">\${typeIcons[kb.type] || '📄'}</span>
            <div>
              <p class="font-medium text-slate-900">\${kb.title || 'Untitled'}</p>
              <p class="text-sm text-slate-500">\${kb.type || 'text'} • \${kb.status || 'processing'}</p>
            </div>
          </div>
          <span class="px-2 py-1 \${kb.status === 'ready' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'} text-xs font-medium rounded-full">\${kb.status || 'processing'}</span>
        </div>
      \`;
    }

    function renderPhoneItem(agent) {
      if (!agent.phone_number) return '';
      return \`
        <div class="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
              <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
            </div>
            <div>
              <p class="font-medium text-slate-900">\${agent.phone_number}</p>
              <p class="text-sm text-slate-500">Assigned to: \${agent.name || 'Unknown Agent'}</p>
            </div>
          </div>
          <span class="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">Active</span>
        </div>
      \`;
    }

    async function loadDashboard() {
      const sessionStr = localStorage.getItem('client_session');
      if (!sessionStr) { showError('No session found. Please log in.'); return; }

      try {
        sessionData = JSON.parse(sessionStr);
      } catch (e) {
        showError('Invalid session. Please log in again.');
        return;
      }

      if (!sessionData.sub_account_id || sessionData.link_id !== linkId) {
        showError('Invalid session. Please log in again.');
        return;
      }

      if (sessionData.client_name) {
        document.getElementById('clientName').textContent = sessionData.client_name;
      }

      showDashboard();

      // Fetch all data
      const data = await fetchData('getClientData', { sub_account_id: sessionData.sub_account_id });
      
      if (data && !data.error) {
        cachedData = data;
        
        // Update stats
        document.getElementById('totalCalls').textContent = data.conversations?.length || 0;
        document.getElementById('totalLeads').textContent = data.leads?.length || 0;
        
        // Calendar events loaded later
        calendarEvents = data.calendarEvents || [];
        document.getElementById('totalAppointments').textContent = calendarEvents.length || 0;
        
        // Update call outcomes legend
        const completed = data.conversations?.filter(c => c.status === 'completed').length || 0;
        const transferred = data.conversations?.filter(c => c.status === 'transferred').length || 0;
        const failed = data.conversations?.filter(c => c.status === 'failed').length || 0;
        const active = data.conversations?.filter(c => c.status === 'active').length || 0;
        
        document.getElementById('callOutcomes').innerHTML = \`
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 rounded-full bg-green-500"></div>
              <span class="text-sm text-slate-600">Completed</span>
            </div>
            <span class="font-semibold text-slate-900">\${completed}</span>
          </div>
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 rounded-full bg-violet-500"></div>
              <span class="text-sm text-slate-600">Transferred</span>
            </div>
            <span class="font-semibold text-slate-900">\${transferred}</span>
          </div>
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 rounded-full bg-red-500"></div>
              <span class="text-sm text-slate-600">Failed</span>
            </div>
            <span class="font-semibold text-slate-900">\${failed}</span>
          </div>
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 rounded-full bg-blue-500"></div>
              <span class="text-sm text-slate-600">Active</span>
            </div>
            <span class="font-semibold text-slate-900">\${active}</span>
          </div>
        \`;

        // Initialize charts
        initCharts(data);

        // Recent calls
        allConversations = data.conversations || [];
        if (data.conversations?.length > 0) {
          document.getElementById('recentCallsList').innerHTML = '<div class="space-y-3">' + data.conversations.slice(0, 5).map(renderCallItem).join('') + '</div>';
          document.getElementById('allCallsList').innerHTML = '<div class="space-y-3">' + data.conversations.map(renderCallItem).join('') + '</div>';
          document.getElementById('callsCount').textContent = data.conversations.length + ' calls';
        }

        // Leads
        allLeadsData = data.leads || [];
        if (data.leads?.length > 0) {
          document.getElementById('recentLeadsList').innerHTML = '<div class="space-y-3">' + data.leads.slice(0, 5).map(l => renderLeadItem(l, false)).join('') + '</div>';
          document.getElementById('allLeadsList').innerHTML = '<div class="space-y-3">' + data.leads.map(l => renderLeadItem(l, true)).join('') + '</div>';
          document.getElementById('leadsCount').textContent = data.leads.length + ' leads';
          // Update lead stats
          document.getElementById('totalLeadsStat').textContent = data.leads.length;
          document.getElementById('hotLeadsStat').textContent = data.leads.filter(l => l.interest_level === 'high').length;
          document.getElementById('warmLeadsStat').textContent = data.leads.filter(l => l.interest_level === 'medium').length;
          document.getElementById('coldLeadsStat').textContent = data.leads.filter(l => l.interest_level === 'low').length;
        }

        // Agents
        if (data.agents?.length > 0) {
          document.getElementById('allAgentsList').innerHTML = '<div class="space-y-3">' + data.agents.map(renderAgentItem).join('') + '</div>';
          document.getElementById('agentsCount').textContent = data.agents.length + ' agents';
        }

        // Voices
        if (data.voices?.length > 0) {
          document.getElementById('allVoicesList').innerHTML = '<div class="space-y-3">' + data.voices.map(renderVoiceItem).join('') + '</div>';
          document.getElementById('voicesCount').textContent = data.voices.length + ' voices';
        }

        // Knowledge Base
        if (data.knowledgeBase?.length > 0) {
          document.getElementById('allKnowledgeList').innerHTML = '<div class="space-y-3">' + data.knowledgeBase.map(renderKnowledgeItem).join('') + '</div>';
          document.getElementById('knowledgeCount').textContent = data.knowledgeBase.length + ' items';
        }

        // Phone Numbers (from agents)
        const phonesHtml = data.agents?.filter(a => a.phone_number).map(renderPhoneItem).join('');
        if (phonesHtml) {
          document.getElementById('allPhonesList').innerHTML = '<div class="space-y-3">' + phonesHtml + '</div>';
          document.getElementById('phonesCount').textContent = data.agents.filter(a => a.phone_number).length + ' numbers';
        }

        // Calendar Events
        calendarEvents = data.calendarEvents || [];
        if (data.subAccount?.availability) {
          subAccountAvailability = data.subAccount.availability;
        }
        weekStartDate = getWeekStart(new Date());
        updateCalendarHeader();
        renderCalendar();
        renderAvailability();
      }
    }

    // Auto-refresh every 30 seconds
    async function startAutoRefresh() {
      if (refreshInterval) clearInterval(refreshInterval);
      refreshInterval = setInterval(async () => {
        if (sessionData?.sub_account_id) {
          const data = await fetchData('getClientData', { sub_account_id: sessionData.sub_account_id });
          if (data && !data.error) {
            document.getElementById('totalCalls').textContent = data.conversations?.length || 0;
            document.getElementById('totalLeads').textContent = data.leads?.length || 0;
            document.getElementById('totalAgents').textContent = data.agents?.length || 0;
            
            const completed = data.conversations?.filter(c => c.status === 'completed').length || 0;
            const total = data.conversations?.length || 1;
            document.getElementById('successRate').textContent = Math.round((completed / total) * 100) + '%';

            allConversations = data.conversations || [];
            if (data.conversations?.length > 0) {
              document.getElementById('recentCallsList').innerHTML = '<div class="space-y-3">' + data.conversations.slice(0, 5).map(renderCallItem).join('') + '</div>';
              document.getElementById('allCallsList').innerHTML = '<div class="space-y-3">' + data.conversations.map(renderCallItem).join('') + '</div>';
              document.getElementById('callsCount').textContent = data.conversations.length + ' calls';
            }

            if (data.leads?.length > 0) {
              document.getElementById('recentLeadsList').innerHTML = '<div class="space-y-3">' + data.leads.slice(0, 5).map(l => renderLeadItem(l, false)).join('') + '</div>';
              document.getElementById('allLeadsList').innerHTML = '<div class="space-y-3">' + data.leads.map(l => renderLeadItem(l, true)).join('') + '</div>';
              document.getElementById('leadsCount').textContent = data.leads.length + ' leads';
            }

            if (data.agents?.length > 0) {
              document.getElementById('allAgentsList').innerHTML = '<div class="space-y-3">' + data.agents.map(renderAgentItem).join('') + '</div>';
              document.getElementById('agentsCount').textContent = data.agents.length + ' agents';
            }

            if (data.voices?.length > 0) {
              document.getElementById('allVoicesList').innerHTML = '<div class="space-y-3">' + data.voices.map(renderVoiceItem).join('') + '</div>';
              document.getElementById('voicesCount').textContent = data.voices.length + ' voices';
            }

            if (data.knowledgeBase?.length > 0) {
              document.getElementById('allKnowledgeList').innerHTML = '<div class="space-y-3">' + data.knowledgeBase.map(renderKnowledgeItem).join('') + '</div>';
              document.getElementById('knowledgeCount').textContent = data.knowledgeBase.length + ' items';
            }

            const phonesHtml = data.agents?.filter(a => a.phone_number).map(renderPhoneItem).join('');
            if (phonesHtml) {
              document.getElementById('allPhonesList').innerHTML = '<div class="space-y-3">' + phonesHtml + '</div>';
              document.getElementById('phonesCount').textContent = data.agents.filter(a => a.phone_number).length + ' numbers';
            }

            calendarEvents = data.calendarEvents || [];
            if (data.subAccount?.availability) {
              subAccountAvailability = data.subAccount.availability;
            }
            if (currentPage === 'calendar') {
              renderCalendar();
            }
            if (currentPage === 'availability') {
              renderAvailability();
            }
          }
        }
      }, 30000);
    }

    // Availability functions
    function renderAvailability() {
      const container = document.getElementById('availabilityContainer');
      if (!container) return;

      const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
      
      container.innerHTML = days.map(day => {
        const slots = subAccountAvailability[day] || [];
        const hasSlots = slots.length > 0;
        
        return \`
          <div class="border border-slate-200 rounded-lg p-4">
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center gap-3">
                <input type="checkbox" id="day-\${day}" \${hasSlots ? 'checked' : ''} 
                  onchange="toggleDay('\${day}')"
                  class="w-4 h-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500">
                <label for="day-\${day}" class="font-medium text-slate-900">\${day}</label>
              </div>
              <button onclick="addTimeSlot('\${day}')" class="text-sm text-violet-600 hover:text-violet-700 font-medium">
                + Add Slot
              </button>
            </div>
            <div id="slots-\${day}" class="space-y-2">
              \${slots.length > 0 ? slots.map((slot, idx) => \`
                <div class="flex items-center gap-3">
                  <input type="time" value="\${slot.startTime || '09:00'}" 
                    onchange="updateSlot('\${day}', \${idx}, 'startTime', this.value)"
                    class="px-3 py-2 border border-slate-200 rounded-lg text-sm">
                  <span class="text-slate-500">to</span>
                  <input type="time" value="\${slot.endTime || '17:00'}" 
                    onchange="updateSlot('\${day}', \${idx}, 'endTime', this.value)"
                    class="px-3 py-2 border border-slate-200 rounded-lg text-sm">
                  <button onclick="removeSlot('\${day}', \${idx})" class="p-2 text-red-500 hover:bg-red-50 rounded">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                    </svg>
                  </button>
                </div>
              \`).join('') : '<p class="text-sm text-slate-500 italic">Unavailable</p>'}
            </div>
          </div>
        \`;
      }).join('');
    }

    function toggleDay(day) {
      const checkbox = document.getElementById('day-' + day);
      if (checkbox.checked) {
        if (!subAccountAvailability[day] || subAccountAvailability[day].length === 0) {
          subAccountAvailability[day] = [{ startTime: '09:00', endTime: '17:00' }];
        }
      } else {
        subAccountAvailability[day] = [];
      }
      renderAvailability();
    }

    function addTimeSlot(day) {
      if (!subAccountAvailability[day]) {
        subAccountAvailability[day] = [];
      }
      subAccountAvailability[day].push({ startTime: '09:00', endTime: '17:00' });
      renderAvailability();
    }

    function removeSlot(day, idx) {
      if (subAccountAvailability[day]) {
        subAccountAvailability[day].splice(idx, 1);
        renderAvailability();
      }
    }

    function updateSlot(day, idx, field, value) {
      if (subAccountAvailability[day] && subAccountAvailability[day][idx]) {
        subAccountAvailability[day][idx][field] = value;
      }
    }

    async function saveAvailability() {
      const res = await fetchData('updateClientAvailability', {
        sub_account_id: sessionData.sub_account_id,
        availability: subAccountAvailability
      });
      
      if (res && res.success) {
        alert('Availability saved successfully!');
      } else {
        alert('Failed to save availability: ' + (res?.error || 'Unknown error'));
      }
    }

    let allLeadsData = [];
    
    function filterLeads() {
      const search = (document.getElementById('leadsSearchInput')?.value || '').toLowerCase();
      const interestFilter = document.getElementById('leadsInterestFilter')?.value || 'all';
      const statusFilter = document.getElementById('leadsStatusFilter')?.value || 'all';
      
      const filtered = allLeadsData.filter(lead => {
        const matchesSearch = !search || 
          (lead.name || '').toLowerCase().includes(search) ||
          (lead.email || '').toLowerCase().includes(search) ||
          (lead.phone || '').includes(search);
        const matchesInterest = interestFilter === 'all' || lead.interest_level === interestFilter;
        const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
        return matchesSearch && matchesInterest && matchesStatus;
      });
      
      if (filtered.length > 0) {
        document.getElementById('allLeadsList').innerHTML = '<div class="space-y-3">' + filtered.map(l => renderLeadItem(l, true)).join('') + '</div>';
      } else {
        document.getElementById('allLeadsList').innerHTML = '<p class="text-slate-500 text-center py-8">No leads match your filters</p>';
      }
      document.getElementById('leadsCount').textContent = filtered.length + ' leads';
    }

    // Chart instances
    let callVolumeChartInstance = null;
    let outcomesChartInstance = null;
    let leadSourcesChartInstance = null;
    let durationChartInstance = null;
    let sentimentChartInstance = null;

    function initCharts(data) {
      const conversations = data.conversations || [];
      const leads = data.leads || [];
      
      // Call Volume Chart
      const days = parseInt(document.getElementById('chartPeriod')?.value || 7);
      const callsByDay = {};
      const today = new Date();
      
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const key = d.toISOString().split('T')[0];
        callsByDay[key] = 0;
      }
      
      conversations.forEach(c => {
        const date = c.created_date?.split('T')[0];
        if (callsByDay.hasOwnProperty(date)) {
          callsByDay[date]++;
        }
      });

      const labels = Object.keys(callsByDay).map(d => {
        const date = new Date(d);
        return date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
      });
      const values = Object.values(callsByDay);

      if (callVolumeChartInstance) callVolumeChartInstance.destroy();
      callVolumeChartInstance = new Chart(document.getElementById('callVolumeChart'), {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: 'Calls',
            data: values,
            borderColor: '#7c3aed',
            backgroundColor: 'rgba(124, 58, 237, 0.1)',
            fill: true,
            tension: 0.4
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
        }
      });

      // Outcomes Pie Chart
      const completed = conversations.filter(c => c.status === 'completed').length;
      const transferred = conversations.filter(c => c.status === 'transferred').length;
      const failed = conversations.filter(c => c.status === 'failed').length;
      const active = conversations.filter(c => c.status === 'active').length;

      if (outcomesChartInstance) outcomesChartInstance.destroy();
      outcomesChartInstance = new Chart(document.getElementById('outcomesChart'), {
        type: 'doughnut',
        data: {
          labels: ['Completed', 'Transferred', 'Failed', 'Active'],
          datasets: [{
            data: [completed, transferred, failed, active],
            backgroundColor: ['#10b981', '#8b5cf6', '#ef4444', '#3b82f6']
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false } }
        }
      });

      // Lead Sources Chart
      const sources = { phone_call: 0, website_widget: 0, demo: 0, referral: 0, other: 0 };
      leads.forEach(l => {
        const src = l.source || 'other';
        sources[src] = (sources[src] || 0) + 1;
      });

      if (leadSourcesChartInstance) leadSourcesChartInstance.destroy();
      leadSourcesChartInstance = new Chart(document.getElementById('leadSourcesChart'), {
        type: 'bar',
        data: {
          labels: ['Phone', 'Widget', 'Demo', 'Referral', 'Other'],
          datasets: [{
            data: [sources.phone_call, sources.website_widget, sources.demo, sources.referral, sources.other],
            backgroundColor: ['#7c3aed', '#3b82f6', '#10b981', '#f59e0b', '#6b7280']
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
        }
      });

      // Duration Distribution Chart
      const durations = { '0-1 min': 0, '1-3 min': 0, '3-5 min': 0, '5-10 min': 0, '10+ min': 0 };
      conversations.forEach(c => {
        const mins = (c.duration || 0) / 60;
        if (mins < 1) durations['0-1 min']++;
        else if (mins < 3) durations['1-3 min']++;
        else if (mins < 5) durations['3-5 min']++;
        else if (mins < 10) durations['5-10 min']++;
        else durations['10+ min']++;
      });

      if (durationChartInstance) durationChartInstance.destroy();
      durationChartInstance = new Chart(document.getElementById('durationChart'), {
        type: 'bar',
        data: {
          labels: Object.keys(durations),
          datasets: [{
            data: Object.values(durations),
            backgroundColor: '#7c3aed'
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
        }
      });

      // Sentiment Chart
      const sentiments = { positive: 0, neutral: 0, negative: 0 };
      conversations.forEach(c => {
        const s = c.sentiment || 'neutral';
        sentiments[s] = (sentiments[s] || 0) + 1;
      });

      if (sentimentChartInstance) sentimentChartInstance.destroy();
      sentimentChartInstance = new Chart(document.getElementById('sentimentChart'), {
        type: 'doughnut',
        data: {
          labels: ['Positive', 'Neutral', 'Negative'],
          datasets: [{
            data: [sentiments.positive, sentiments.neutral, sentiments.negative],
            backgroundColor: ['#10b981', '#6b7280', '#ef4444']
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { position: 'bottom' } }
        }
      });

      // Calculate trends
      calculateTrends(data);
    }

    function calculateTrends(data) {
      const conversations = data.conversations || [];
      const leads = data.leads || [];
      const events = calendarEvents || [];
      
      const today = new Date();
      const thisWeekStart = new Date(today);
      thisWeekStart.setDate(today.getDate() - 7);
      const lastWeekStart = new Date(today);
      lastWeekStart.setDate(today.getDate() - 14);

      // Calculate calls trend
      const thisWeekCalls = conversations.filter(c => new Date(c.created_date) >= thisWeekStart).length;
      const lastWeekCalls = conversations.filter(c => {
        const d = new Date(c.created_date);
        return d >= lastWeekStart && d < thisWeekStart;
      }).length;
      updateTrendDisplay('callsTrend', thisWeekCalls, lastWeekCalls);

      // Calculate leads trend
      const thisWeekLeads = leads.filter(l => new Date(l.created_date) >= thisWeekStart).length;
      const lastWeekLeads = leads.filter(l => {
        const d = new Date(l.created_date);
        return d >= lastWeekStart && d < thisWeekStart;
      }).length;
      updateTrendDisplay('leadsTrend', thisWeekLeads, lastWeekLeads);

      // Calculate appointments trend
      const thisWeekAppts = events.filter(e => new Date(e.date) >= thisWeekStart).length;
      const lastWeekAppts = events.filter(e => {
        const d = new Date(e.date);
        return d >= lastWeekStart && d < thisWeekStart;
      }).length;
      updateTrendDisplay('appointmentsTrend', thisWeekAppts, lastWeekAppts);

      // Calculate avg duration and success rate
      const totalDuration = conversations.reduce((acc, c) => acc + (c.duration || 0), 0);
      const avgSecs = conversations.length > 0 ? Math.round(totalDuration / conversations.length) : 0;
      const mins = Math.floor(avgSecs / 60);
      const secs = avgSecs % 60;
      document.getElementById('avgDuration').textContent = mins + ':' + String(secs).padStart(2, '0');

      const completed = conversations.filter(c => c.status === 'completed').length;
      const rate = conversations.length > 0 ? Math.round((completed / conversations.length) * 100) : 0;
      document.getElementById('successRate').textContent = rate + '%';
    }

    function updateTrendDisplay(elementId, current, previous) {
      const el = document.getElementById(elementId);
      if (!el) return;

      if (previous === 0 && current === 0) {
        el.innerHTML = '<span class="text-slate-400">No data</span>';
      } else if (previous === 0) {
        el.innerHTML = '<svg class="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg><span class="text-emerald-600">New</span>';
      } else {
        const change = Math.round(((current - previous) / previous) * 100);
        if (change >= 0) {
          el.innerHTML = '<svg class="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg><span class="text-emerald-600">+' + change + '%</span>';
        } else {
          el.innerHTML = '<svg class="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 17h8m0 0v-8m0 8l-8-8-4 4-6-6"/></svg><span class="text-red-600">' + change + '%</span>';
        }
      }
    }

    let cachedData = null;

    function updateCharts() {
      if (cachedData) initCharts(cachedData);
    }

    // Export functions
    function exportToCSV() {
      if (!cachedData) { alert('No data to export'); return; }
      
      let csv = 'Type,Name,Email,Phone,Status,Date\\n';
      
      // Leads
      (cachedData.leads || []).forEach(l => {
        csv += 'Lead,"' + (l.name || '') + '","' + (l.email || '') + '","' + (l.phone || '') + '","' + (l.status || '') + '","' + (l.created_date || '') + '"\\n';
      });
      
      // Calls
      (cachedData.conversations || []).forEach(c => {
        csv += 'Call,"' + (c.caller_name || '') + '","","' + (c.caller_phone || '') + '","' + (c.status || '') + '","' + (c.created_date || '') + '"\\n';
      });

      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'dashboard-export-' + new Date().toISOString().split('T')[0] + '.csv';
      a.click();
      URL.revokeObjectURL(url);
    }

    function exportToPDF() {
      const stats = {
        calls: document.getElementById('totalCalls').textContent,
        leads: document.getElementById('totalLeads').textContent,
        appointments: document.getElementById('totalAppointments').textContent,
        avgDuration: document.getElementById('avgDuration').textContent,
        successRate: document.getElementById('successRate').textContent
      };

      const content = \`
        <html>
        <head>
          <title>Dashboard Report</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; }
            h1 { color: #7c3aed; }
            .stats { display: flex; gap: 20px; margin: 20px 0; }
            .stat { background: #f8fafc; padding: 15px; border-radius: 8px; }
            .stat-value { font-size: 24px; font-weight: bold; }
            .stat-label { color: #64748b; font-size: 12px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #e2e8f0; padding: 8px; text-align: left; }
            th { background: #f1f5f9; }
          </style>
        </head>
        <body>
          <h1>Dashboard Report</h1>
          <p>Generated: \${new Date().toLocaleString()}</p>
          <div class="stats">
            <div class="stat"><div class="stat-value">\${stats.calls}</div><div class="stat-label">Total Calls</div></div>
            <div class="stat"><div class="stat-value">\${stats.leads}</div><div class="stat-label">Leads</div></div>
            <div class="stat"><div class="stat-value">\${stats.appointments}</div><div class="stat-label">Appointments</div></div>
            <div class="stat"><div class="stat-value">\${stats.avgDuration}</div><div class="stat-label">Avg Duration</div></div>
            <div class="stat"><div class="stat-value">\${stats.successRate}</div><div class="stat-label">Success Rate</div></div>
          </div>
          <h2>Recent Leads</h2>
          <table>
            <tr><th>Name</th><th>Email</th><th>Phone</th><th>Status</th></tr>
            \${(cachedData?.leads || []).slice(0, 10).map(l => '<tr><td>' + (l.name || '-') + '</td><td>' + (l.email || '-') + '</td><td>' + (l.phone || '-') + '</td><td>' + (l.status || '-') + '</td></tr>').join('')}
          </table>
        </body>
        </html>
      \`;

      const printWindow = window.open('', '_blank');
      printWindow.document.write(content);
      printWindow.document.close();
      printWindow.print();
    }

    loadDashboard().then(() => startAutoRefresh());
  </script>
</body>
</html>
    `;

    return new Response(html, {
      headers: { 'Content-Type': 'text/html; charset=utf-8' }
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});