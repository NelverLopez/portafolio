import React from 'react';
import { CVData } from '../types';
import { MapPin, Phone, Mail, Github, Award, Briefcase, Cpu, IdCardLanyard,Languages } from 'lucide-react';
interface NotebookPageProps {
  data: CVData;
}

const NotebookPage: React.FC<NotebookPageProps> = ({ data }) => {
  return (
    <div className="notebook-page bg-[#fdfbf7] w-full max-w-4xl mx-auto shadow-2xl relative min-h-[800px] md:min-h-[1100px] overflow-hidden rounded-lg border border-stone-200">
      
      {/* Red vertical margin line - Responsive position */}
      <div className="absolute top-0 bottom-0 left-6 md:left-10 w-px bg-red-300 z-0 opacity-70"></div>

      {/* Content Area - Responsive padding */}
      <div className="notebook-lines pt-8 pb-8 pl-10 pr-4 md:pt-12 md:pb-12 md:pl-20 md:pr-12 h-full text-slate-800">
        
        {/* Header */}
        <header className="mb-6 md:mb-8 border-b-2 border-slate-300 pb-4">
          <h1 className="text-3xl md:text-4xl font-bold text-blue-600 handwritten mb-2 break-words">{data.name}</h1>
          <h2 className="text-lg md:text-xl font-semibold text-slate-600 uppercase tracking-widest">{data.title}</h2>
   
          <div className="flex flex-wrap gap-y-2 gap-x-4 mt-4 text-xs md:text-sm font-medium text-slate-600">
                   {data.contact.cedula && (<div className="flex items-center gap-1">
              <IdCardLanyard size={14} className="text-blue-500 shrink-0" />
              <span className="break-all">{data.contact.cedula}</span>
            </div>)}
          
            {data.contact.phone && (<div className="flex items-center gap-1">
              <Phone size={14} className="text-blue-500 shrink-0" />
              <span>{data.contact.phone}</span>
            </div>)}
         {data.contact.location && (<div className="flex items-center gap-1">
              <MapPin size={14} className="text-blue-500 shrink-0" />
              <span>{data.contact.location}</span>
            </div>)}
            <div className="flex items-center gap-1">
              <Mail size={14} className="text-blue-500 shrink-0" />
              <span className="break-all">{data.contact.email}</span>
            </div>
            
            {/* {data.contact.github && (
              // <div className="flex items-center gap-1">
              //   <Github size={14} className="text-blue-500 shrink-0" />
              //   <span className="break-all">{data.contact.github}</span>
              // </div>
            )} */}
          </div>
        </header>

        {/* Profile */}
        <section className="mb-6 md:mb-8">
          <h3 className="text-xl md:text-2xl font-bold handwritten text-blue-600 mb-2 flex items-center gap-2">
            <span className="text-xl md:text-2xl">📝</span> Perfil Profesional
          </h3>
          <p className="text-base md:text-lg leading-7 md:leading-8 text-slate-700 font-medium text-justify md:text-left">
            {data.profileSummary}
          </p>
        </section>

        {/* Languages moved to skills as a 'Lenguajes' category */}
     
        {/* Education */}
        <section className="mb-6 md:mb-8">
          <h3 className="text-xl md:text-2xl font-bold handwritten text-blue-600 mb-3 md:mb-4 flex items-center gap-2">
            <Award size={20} className="md:w-6 md:h-6" /> Educación
          </h3>
          <div className="space-y-4">
            {data.education.map((edu, idx) => (
              <div key={idx} className="relative pl-4 border-l-2 border-blue-200">
                <div className="absolute -left-[5px] top-2 w-2 h-2 rounded-full bg-blue-400"></div>
                <h4 className="font-bold text-base md:text-lg">{edu.degree}</h4>
                <p className="text-slate-600 text-sm md:text-base">{edu.institution}</p>
                <span className="text-xs md:text-sm text-slate-500 italic">{edu.date}</span>
              </div>
            ))}
          </div>
        </section>
  
        {/* Experience */}
        <section className="mb-6 md:mb-8 break-inside-avoid">
          <h3 className="text-xl md:text-2xl font-bold handwritten text-blue-600 mb-3 md:mb-4 flex items-center gap-2">
            <Briefcase size={20} className="md:w-6 md:h-6" /> Experiencia Laboral
          </h3>
          <div className="space-y-6">
            {data.experience.map((exp, idx) => (
              <div key={idx} className="bg-white/60 p-3 md:p-4 rounded-lg shadow-sm border border-slate-100">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-2 md:mb-0">
                  <div>
                    <h4 className="font-bold text-base md:text-lg text-slate-800 leading-tight">{exp.title}</h4>
                    <p className="text-blue-600 font-semibold text-sm md:text-base">{exp.company}</p>
                  </div>
                  <span className="mt-1 md:mt-0 text-xs md:text-sm font-bold bg-blue-100 text-blue-800 px-2 py-1 rounded inline-block">
                    {exp.period}
                  </span>
                </div>
                <ul className="mt-2 md:mt-3 space-y-1 list-disc list-inside text-slate-700 text-sm md:text-base">
                  {exp.description.map((desc, dIdx) => (
                    <li key={dIdx} className="leading-snug text-justify md:text-left">{desc}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Skills */}
        <section className="break-inside-avoid">
          <h3 className="text-xl md:text-2xl font-bold handwritten text-blue-600 mb-3 md:mb-4 flex items-center gap-2">
            <Cpu size={20} className="md:w-6 md:h-6" /> Habilidades Técnicas
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
            {data.skills.map((skillGroup, idx) => (
              <div key={idx} className="bg-white/60 p-3 rounded-lg border border-slate-100">
                <h5 className="font-bold text-blue-600 border-b border-blue-100 pb-1 mb-2 text-sm md:text-base flex items-center gap-2">
                  {skillGroup.category === 'Idiomas' ? (
                    <><Languages size={16} className="md:w-5 md:h-5 text-blue-600" /> {skillGroup.category}</>
                  ) : (
                    skillGroup.category
                  )}
                </h5>
                <div className="flex flex-wrap gap-2">
                  {skillGroup.list.map((skill, sIdx) => (
                    <span key={sIdx} className="bg-slate-200 text-slate-700 px-2 py-0.5 rounded text-xs md:text-sm font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
                
              </div>
            ))}
          </div>
        </section>
     
    


      </div>
    </div>
  );
};

export default NotebookPage;