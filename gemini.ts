@import "tailwindcss";

@theme {
  --color-bg: #F8FAFC;
  --color-brand: #6366F1;
  --color-brand-dark: #4F46E5;
  --color-sidebar: #0F172A;
  --color-sidebar-accent: #334155;
  --color-slate-800: #1E293B;
  --color-slate-100: #F1F5F9;
  --color-slate-200: #E2E8F0;
  --color-slate-300: #CBD5E1;
  
  --font-sans: "Inter", "Helvetica Neue", Arial, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
}

/* Custom Scrollbar */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 10px;
}

::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500&display=swap');

body {
  @apply bg-bg text-slate-800 font-sans antialiased;
}

.geometric-shadow {
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
}

@keyframes pulse-red {
  0%, 100% { background-color: rgba(239, 68, 68, 0.03); }
  50% { background-color: rgba(239, 68, 68, 0.08); }
}

.status-urgent {
  animation: pulse-red 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  border-left-color: #ef4444 !important;
}
