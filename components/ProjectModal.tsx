import React, { useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { X, ArrowLeft, ArrowRight } from 'lucide-react';
import { Project, DISCIPLINE_LABELS } from '../types';
import { PROJECTS } from '../constants';

function MediaEmbed({ project, selectedVideo }: { project: Project; selectedVideo: number }) {
  if (project.type === 'video-collection' && project.videos?.[selectedVideo]) {
    const video = project.videos[selectedVideo];
    return <video key={video.src} src={video.src} poster={video.poster} controls playsInline preload="none" className="absolute inset-0 w-full h-full object-contain bg-neutral-950" aria-label={video.title} />;
  }
  if (project.type === 'video' && project.videoSrc) {
    return <video src={project.videoSrc} poster={project.poster} controls playsInline preload="none" className="absolute inset-0 w-full h-full object-contain bg-neutral-950" aria-label={project.title} />;
  }
  if (project.type === 'playlist' && project.videoId) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/videoseries?list=${project.videoId.trim()}&rel=0`}
        title={project.title}
        className="absolute inset-0 w-full h-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        loading="lazy"
      />
    );
  }
  if (project.type === 'video' && project.videoId) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${project.videoId.trim()}?rel=0`}
        title={project.title}
        className="absolute inset-0 w-full h-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        loading="lazy"
      />
    );
  }
  if (project.images?.[0]) {
    return (
      <img
        src={project.images[0]}
        alt={project.imageCaptions?.[0] ?? project.title}
        className="absolute inset-0 w-full h-full object-contain bg-neutral-100"
      />
    );
  }
  return (
    <div className="absolute inset-0 bg-neutral-800 flex items-center justify-center text-neutral-500 text-sm">
      No media
    </div>
  );
}

interface Props {
  project: Project;
  onClose: () => void;
  onNavigate: (p: Project) => void;
}

export default function ProjectModal({ project, onClose, onNavigate }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [selectedVideo, setSelectedVideo] = React.useState(0);
  useEffect(() => { setSelectedVideo(0); }, [project.id]);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    dialog?.querySelector<HTMLButtonElement>('button')?.focus();
    const trap = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || !dialog) return;
      const elements = Array.from(dialog.querySelectorAll<HTMLElement>('button, a[href], iframe, [tabindex="0"]'));
      const first = elements[0], last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', trap);
    return () => { document.removeEventListener('keydown', trap); previous?.focus(); };
  }, []);
  const disciplineProjects = PROJECTS.filter(p => p.discipline === project.discipline);
  const idx         = disciplineProjects.findIndex(p => p.id === project.id);
  const prevProject = idx > 0 ? disciplineProjects[idx - 1] : null;
  const nextProject = idx < disciplineProjects.length - 1 ? disciplineProjects[idx + 1] : null;

  const goTo = useCallback((p: Project) => onNavigate(p), [onNavigate]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft'  && prevProject) goTo(prevProject);
      if (e.key === 'ArrowRight' && nextProject) goTo(nextProject);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, prevProject, nextProject, goTo]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  return (
    /* Backdrop */
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-8"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Card — spring scale on all sizes */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 16 }}
        transition={{ type: 'spring', stiffness: 420, damping: 38, mass: 0.75 }}
        className="relative bg-white w-full sm:rounded-xl overflow-hidden shadow-2xl
                   max-h-[92dvh] sm:max-h-[90vh] flex flex-col
                   sm:max-w-2xl md:max-w-4xl lg:max-w-5xl sm:mx-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Drag handle (mobile) */}
        <div className="sm:hidden flex justify-center pt-3 pb-1 flex-shrink-0">
          <div className="w-10 h-1 rounded-full bg-neutral-300" />
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 overscroll-contain">

          {/* Video / Image */}
          <div className={`relative w-full bg-neutral-950 flex-shrink-0 ${project.type === 'video-collection' || project.videoSrc ? 'h-[65dvh] max-h-[680px]' : ''}`} style={project.type === 'video-collection' || project.videoSrc ? undefined : { paddingBottom: '56.25%' }}>
            <MediaEmbed project={project} selectedVideo={selectedVideo} />
            {/* Close — always visible */}
            <button
              onClick={onClose}
              className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-black/50
                         hover:bg-black/80 flex items-center justify-center text-white
                         transition-colors"
              aria-label="Close"
            >
              <X size={14} />
            </button>
          </div>

          {project.type === 'video-collection' && project.videos && (
            <div className="px-5 py-4 bg-neutral-950 text-white" role="group" aria-label="Choose an Ayurexim reel">
              <p className="mb-3 text-xs uppercase tracking-widest text-neutral-400">Select a reel · {selectedVideo + 1} of {project.videos.length}</p>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {project.videos.map((video, index) => (
                  <button key={video.src} type="button" onClick={() => setSelectedVideo(index)} aria-pressed={selectedVideo === index}
                    className={`shrink-0 px-3 py-2 min-h-11 text-xs border ${selectedVideo === index ? 'border-white bg-white text-neutral-950' : 'border-neutral-600 text-neutral-200 hover:border-white'}`}>
                    {video.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          {project.type === 'image' && project.imageCaptions?.[0] && (
            <p className="px-5 py-3 text-xs text-neutral-500 bg-neutral-50">{project.imageCaptions[0]}</p>
          )}
          {/* Meta + content */}
          <div className="flex flex-col md:flex-row">

            {/* Sidebar */}
            <div className="md:w-52 lg:w-60 flex-shrink-0 bg-neutral-50 border-b md:border-b-0 md:border-r border-neutral-100
                            px-5 py-5 flex flex-row flex-wrap md:flex-col gap-5 md:gap-6">
              <div>
                <p className="text-[9px] uppercase tracking-[0.2em] text-neutral-400 mb-0.5">Discipline</p>
                <p className="text-sm font-medium text-neutral-900">{DISCIPLINE_LABELS[project.discipline]}</p>
              </div>
              {project.client && (
                <div>
                  <p className="text-[9px] uppercase tracking-[0.2em] text-neutral-400 mb-0.5">Client</p>
                  <p className="text-sm font-medium text-neutral-900">{project.client}</p>
                </div>
              )}
              <div>
                <p className="text-[9px] uppercase tracking-[0.2em] text-neutral-400 mb-0.5">Year</p>
                <p className="text-sm font-medium text-neutral-900">{project.year}</p>
              </div>
              {project.tools.length > 0 && (
                <div>
                  <p className="text-[9px] uppercase tracking-[0.2em] text-neutral-400 mb-1.5">Tools</p>
                  <div className="flex flex-wrap gap-1">
                    {project.tools.map(t => (
                      <span key={t} className="text-[10px] px-2 py-0.5 bg-neutral-200 text-neutral-700 rounded-full">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Main */}
            <div className="flex-1 px-5 py-5 sm:px-6 sm:py-6">
              <h2 id="project-title" className="font-serif text-xl sm:text-2xl md:text-3xl text-neutral-900 mb-3">
                {project.title}
              </h2>
              <p className="text-neutral-600 text-sm sm:text-base leading-relaxed mb-6">
                {project.brief}
              </p>

              {project.process && project.process.length > 0 && (
                <div className="space-y-4">
                  <p className="text-[9px] uppercase tracking-[0.2em] text-neutral-400 border-b border-neutral-100 pb-2">
                    Process
                  </p>
                  {project.process.map((step, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="flex-shrink-0 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-neutral-900 text-white
                                      text-[9px] sm:text-[10px] flex items-center justify-center font-mono mt-0.5">
                        {String(i + 1).padStart(2, '0')}
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.1em] text-neutral-500 mb-0.5">{step.step}</p>
                        <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed">{step.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {project.type === 'image' && project.images && project.images.length > 1 && (
            <div className="px-5 pb-6 space-y-5" aria-label="Project gallery">
              {project.images.slice(1).map((src, index) => (
                <figure key={src}>
                  <img src={src} alt={project.imageCaptions?.[index + 1] ?? `${project.title} — detail ${index + 2}`} loading="lazy" className="w-full h-auto rounded-sm bg-neutral-100" />
                  {project.imageCaptions?.[index + 1] && <figcaption className="mt-2 text-xs text-neutral-500">{project.imageCaptions[index + 1]}</figcaption>}
                </figure>
              ))}
            </div>
          )}

          {/* Prev / Next */}
          <div className="border-t border-neutral-100 grid grid-cols-2">
            {prevProject ? (
              <button
                onClick={() => goTo(prevProject)}
                className="flex items-center gap-2 sm:gap-3 p-4 sm:p-5 hover:bg-neutral-50
                           transition-colors text-left group"
              >
                <ArrowLeft size={14} className="text-neutral-400 group-hover:text-neutral-900 transition-colors flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-[9px] uppercase tracking-[0.12em] text-neutral-400">Prev</p>
                  <p className="text-xs sm:text-sm font-medium text-neutral-900 truncate">{prevProject.title}</p>
                </div>
              </button>
            ) : <div />}

            {nextProject ? (
              <button
                onClick={() => goTo(nextProject)}
                className="flex items-center gap-2 sm:gap-3 p-4 sm:p-5 hover:bg-neutral-50
                           transition-colors justify-end text-right group
                           border-l border-neutral-100"
              >
                <div className="min-w-0">
                  <p className="text-[9px] uppercase tracking-[0.12em] text-neutral-400">Next</p>
                  <p className="text-xs sm:text-sm font-medium text-neutral-900 truncate">{nextProject.title}</p>
                </div>
                <ArrowRight size={14} className="text-neutral-400 group-hover:text-neutral-900 transition-colors flex-shrink-0" />
              </button>
            ) : <div />}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
