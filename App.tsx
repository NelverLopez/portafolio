import React, { useState } from 'react';
import { INITIAL_CV_DATA } from './constants';
import { CVData } from './types';
import NotebookPage from './components/NotebookPage';
import ChatWidget from './components/ChatWidget';
import { Printer, Code2, Briefcase } from 'lucide-react';
import { useDynamicFavicon } from './src/hooks/useDynamicFavicon';

const App: React.FC = () => {
  useDynamicFavicon();
  const [cvData] = useState<CVData>(INITIAL_CV_DATA);

  const handlePrint = async () => {
    // Intenta descargar el PDF estático que debería estar en dist/assets/pdfcv.pdf
    // Include the exact path where the built PDF currently lives in your workspace.
    // We include both encoded and non-encoded variants to maximize compatibility.
    const candidates = [
      '/assets/pdfcv/NelverLopezCV.pdf',
      '/assets/pdfcv/NelverLopezCV',
      '/assets/pdfcv/Nelver Lopez - CV.pdf',
      '/assets/pdfcv/Nelver%20Lopez%20-%20CV.pdf',
      '/assets/pdfcv.pdf',
      '/assets/pdfcv',
      '/pdfcv.pdf',
      '/assets/pdfcv/'
    ];

    for (const candidate of candidates) {
      try {
        const res = await fetch(candidate, { method: 'GET' });
        if (res.ok) {
          // Intentar forzar descarga con un anchor apuntando al recurso
          const a = document.createElement('a');
          a.href = candidate;
          // Keep the original filename if present, otherwise use a friendly default
          a.download = candidate.split('/').pop() || 'CV-Nelver-Lopez.pdf';
          document.body.appendChild(a);
          a.click();
          a.remove();
          return;
        }
      } catch (e) {
        // Ignorar y probar siguiente candidate
      }
    }

    // Fallback: intenta obtener /assets/pdfcv.pdf y descargar blob (útil si el server no permite GET directo con download)
    try {
      const res = await fetch('/assets/pdfcv.pdf');
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'CV-Nelver-Lopez.pdf';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        return;
      }
    } catch (e) {
      // no-op
    }

    alert('No se encontró el PDF en las rutas esperadas. Para desarrollo coloca el archivo en `public/assets/pdfcv/NelverLopezCV.pdf` y reinicia el servidor; para producción asegúrate de que exista en `dist/assets/pdfcv/NelverLopezCV.pdf` tras `npm run build`.');
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen">

      {/* Sidebar / Controls (Hidden on Print) */}
      <aside className="no-print w-full lg:w-72 bg-stone-900 text-stone-300 p-6 flex flex-col gap-6 shadow-2xl z-20">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
            <span className="bg-blue-500 rounded p-1 text-white">CV</span> Interactivo
          </h1>
          <p className="text-sm opacity-80 leading-relaxed">
            CV Interactivo Optimizado para impresión y visualización digital.
          </p>
        </div>

        <div className="flex flex-col gap-4 mt-4">
          {/* <div className="bg-stone-800 p-4 rounded-lg border border-stone-700">
            <h3 className="text-white font-semibold flex items-center gap-2 mb-2">
              <Briefcase size={16} className="text-yellow-500" />
              Perfil Profesional
            </h3>
            <p className="text-xs text-stone-400">
              Perfil optimizado manualmente para roles de alta demanda técnica y liderazgo.
            </p>
          </div> */}

          <div className="bg-stone-800 p-4 rounded-lg border border-stone-700">
            <h3 className="text-white font-semibold flex items-center gap-2 mb-2">
              <Code2 size={16} className="text-blue-500" />
              Stack Tecnológico
            </h3>
            <div className="flex flex-wrap gap-1">
              {['Django', 'React', 'N8N', 'Docker', 'CSS,HTML,JS', 'Tailwind', 'Python'].map(tag => (
                <span key={tag} className="text-[10px] bg-stone-900 px-2 py-1 rounded text-stone-400">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-auto flex flex-col gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition-colors shadow-lg"
          >
            <Printer size={18} />
            Descargar PDF
          </button>
        </div>

        <div className="pt-4 border-t border-stone-800 text-center">
          <p className="text-xs text-stone-500">© 2026 Nelver López</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-2 md:p-4 lg:p-12 bg-stone-200 perspective-1000 flex justify-center items-start">
        <div className="w-full scale-100 transition-transform duration-300">
          <NotebookPage data={cvData} />
        </div>
      </main>

      {/* Chat Widget connected to N8N */}
      <ChatWidget />

    </div>
  );
};

export default App;