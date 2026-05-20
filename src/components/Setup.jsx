import React, { useState } from 'react';

export default function Setup({ apiKey, onSaveApiKey }) {
  const [keyInput, setKeyInput] = useState(apiKey || '');
  const [showKey, setShowKey] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    if (!keyInput.trim()) {
      setStatusMessage('Por favor ingresa una API Key válida.');
      return;
    }
    onSaveApiKey(keyInput.trim());
    setStatusMessage('API Key guardada correctamente en este dispositivo.');
    setTimeout(() => setStatusMessage(''), 3000);
  };

  return (
    <div className="flex flex-col gap-6 max-w-md mx-auto">
      <h2 className="text-headline-lg font-headline-lg border-b border-outline-variant/30 pb-4 flex items-center gap-2">
        <span className="material-symbols-outlined text-primary text-3xl">settings</span>
        Configuración
      </h2>

      <div className="glass-panel p-panel-padding rounded-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-2 opacity-10">
          <span className="material-symbols-outlined text-6xl">vpn_key</span>
        </div>
        <span className="text-label-caps font-label-caps text-on-surface-variant block mb-2">MOTOR DE IA (GEMINI 2.5)</span>
        <p className="text-body-sm text-on-surface-variant mb-4">
          Para que el simulador y la evaluación del Dr. House funcionen, necesitas una clave de API de Google Gemini (es gratuita y permite hasta 1500 req/día).
        </p>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full bg-surface-container border border-outline-variant/50 rounded-lg py-3 px-4 text-body-sm focus:border-primary focus:ring-0 placeholder:text-outline/40 pr-12 text-on-surface"
              autoComplete="off"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary min-w-[44px] min-h-[44px] flex items-center justify-center"
            >
              <span className="material-symbols-outlined">
                {showKey ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>

          <button
            type="submit"
            className="w-full bg-primary py-3 rounded-lg font-bold text-on-primary tracking-tight active:scale-[0.98] transition-all hover:brightness-110 flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined">save</span>
            GUARDAR CLAVE DE API
          </button>
        </form>

        {statusMessage && (
          <div className="mt-4 p-3 bg-primary/10 border border-primary/30 rounded text-center text-body-sm text-primary">
            {statusMessage}
          </div>
        )}
      </div>

      <div className="glass-panel p-panel-padding rounded-xl">
        <span className="text-label-caps font-label-caps text-on-surface-variant block mb-2">ESTADO DEL SISTEMA</span>
        <div className="space-y-2 text-body-sm">
          <div className="flex justify-between border-b border-outline-variant/10 py-2">
            <span className="text-on-surface-variant">Conexión con Gemini:</span>
            <span className={apiKey ? "text-primary font-bold" : "text-error font-bold"}>
              {apiKey ? "CONFIGURADO" : "PENDIENTE API KEY"}
            </span>
          </div>
          <div className="flex justify-between border-b border-outline-variant/10 py-2">
            <span className="text-on-surface-variant">Sincronización Stitch:</span>
            <span className="text-primary font-bold">ONLINE (MCP)</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-on-surface-variant">Modo Offline:</span>
            <span className="text-primary font-bold">SOPORTADO (PWA)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
