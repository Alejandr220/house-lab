import React from 'react';

export default function Metrics({ metrics = {}, lessonsLeft = 20, dailyTarget = 20, completedToday = 0 }) {
  const metricsData = [
    { name: 'Frialdad Táctica', value: metrics.tacticalColdness || 55 },
    { name: 'Sarcasmo Analítico', value: metrics.analyticalSarcasm || 60 },
    { name: 'Concisión Quirúrgica', value: metrics.surgicalConciseness || 42 },
    { name: 'Lenguaje Corporal / Tono', value: metrics.bodyLanguage || 55 },
    { name: 'Reframing', value: metrics.reframing || 58 },
    { name: 'Destrucción de Objeciones', value: metrics.objectionDestruction || 62 },
  ];

  const lowestMetric = metricsData.reduce((prev, curr) => (prev.value < curr.value ? prev : curr), metricsData[0]);

  return (
    <div className="flex flex-col gap-6 max-w-md mx-auto w-full">
      <h2 className="text-headline-lg font-headline-lg border-b border-outline-variant/30 pb-4 flex items-center gap-2">
        <span className="material-symbols-outlined text-primary text-3xl">bar_chart</span>
        Análisis de Desempeño
      </h2>

      {/* Tarjeta de Progreso del Día (Kill-Switch) */}
      <div className="glass-panel p-panel-padding rounded-xl relative overflow-hidden border-l-4 border-l-primary">
        <div className="absolute top-0 right-0 p-2 opacity-5">
          <span className="material-symbols-outlined text-6xl">check_circle</span>
        </div>
        <span className="text-label-caps font-label-caps text-on-surface-variant block mb-2">CONTROL DIARIO DE ALERTAS (KILL-SWITCH)</span>
        
        <div className="flex justify-between items-center mb-3">
          <span className="text-body-sm text-on-surface">
            {lessonsLeft === 0 
              ? '🎉 Alertas silenciadas. ¡Cumpliste con tu dosis diaria!' 
              : `Te faltan ${lessonsLeft} lecciones para desactivar los recordatorios del Dr. House.`}
          </span>
        </div>
        
        {/* Barra de progreso visual */}
        <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden mb-2">
          <div 
            className="h-full bg-primary transition-all duration-500 ease-out" 
            style={{ width: `${Math.min(100, (completedToday / dailyTarget) * 100)}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-[10px] font-mono text-on-surface-variant">
          <span>COMPLETADO: {completedToday} lecciones</span>
          <span>OBJETIVO: {dailyTarget} lecciones</span>
        </div>
      </div>

      {/* Métricas Clínicas */}
      <div className="glass-panel p-panel-padding rounded-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-2 opacity-5">
          <span className="material-symbols-outlined text-6xl">insights</span>
        </div>
        <span className="text-label-caps font-label-caps text-on-surface-variant block mb-4">MÉTRICAS CLÍNICAS</span>
        
        <div className="space-y-6">
          {metricsData.map((metric, index) => (
            <div key={index}>
              <div className="flex justify-between mb-2">
                <span className="text-label-caps font-label-caps text-on-background">{metric.name}</span>
                <span className="text-mono-data text-primary font-bold">{metric.value}%</span>
              </div>
              <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-500 ease-out" 
                  style={{ width: `${metric.value}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {lowestMetric.value < 60 && (
        <div className="bg-tertiary-container/10 border border-tertiary/30 p-panel-padding rounded-xl mt-2 flex gap-3 animate-pulse">
          <span className="material-symbols-outlined text-tertiary text-2xl flex-shrink-0">warning</span>
          <div>
            <span className="text-label-caps font-label-caps text-tertiary block mb-1">ALERTA DE RENDIMIENTO</span>
            <p className="text-body-sm text-on-surface">
              Habilidad a mejorar: <span className="font-bold text-tertiary">{lowestMetric.name} (Nivel Crítico)</span>. 
              {lowestMetric.name === 'Concisión Quirúrgica' 
                ? ' Hablar demasiado es admitir debilidad. Sea breve.' 
                : ' Refuerce esta técnica mediante la Práctica Diaria enfocada.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
