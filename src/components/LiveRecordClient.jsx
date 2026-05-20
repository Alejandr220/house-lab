import React, { useState, useEffect } from 'react';

export default function LiveRecordClient({ onEvaluate }) {
  const [isRecording, setIsRecording] = useState(false);
  const [clientTranscript, setClientTranscript] = useState(
    'Mire, esto es inaceptable. He conducido cuatro horas con mi familia y ahora me dicen que mi reserva de suite no aparece en el sistema. Tengo el correo de confirmación aquí mismo. Exijo una solución inmediata o quiero hablar con el gerente de zona ahora mismo.'
  );
  const [analysis, setAnalysis] = useState({
    hostility: 'Alta',
    criticalPoint: 'Reserva Perdida',
    sentiment: 'Frustración'
  });

  // Web Speech API Ref / State
  let recognition = null;
  if (typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.lang = 'es-CL'; // Español de Chile
    recognition.interimResults = false;
  }

  const startSpeechCapture = () => {
    if (!recognition) {
      alert('La transcripción de voz no está soportada en este navegador. Usa Chrome o Safari.');
      return;
    }
    
    setIsRecording(true);
    setClientTranscript('');
    
    recognition.onresult = (event) => {
      const current = event.resultIndex;
      const transcript = event.results[current][0].transcript;
      setClientTranscript(prev => prev + ' ' + transcript);
      
      // Simular un análisis de sentimiento dinámico basado en palabras clave
      const text = transcript.toLowerCase();
      let hostility = 'Baja';
      let criticalPoint = 'Consulta General';
      let sentiment = 'Neutral';

      if (text.toLowerCase().includes('malo') || text.includes('inaceptable') || text.includes('exijo') || text.includes('gerente')) {
        hostility = 'Alta';
        criticalPoint = 'Problema de Servicio';
        sentiment = 'Enojo / Frustración';
      } else if (text.includes('espera') || text.includes('tarde') || text.includes('demora')) {
        hostility = 'Media';
        criticalPoint = 'Retraso de Tiempo';
        sentiment = 'Impaciencia';
      }

      setAnalysis({ hostility, criticalPoint, sentiment });
    };

    recognition.onerror = (event) => {
      console.error('Error en reconocimiento de voz: ', event.error);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
  };

  const stopSpeechCapture = () => {
    if (recognition && isRecording) {
      recognition.stop();
      setIsRecording(false);
    }
  };

  const handleRecordToggle = () => {
    if (isRecording) {
      stopSpeechCapture();
    } else {
      startSpeechCapture();
    }
  };

  const handleEvaluateSubmit = () => {
    if (!clientTranscript.trim()) {
      alert('El texto del cliente no puede estar vacío.');
      return;
    }
    onEvaluate({
      clientText: clientTranscript,
      analysis: analysis
    });
  };

  return (
    <div className="space-y-6">
      {/* Recording Action */}
      <div className="glass-panel p-panel-padding relative overflow-hidden flex flex-col items-center justify-center text-center">
        <div className="scanline"></div>
        <div className="mb-4 relative">
          <div className={`absolute inset-0 rounded-full blur-xl transition-all ${isRecording ? 'bg-error/30 animate-pulse' : 'bg-error/10'}`}></div>
          <button 
            onClick={handleRecordToggle}
            className={`relative text-on-error w-16 h-16 rounded-full flex items-center justify-center shadow-lg active:scale-95 transition-all ${isRecording ? 'bg-error recording-pulse-active' : 'bg-error/80 hover:bg-error'}`}
            style={{ minWidth: '44px', minHeight: '44px' }}
          >
            <span className="material-symbols-outlined text-3xl">
              {isRecording ? 'stop' : 'mic'}
            </span>
          </button>
        </div>
        <h3 className="font-headline-md text-headline-md text-on-surface mb-2">
          {isRecording ? 'Escuchando al Cliente...' : 'Grabar Cliente en Vivo'}
        </h3>
        <p className="font-body-sm text-body-sm text-on-surface-variant">
          {isRecording ? 'Presiona Stop para detener la grabación' : 'Capture el audio ambiental para diagnóstico inmediato.'}
        </p>
      </div>

      {/* Transcription Panel */}
      <div className="glass-panel overflow-hidden border-l-2 border-l-primary">
        <div className="bg-surface-container-high/50 px-4 py-2 border-b border-outline-variant/30 flex justify-between items-center">
          <span className="font-label-caps text-label-caps text-on-surface-variant">LO QUE DICE EL CLIENTE...</span>
          <span className={`flex h-2 w-2 rounded-full bg-primary ${isRecording ? 'animate-pulse' : ''}`}></span>
        </div>
        <div className="p-panel-padding">
          <div className="flex gap-4">
            <div className="mt-1">
              <span className="material-symbols-outlined text-primary">record_voice_over</span>
            </div>
            <textarea
              value={clientTranscript}
              onChange={(e) => setClientTranscript(e.target.value)}
              placeholder="Comience a hablar para transcribir el audio en tiempo real o edite este texto..."
              className="w-full bg-transparent border-0 resize-none font-body-lg text-body-lg italic text-on-surface placeholder:text-outline/40 focus:ring-0 focus:outline-none min-h-[100px] text-base"
              style={{ fontSize: '16px' }}
            />
          </div>
          
          <div className="mt-4 flex flex-wrap gap-2 overflow-x-auto pb-2">
            <span className="px-2 py-1 bg-error-container/20 text-error text-[10px] font-bold uppercase rounded border border-error/30">
              Hostilidad: {analysis.hostility}
            </span>
            <span className="px-2 py-1 bg-tertiary-container/20 text-tertiary text-[10px] font-bold uppercase rounded border border-tertiary/30">
              Punto Crítico: {analysis.criticalPoint}
            </span>
            <span className="px-2 py-1 bg-primary-container/20 text-primary text-[10px] font-bold uppercase rounded border border-primary/30">
              Sentimiento: {analysis.sentiment}
            </span>
          </div>
        </div>
      </div>

      {/* Main Action */}
      <button 
        onClick={handleEvaluateSubmit}
        disabled={isRecording}
        className={`w-full py-5 rounded-lg font-headline-md text-headline-md text-on-primary font-extrabold tracking-tight active:scale-[0.98] transition-all shadow-[0_0_20px_rgba(76,215,246,0.3)] flex items-center justify-center gap-3 ${isRecording ? 'bg-primary/50 cursor-not-allowed' : 'bg-primary hover:brightness-110'}`}
        style={{ minHeight: '44px' }}
      >
        <span className="material-symbols-outlined">bolt</span>
        GENERAR RÉPLICA DE HOUSE INMEDIATA
      </button>
    </div>
  );
}
