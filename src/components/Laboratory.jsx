import React, { useState, useEffect, useRef } from 'react';
import LiveRecordClient from './LiveRecordClient';

// Helper para resaltar visualmente acotaciones escénicas escritas entre paréntesis (ej: "(en voz baja)")
function highlightActingCues(text) {
  if (!text) return '';
  const parts = text.split(/(\([^)]+\))/g);
  return parts.map((part, index) => {
    if (part.startsWith('(') && part.endsWith(')')) {
      return (
        <span 
          key={index} 
          className="text-tertiary font-bold italic bg-tertiary-container/30 border border-tertiary/20 px-1.5 py-0.5 rounded mx-1 text-[11px] tracking-tight uppercase"
        >
          {part}
        </span>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

export default function Laboratory({ 
  onEvaluate, 
  evaluationResult, 
  onNextCase, 
  activeSituation,
  // Props de estado persistentes
  timeLeft,
  setTimeLeft,
  isTimerActive,
  setIsTimerActive,
  dailyDiagnosis,
  setDailyDiagnosis,
  diagnosticoIniciado,
  setDiagnosticoIniciado,
  subMode,
  setSubMode
}) {
  const timerRef = useRef(null);

  // Speech Recognition State for Daily Practice
  const [isRecordingDaily, setIsRecordingDaily] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Si la evaluación está visible o el subMode no es simulacion, apagar timer
    if (evaluationResult || subMode !== 'simulacion') {
      setIsTimerActive(false);
    }
    return () => clearInterval(timerRef.current);
  }, [subMode, evaluationResult, activeSituation]);

  useEffect(() => {
    if (isTimerActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isTimerActive) {
      clearInterval(timerRef.current);
      setIsTimerActive(false);
      handleTimeout();
    }
    return () => clearInterval(timerRef.current);
  }, [timeLeft, isTimerActive]);

  useEffect(() => {
    if (typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.lang = 'es-CL';
      rec.interimResults = false;

      rec.onresult = (event) => {
        const current = event.resultIndex;
        const transcript = event.results[current][0].transcript;
        
        // Inyección inteligente de puntuación acústica según el volumen y tono (Simulación)
        let processedTranscript = transcript;
        if (processedTranscript.toLowerCase().includes('inaceptable') || processedTranscript.toLowerCase().includes('exijo') || processedTranscript.toLowerCase().includes('gerente')) {
          processedTranscript = processedTranscript.toUpperCase() + '!!';
        } else if (processedTranscript.length > 50) {
          processedTranscript = processedTranscript + '...';
        }
        
        setDailyDiagnosis(prev => (prev ? prev + ' ' + processedTranscript : processedTranscript));
      };

      rec.onerror = (event) => {
        console.error('Error en reconocimiento de voz (Diario): ', event.error);
        setIsRecordingDaily(false);
      };

      rec.onend = () => {
        setIsRecordingDaily(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  const handleTimeout = () => {
    const finalAnswer = dailyDiagnosis.trim() || '[TIEMPO AGOTADO: El usuario no pudo formular una respuesta en 60 segundos]';
    onEvaluate({
      clientText: activeSituation.title,
      userAnswer: finalAnswer,
      timeTaken: 60,
      analysis: {
        hostility: 'Media',
        criticalPoint: 'Gestión bajo presión',
        sentiment: 'Estrés / Bloqueo'
      }
    });
  };

  const toggleRecordingDaily = () => {
    if (!recognitionRef.current) {
      alert('La transcripción de voz no está soportada en este navegador.');
      return;
    }

    if (isRecordingDaily) {
      recognitionRef.current.stop();
      setIsRecordingDaily(false);
    } else {
      setIsRecordingDaily(true);
      recognitionRef.current.start();
    }
  };

  const handleEvaluateDaily = () => {
    if (isRecordingDaily && recognitionRef.current) {
      recognitionRef.current.stop();
    }

    const finalAnswer = dailyDiagnosis.trim();
    if (!finalAnswer) {
      alert('Por favor redacta o dicta tu respuesta antes de evaluar.');
      return;
    }

    setIsTimerActive(false);
    const timeUsed = 60 - timeLeft;

    onEvaluate({
      clientText: activeSituation.title,
      userAnswer: finalAnswer,
      timeTaken: timeUsed,
      analysis: {
        hostility: 'Media',
        criticalPoint: activeSituation.title,
        sentiment: 'Objeción / Demanda'
      }
    });
  };

  const handleNext = () => {
    setDailyDiagnosis('');
    setTimeLeft(60);
    setIsTimerActive(false);
    setDiagnosticoIniciado(false);
    if (isRecordingDaily && recognitionRef.current) {
      recognitionRef.current.stop();
    }
    onNextCase();
  };

  const handleLiveCaseEvaluate = (data) => {
    onEvaluate({
      clientText: data.clientText,
      userAnswer: '[CASO REAL: Flujo Directo sin respuesta del usuario]',
      timeTaken: 5,
      analysis: data.analysis,
      isDirectLiveFlow: true
    });
  };

  return (
    <div className="flex flex-col gap-6 max-w-md mx-auto w-full">
      {/* Selector de Modo */}
      <nav className="flex w-full p-1 bg-surface-container-low rounded-lg border border-outline-variant/20">
        <button 
          onClick={() => {
            if (isRecordingDaily && recognitionRef.current) {
              recognitionRef.current.stop();
            }
            setDailyDiagnosis('');
            setTimeLeft(60);
            setIsTimerActive(false);
            setDiagnosticoIniciado(false);
            setSubMode('simulacion');
          }}
          className={`flex-1 py-2 font-label-caps text-label-caps rounded transition-all min-h-[44px] ${
            subMode === 'simulacion' 
              ? 'text-primary bg-surface-container-highest border border-primary/30 shadow-[0_0_10px_rgba(76,215,246,0.2)] font-bold' 
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          PRÁCTICA DIARIA
        </button>
        <button 
          onClick={() => {
            if (isRecordingDaily && recognitionRef.current) {
              recognitionRef.current.stop();
            }
            setDailyDiagnosis('');
            setTimeLeft(60);
            setIsTimerActive(false);
            setDiagnosticoIniciado(false);
            setSubMode('casoreal');
          }}
          className={`flex-1 py-2 font-label-caps text-label-caps rounded transition-all min-h-[44px] ${
            subMode === 'casoreal' 
              ? 'text-primary bg-surface-container-highest border border-primary/30 shadow-[0_0_10px_rgba(76,215,246,0.2)] font-bold' 
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          CASO REAL
        </button>
      </nav>

      {subMode === 'casoreal' ? (
        // MODO CASO REAL
        evaluationResult ? (
          <EvaluationResults 
            result={evaluationResult} 
            onNext={handleNext} 
          />
        ) : (
          <LiveRecordClient onEvaluate={handleLiveCaseEvaluate} />
        )
      ) : (
        // MODO PRÁCTICA DIARIA / SIMULACIÓN
        evaluationResult ? (
          <EvaluationResults 
            result={evaluationResult} 
            onNext={handleNext} 
          />
        ) : (
          <div className="space-y-6">
            {/* Tarjeta de Situación con temporizador */}
            <div className="glass-panel p-panel-padding rounded-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2 opacity-10">
                <span className="material-symbols-outlined text-6xl">biotech</span>
              </div>
              
              <div className="flex justify-between items-center mb-2">
                <span className="text-label-caps font-label-caps text-on-surface-variant">
                  {activeSituation.situationType}
                </span>
                
                <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold font-mono ${
                  timeLeft <= 15 
                    ? 'bg-error/10 text-error border-error/30 animate-pulse' 
                    : 'bg-primary/10 text-primary border-primary/30'
                }`}>
                  <span className="material-symbols-outlined text-sm">schedule</span>
                  {timeLeft}s
                </div>
              </div>
              
              <p className="font-headline-md text-headline-md text-on-surface leading-tight">
                {activeSituation.title}
              </p>

              <div className="w-full h-1 bg-surface-container rounded-full overflow-hidden mt-4">
                <div 
                  className={`h-full transition-all duration-1000 ease-linear ${timeLeft <= 15 ? 'bg-error' : 'bg-primary'}`}
                  style={{ width: `${(timeLeft / 60) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Botón de Iniciar Diagnóstico */}
            {!diagnosticoIniciado && (
              <button
                onClick={() => {
                  setDiagnosticoIniciado(true);
                  setIsTimerActive(true);
                }}
                className="w-full bg-[#4cd7f6] hover:bg-[#3bc6e5] text-[#090f16] py-4 rounded-xl font-headline-md text-headline-md font-extrabold tracking-tight active:scale-[0.98] transition-all shadow-[0_0_20px_rgba(76,215,246,0.4)] flex items-center justify-center gap-2 min-h-[44px]"
              >
                <span className="material-symbols-outlined">play_arrow</span>
                INICIAR DIAGNÓSTICO
              </button>
            )}

            {/* Panel de Entrada del Usuario */}
            <div 
              className="glass-panel overflow-hidden border-l-2 border-l-primary transition-all duration-300"
              style={{ opacity: !diagnosticoIniciado ? 0.5 : 1 }}
            >
              <div className="bg-surface-container-high/50 px-4 py-2 border-b border-outline-variant/30 flex justify-between items-center">
                <span className="font-label-caps text-label-caps text-on-surface-variant">
                  TU DIAGNÓSTICO (DIAGNÓSTICO RETÓRICO)
                </span>
                <div className="flex gap-1">
                  <button 
                    onClick={toggleRecordingDaily}
                    disabled={!diagnosticoIniciado}
                    className={`min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full transition-all ${
                      isRecordingDaily 
                        ? 'bg-error text-on-error animate-pulse' 
                        : 'bg-surface-container hover:bg-surface-container-highest text-primary'
                    }`}
                    style={{ opacity: !diagnosticoIniciado ? 0.5 : 1 }}
                    title={isRecordingDaily ? 'Detener dictado' : 'Dictar diagnóstico por voz'}
                  >
                    <span className="material-symbols-outlined text-lg">
                      {isRecordingDaily ? 'stop' : 'mic'}
                    </span>
                  </button>
                </div>
              </div>
              <div className="p-panel-padding">
                <textarea
                  value={dailyDiagnosis}
                  onChange={(e) => setDailyDiagnosis(e.target.value)}
                  disabled={!diagnosticoIniciado}
                  placeholder={
                    !diagnosticoIniciado 
                      ? 'Toca INICIAR DIAGNÓSTICO para comenzar'
                      : isRecordingDaily 
                        ? 'Escuchando tu dictado de voz...' 
                        : 'Escribe tu respuesta aplicando el modelo retórico del Dr. House... Usa sarcasmo, asertividad o inversión.'
                  }
                  className="w-full bg-transparent border-0 resize-none font-body-sm text-body-sm text-on-surface placeholder:text-outline/40 focus:ring-0 focus:outline-none min-h-[100px] text-base"
                  style={{ fontSize: '16px' }}
                />
              </div>
            </div>

            {/* Acción de Evaluar */}
            <button 
              onClick={handleEvaluateDaily}
              disabled={!diagnosticoIniciado}
              className="w-full bg-primary py-5 rounded-lg font-headline-md text-headline-md text-on-primary font-extrabold tracking-tight active:scale-[0.98] transition-all shadow-[0_0_20px_rgba(76,215,246,0.3)] hover:brightness-110 flex items-center justify-center gap-3 disabled:opacity-50"
              style={{ minHeight: '44px' }}
            >
              <span className="material-symbols-outlined">analytics</span>
              EVALUAR DIAGNÓSTICO
            </button>
          </div>
        )
      )}
    </div>
  );
}

// Subcomponente interno para mostrar los resultados de la evaluación
function EvaluationResults({ result, onNext }) {
  const [isProtocolOpen, setIsProtocolOpen] = useState(false);

  return (
    <div className="space-y-6">
      {/* Cabecera del Score */}
      <div className="flex items-center justify-between border-b border-outline-variant/20 pb-2">
        <span className="text-label-caps font-label-caps text-on-surface-variant">RESULTADO CLÍNICO</span>
        <span className="text-headline-lg font-headline-lg text-primary">{result.score}/10</span>
      </div>

      <div className="space-y-6">
        {/* Análisis Comparativo */}
        <div className="space-y-3">
          <span className="text-label-caps font-label-caps text-on-surface-variant">ANÁLISIS COMPARATIVO</span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="glass-panel p-4 rounded-xl border-l-2 border-outline-variant/30 flex flex-col justify-between">
              <div>
                <span className="text-label-caps font-label-caps text-on-surface-variant mb-2 block">TU DIAGNÓSTICO</span>
                <p className="text-body-sm text-on-surface">"{result.userAnswer}"</p>
              </div>
            </div>
            <div className="glass-panel p-4 rounded-xl border-l-2 border-primary flex flex-col gap-3">
              <div>
                <span className="text-label-caps font-label-caps text-primary mb-1 block">RÉPLICA HOUSE: PARTE 1</span>
                <p className="text-body-sm italic text-primary font-bold">"{result.houseProtocolPart1}"</p>
              </div>
              <div className="border-t border-primary/20 pt-2">
                <span className="text-[10px] uppercase text-primary/70 mb-1 block">RÉPLICA HOUSE: PARTE 2</span>
                <p className="text-body-sm italic text-primary">"{result.houseProtocolPart2}"</p>
              </div>
            </div>
          </div>
        </div>

        {/* 5. Cuadro de Corrección y Perfeccionamiento (Feedback de Actuación) */}
        {result.correction && (
          <div className="glass-panel rounded-xl overflow-hidden border border-tertiary/30">
            <div className="bg-tertiary/10 px-4 py-2 border-b border-tertiary/20 flex justify-between items-center">
              <span className="text-label-caps font-label-caps text-tertiary font-bold flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm">psychology</span>
                Corrección y Perfeccionamiento
              </span>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <span className="text-[10px] uppercase text-on-surface-variant block font-bold mb-1">ANÁLISIS DEL ERROR</span>
                <p className="text-body-sm text-on-surface-variant">{result.correction.errorAnalysis}</p>
              </div>
              <div className="border-t border-outline-variant/20 pt-3">
                <span className="text-[10px] uppercase text-tertiary block font-bold mb-1">LA FRASE PERFECCIONADA</span>
                <p className="text-body-md text-on-surface leading-relaxed">
                  {highlightActingCues(result.correction.perfectedPhrase)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Fichas de Parámetros */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-surface-container-low p-3 rounded-lg border border-outline-variant/20">
            <span className="text-[10px] uppercase text-on-surface-variant block">Fórmula Usada</span>
            <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded mt-1 inline-block">
              {result.formula || 'INVERSIÓN'}
            </span>
          </div>
          <div className="bg-surface-container-low p-3 rounded-lg border border-outline-variant/20">
            <span className="text-[10px] uppercase text-on-surface-variant block">Audiencia</span>
            <span className="text-xs font-bold text-on-surface mt-1 block">
              {result.audience || 'TIPO_A'}
            </span>
          </div>
          <div className="bg-surface-container-low p-3 rounded-lg border border-outline-variant/20">
            <span className="text-[10px] uppercase text-on-surface-variant block">Tiempo Empleado</span>
            <span className="text-xs font-bold text-on-surface mt-1 block">
              {result.timeTaken}s {result.timeTaken >= 60 && '(Agotado)'}
            </span>
          </div>
          <div className="bg-surface-container-low p-3 rounded-lg border border-outline-variant/20">
            <span className="text-[10px] uppercase text-on-surface-variant block">Nivel Requerido</span>
            <span className="text-xs font-bold text-on-surface mt-1 block">
              {result.level || 'Principiante'}
            </span>
          </div>
        </div>

        {/* Crítica Clínica */}
        <div className="glass-panel p-4 rounded-xl border-l-4 border-error">
          <span className="text-label-caps font-label-caps text-error mb-2 block font-bold">CRÍTICA CLÍNICA</span>
          <p className="text-body-sm italic text-on-surface">"{result.critique}"</p>
        </div>

        {/* Protocolo de Ejecución Desplegable */}
        <div className="glass-panel rounded-xl overflow-hidden">
          <button 
            onClick={() => setIsProtocolOpen(!isProtocolOpen)}
            className="w-full p-4 text-label-caps font-label-caps cursor-pointer flex justify-between items-center text-left min-h-[44px]"
          >
            PROTOCOLO_DE_EJECUCIÓN 
            <span className="material-symbols-outlined transition-transform duration-200" style={{ transform: isProtocolOpen ? 'rotate(180deg)' : 'none' }}>
              expand_more
            </span>
          </button>
          
          {isProtocolOpen && (
            <div className="p-4 pt-0 space-y-2 text-body-sm text-on-surface-variant border-t border-outline-variant/10">
              <div><span className="font-bold text-on-surface font-mono text-xs">VOZ:</span> {result.voice || 'Letal, firme, baja frecuencia.'}</div>
              <div><span className="font-bold text-on-surface font-mono text-xs">CADENCIA:</span> {result.cadence || 'Rápida, interrupciones precisas.'}</div>
              <div><span className="font-bold text-on-surface font-mono text-xs">ROSTRO:</span> {result.face || 'Sonrisa cínica, deadpan.'}</div>
              <div><span className="font-bold text-on-surface font-mono text-xs">MIRADA:</span> {result.gaze || 'Fija e intimidante.'}</div>
              <div><span className="font-bold text-on-surface font-mono text-xs">POSTURA:</span> {result.posture || 'Erguido, asimétrico.'}</div>
            </div>
          )}
        </div>

        {/* Secuencia Post */}
        <div className="space-y-2">
          <span className="text-label-caps font-label-caps text-on-surface-variant">SECUENCIA_POST</span>
          <p className="text-body-sm bg-surface-container-highest/30 p-3 rounded-lg border border-outline-variant/10 italic text-on-surface">
            {result.postSequence || 'Vuelve a tu actividad sin esperar reacción.'}
          </p>
        </div>

        {/* Botones de Acción */}
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {['Archivar', 'WhatsApp', 'Notas', 'Copiar', 'Compartir'].map((action) => (
              <button 
                key={action}
                onClick={() => alert(`Acción: ${action} (Simulado)`)}
                className="flex-grow py-2 px-3 border border-outline-variant/50 rounded-lg text-[10px] font-bold hover:bg-surface-container hover:text-primary transition-all uppercase min-h-[44px]"
              >
                {action}
              </button>
            ))}
          </div>
          
          <button 
            onClick={onNext}
            className="w-full py-4 bg-primary text-on-primary font-bold text-lg rounded-xl tracking-widest hover:brightness-110 active:scale-[0.98] transition-all shadow-lg shadow-primary/10 flex items-center justify-center gap-2 min-h-[44px]"
          >
            SIGUIENTE CASO 
            <span className="material-symbols-outlined">arrow_forward</span>
          </button>
        </div>
      </div>
    </div>
  );
}
