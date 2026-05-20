import React from 'react';

export default function Layout({ children, currentTab, setCurrentTab, mastery = 67 }) {
  const tabs = [
    { id: 'laboratorio', label: 'Laboratorio', icon: 'science' },
    { id: 'metrics', label: 'Métricas', icon: 'bar_chart' },
    { id: 'history', label: 'Historial', icon: 'folder_shared' },
    { id: 'settings', label: 'Ajustes', icon: 'settings' }
  ];

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col app-container">
      {/* Top App Bar */}
      <header className="fixed top-0 left-0 w-full z-50 bg-surface/80 backdrop-blur-xl border-b border-outline-variant/30 fixed-element-centered">
        <div className="flex justify-between items-center px-gutter h-16 w-full max-w-max-width mx-auto">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary text-2xl">clinical_notes</span>
            <span className="font-logo text-logo tracking-tighter">
              <span className="text-on-surface">House</span>
              <span className="text-primary">Lab</span>
            </span>
          </div>
          <div className="bg-surface-container-high px-4 py-1.5 rounded-full border border-outline-variant/50">
            <span className="text-label-caps font-label-caps text-primary">Mastery: {mastery}%</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow pt-24 pb-28 px-gutter max-w-max-width mx-auto w-full">
        {children}
      </main>

      {/* Bottom Nav Bar */}
      <nav className="fixed bottom-0 left-0 w-full z-50 bg-surface-container/90 backdrop-blur-lg border-t border-outline-variant/20 fixed-element-centered">
        <div className="flex justify-around items-center h-20 px-2 pb-safe w-full max-w-max-width mx-auto">
          {tabs.map((tab) => {
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setCurrentTab(tab.id)}
                className={`flex flex-col items-center justify-center transition-all duration-300 rounded-lg px-4 py-2 min-w-[44px] min-h-[44px] ${
                  isActive
                    ? 'text-primary drop-shadow-[0_0_8px_rgba(76,215,246,0.6)] scale-105'
                    : 'text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                <span 
                  className="material-symbols-outlined text-2xl"
                  style={{ fontVariationSettings: `'FILL' ${isActive ? 1 : 0}` }}
                >
                  {tab.icon}
                </span>
                <span className="font-label-caps text-label-caps mt-1">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Decorative monitor asset from Stitch styling */}
      <div className="fixed bottom-32 right-8 pointer-events-none opacity-20 hidden xl:block">
        <div className="w-48 h-48 rounded-full bg-primary/10 border border-primary/20 blur-xl animate-pulse absolute -z-10"></div>
      </div>
    </div>
  );
}
