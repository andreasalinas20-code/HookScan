
import React, { useState, useRef, useCallback } from 'react';
import { VideoFile, AnalysisResult } from './types';
import { analyzeVideo, fileToBase64 } from './services/geminiService';
import ScoreCard from './components/ScoreCard';
import { 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Sparkles, 
  Type as FontIcon, 
  Zap, 
  Lightbulb,
  Video as VideoIcon
} from 'lucide-react';

const App: React.FC = () => {
  const [video, setVideo] = useState<VideoFile | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 20 * 1024 * 1024) { // Límite de 20MB para la demo
        setError("El archivo es demasiado grande. Por favor, sube un video de menos de 20MB.");
        return;
      }
      const previewUrl = URL.createObjectURL(file);
      setVideo({ file, previewUrl });
      setResult(null);
      setError(null);
    }
  };

  const handleAnalyze = async () => {
    if (!video) return;

    try {
      setIsAnalyzing(true);
      setError(null);
      const base64 = await fileToBase64(video.file);
      const diagnosis = await analyzeVideo(base64, video.file.type);
      setResult(diagnosis);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Error al analizar el video. Por favor, inténtalo de nuevo.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setVideo(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Zap className="text-white h-5 w-5" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">HookScan AI</h1>
          </div>
          {video && (
            <button 
              onClick={reset}
              className="text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
            >
              Subir Nuevo
            </button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 mt-8">
        <div className="max-w-2xl mx-auto text-center mb-8">
          <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Audita el gancho de tus videos
          </h2>
          <p className="mt-4 text-lg text-slate-600">
            Sube tu video y obtén feedback instantáneo sobre la densidad del texto, la fuerza del hook y la calidad del contenido.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Lado Izquierdo: Subida y Vista Previa */}
          <div className="lg:col-span-5 space-y-6">
            {!video ? (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="aspect-[9/16] max-h-[600px] border-2 border-dashed border-slate-300 rounded-3xl flex flex-col items-center justify-center bg-white cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-all group"
              >
                <div className="bg-indigo-100 p-4 rounded-full group-hover:scale-110 transition-transform mb-4">
                  <Upload className="h-8 w-8 text-indigo-600" />
                </div>
                <p className="text-slate-900 font-semibold text-lg">Haz clic para subir video</p>
                <p className="text-slate-500 text-sm mt-1">MP4, MOV hasta 20MB</p>
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="video/*"
                  className="hidden"
                />
              </div>
            ) : (
              <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-200">
                <video 
                  src={video.previewUrl} 
                  controls 
                  className="w-full aspect-[9/16] object-cover rounded-2xl bg-black max-h-[600px]"
                />
                {!result && !isAnalyzing && (
                  <button
                    onClick={handleAnalyze}
                    className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-200"
                  >
                    <Sparkles className="h-5 w-5" />
                    Analizar Video
                  </button>
                )}
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-2xl flex items-center gap-3">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}
          </div>

          {/* Lado Derecho: Resultados del Análisis */}
          <div className="lg:col-span-7">
            {isAnalyzing && (
              <div className="bg-white p-12 rounded-3xl border border-slate-200 flex flex-col items-center justify-center text-center space-y-6 animate-pulse">
                <div className="relative">
                  <Loader2 className="h-16 w-16 text-indigo-600 animate-spin" />
                  <Sparkles className="h-6 w-6 text-yellow-400 absolute -top-2 -right-2 animate-bounce" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Escaneando video...</h3>
                  <p className="text-slate-500 mt-2">Gemini está analizando tu gancho y los textos en pantalla</p>
                </div>
                <div className="w-full max-w-xs bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-indigo-600 h-full animate-[loading_2s_ease-in-out_infinite]" style={{width: '60%'}}></div>
                </div>
              </div>
            )}

            {result && !isAnalyzing && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Resumen de Puntuaciones */}
                <div className="grid grid-cols-2 gap-4">
                  <ScoreCard 
                    label="Fuerza del Hook" 
                    score={result.hookScore} 
                    colorClass="text-emerald-500" 
                  />
                  <ScoreCard 
                    label="Claridad del Texto" 
                    score={result.textDensityScore} 
                    colorClass="text-amber-500" 
                  />
                </div>

                {/* Análisis Detallado */}
                <div className="space-y-4">
                  {/* Diagnóstico del Hook */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="bg-emerald-100 p-2 rounded-xl">
                        <VideoIcon className="text-emerald-600 h-5 w-5" />
                      </div>
                      <h3 className="font-bold text-lg text-slate-900">Diagnóstico del Hook</h3>
                      {result.hookPresence ? (
                        <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2 py-1 rounded-md ml-auto">DETECTADO</span>
                      ) : (
                        <span className="bg-rose-100 text-rose-700 text-xs font-bold px-2 py-1 rounded-md ml-auto">AUSENTE</span>
                      )}
                    </div>
                    <p className="text-slate-600 leading-relaxed">{result.hookDescription}</p>
                  </div>

                  {/* Análisis de Densidad de Texto */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="bg-amber-100 p-2 rounded-xl">
                        <FontIcon className="text-amber-600 h-5 w-5" />
                      </div>
                      <h3 className="font-bold text-lg text-slate-900">Densidad de Texto</h3>
                    </div>
                    <p className="text-slate-600 leading-relaxed">{result.textDensityFeedback}</p>
                  </div>

                  {/* Mejoras Acciónables */}
                  <div className="bg-indigo-900 p-8 rounded-3xl shadow-xl">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="bg-white/10 p-2 rounded-xl">
                        <Lightbulb className="text-white h-5 w-5" />
                      </div>
                      <h3 className="font-bold text-xl text-white">Mejoras Recomendadas</h3>
                    </div>
                    <ul className="space-y-4">
                      {result.improvements.map((improvement, i) => (
                        <li key={i} className="flex items-start gap-3 group">
                          <div className="bg-indigo-500/30 p-1 rounded-lg mt-0.5 group-hover:bg-indigo-500/50 transition-colors">
                            <CheckCircle2 className="h-4 w-4 text-indigo-200" />
                          </div>
                          <span className="text-indigo-50 leading-tight">{improvement}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Consejos de Engagement */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                    <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-indigo-500" />
                      Trucos de Engagement
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {result.engagementTips.map((tip, i) => (
                        <span key={i} className="bg-slate-100 text-slate-700 text-sm px-4 py-2 rounded-full font-medium">
                          {tip}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-900 p-6 rounded-3xl text-white">
                    <p className="text-sm uppercase tracking-widest text-slate-400 font-bold mb-2">Veredicto Final</p>
                    <p className="text-lg font-medium italic">"{result.overallRecommendation}"</p>
                  </div>
                </div>
              </div>
            )}

            {!video && !isAnalyzing && !result && (
              <div className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-slate-200 rounded-3xl bg-white/50">
                <div className="text-slate-300 mb-4">
                  <VideoIcon className="h-16 w-16 mx-auto" />
                </div>
                <h3 className="text-slate-900 font-bold text-xl">Esperando video...</h3>
                <p className="text-slate-500 max-w-xs mt-2">
                  Una vez subido, escanearemos los primeros segundos para detectar ganchos visuales y analizar la legibilidad.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
      
      {/* Decoración de fondo */}
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-100/30 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-50/30 rounded-full blur-3xl"></div>
      </div>
    </div>
  );
};

export default App;
