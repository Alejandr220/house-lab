import React, { useState } from 'react';

export default function ClinicalHistory({ history = [], onToggleFavorite }) {
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'favorites'

  const filteredHistory = filterMode === 'favorites' 
    ? history.filter(item => item.isFavorite)
    : history;

  return (
    <div className="flex flex-col gap-6 max-w-md mx-auto w-full">
      <h2 className="text-headline-lg font-headline-lg border-b border-outline-variant/30 pb-4 flex items-center gap-2">
        <span className="material-symbols-outlined text-primary text-3xl">folder_shared</span>
        Historial Clínico
      </h2>

      {/* Botones de Filtro */}
      <div className="flex gap-2">
        <button
          onClick={() => setFilterMode('all')}
          className={`flex-1 py-2 text-xs font-bold uppercase rounded-lg border transition-all min-h-[44px] ${
            filterMode === 'all'
              ? 'bg-primary/20 border-primary text-primary shadow-[0_0_10px_rgba(76,215,246,0.2)]'
              : 'border-outline-variant/30 text-on-surface-variant hover:bg-surface-container'
          }`}
        >
          TODOS LOS CASOS
        </button>
        <button
          onClick={() => setFilterMode('favorites')}
          className={`flex-1 py-2 text-xs font-bold uppercase rounded-lg border transition-all min-h-[44px] ${
            filterMode === 'favorites'
              ? 'bg-primary/20 border-primary text-primary shadow-[0_0_10px_rgba(76,215,246,0.2)]'
              : 'border-outline-variant/30 text-on-surface-variant hover:bg-surface-container'
          }`}
        >
          SÓLO FAVORITOS ★
        </button>
      </div>

      {/* Lista del Historial */}
      {filteredHistory.length === 0 ? (
        <div className="glass-panel p-panel-padding text-center rounded-xl text-on-surface-variant text-body-sm">
          No hay casos guardados en esta categoría todavía.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filteredHistory.map((item) => (
            <div 
              key={item.id} 
              className="glass-panel p-4 rounded-xl flex flex-col gap-3 relative overflow-hidden border-l-4 border-primary"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[9px] uppercase font-bold text-primary tracking-widest block mb-0.5">
                    {item.formula || 'INVERSIÓN'} • {item.date}
                  </span>
                  <h4 className="font-bold text-base text-on-surface leading-tight">
                    {item.title}
                  </h4>
                </div>
                
                <button 
                  onClick={() => onToggleFavorite(item.id)}
                  className={`text-primary min-w-[44px] min-h-[44px] flex items-center justify-center transition-all ${
                    item.isFavorite 
                      ? 'drop-shadow-[0_0_8px_rgba(76,215,246,0.6)] scale-105' 
                      : 'opacity-40 hover:opacity-100'
                  }`}
                >
                  <span 
                    className="material-symbols-outlined" 
                    style={{ fontVariationSettings: `'FILL' ${item.isFavorite ? 1 : 0}` }}
                  >
                    star
                  </span>
                </button>
              </div>

              {/* Contenido expandido de la evaluación */}
              <div className="bg-surface-container-low/40 p-3 rounded border border-outline-variant/10 text-body-sm space-y-2">
                <div>
                  <span className="text-[10px] uppercase text-on-surface-variant font-bold block">Tu Respuesta:</span>
                  <p className="italic text-on-surface">"{item.userAnswer}"</p>
                </div>
                <div className="border-t border-outline-variant/10 pt-2">
                  <span className="text-[10px] uppercase text-primary font-bold block">Dictamen de House:</span>
                  <p className="text-primary italic">"{item.houseProtocol}"</p>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-outline-variant/10 text-xs">
                  <span className="text-on-surface-variant">Calificación: <span className="font-bold text-primary">{item.score}/10</span></span>
                  <span className="text-on-surface-variant">Tiempo: <span className="font-bold text-on-surface">{item.timeTaken}s</span></span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
