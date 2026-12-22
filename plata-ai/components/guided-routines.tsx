'use client';

import { useState } from 'react';
import { Activity, CheckCircle2, ChevronDown, CircleAlert, Clock3, Dumbbell, ExternalLink, Info, LoaderCircle, PlayCircle, ShieldCheck, Video } from 'lucide-react';
import { GUIDED_ROUTINES, type GuidedRoutine } from '@/lib/workouts/guided-routines';

type VideoItem = {
  id: number;
  pageUrl: string;
  durationSeconds: number;
  posterUrl: string;
  videoUrl: string;
  authorName: string;
  authorUrl: string | null;
  license: string;
  source: string;
};
type VideoState = { loading: boolean; error: string; items: VideoItem[] };

export default function GuidedRoutines() {
  const [expandedSlug, setExpandedSlug] = useState<string | null>(GUIDED_ROUTINES[0]?.slug ?? null);
  const [importingSlug, setImportingSlug] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [videoStates, setVideoStates] = useState<Record<string, VideoState>>({});

  async function searchVideo(exerciseKey: string, query: string) {
    setVideoStates((current) => ({ ...current, [exerciseKey]: { loading: true, error: '', items: current[exerciseKey]?.items ?? [] } }));
    try {
      const response = await fetch('/api/media/pexels/videos?query=' + encodeURIComponent(query), { cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo buscar la demostración.');
      setVideoStates((current) => ({ ...current, [exerciseKey]: { loading: false, error: '', items: data.videos ?? [] } }));
    } catch (cause) {
      setVideoStates((current) => ({
        ...current,
        [exerciseKey]: { loading: false, error: cause instanceof Error ? cause.message : 'No se pudo buscar el video.', items: [] },
      }));
    }
  }

  async function importRoutine(routine: GuidedRoutine) {
    setImportingSlug(routine.slug);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/routines/templates/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: routine.slug }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo copiar la rutina.');
      setNotice('“' + routine.name + '” se añadió a Mis rutinas con ' + data.exercise_count + ' ejercicios.');
      window.dispatchEvent(new Event('plata-life:routines-updated'));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo copiar la rutina.');
    } finally {
      setImportingSlug('');
    }
  }

  return (
    <section className="life-card guided-routines" id="rutinas-guiadas">
      <div className="life-card-heading">
        <div className="life-icon fitness"><Activity size={20}/></div>
        <div>
          <h3>Rutinas guiadas en casa</h3>
          <p>Programas listos para seguir; no necesitas ir a un gimnasio</p>
        </div>
      </div>

      <div className="guided-intro">
        <div>
          <span className="guided-pill"><CheckCircle2 size={13}/> Biblioteca inicial incluida</span>
          <h4>Entrena a tu ritmo, desde casa.</h4>
          <p>Elige tu objetivo, consulta cada movimiento y guarda el programa en tu biblioteca personal. Las rutinas creadas manualmente siguen disponibles por separado.</p>
        </div>
        <div className="guided-summary">
          <span><Dumbbell size={15}/> 8 programas</span>
          <span><Clock3 size={15}/> 12–30 minutos</span>
          <span><ShieldCheck size={15}/> Sin equipo obligatorio*</span>
        </div>
      </div>

      {notice && <p className="guided-notice"><CheckCircle2 size={16}/>{notice}</p>}
      {error && <div className="life-alert error"><CircleAlert size={16}/>{error}</div>}

      <div className="guided-grid">
        {GUIDED_ROUTINES.map((routine) => {
          const isOpen = expandedSlug === routine.slug;
          return (
            <article className={'guided-card' + (isOpen ? ' is-open' : '')} key={routine.slug}>
              <button className="guided-card-toggle" type="button" onClick={() => setExpandedSlug(isOpen ? null : routine.slug)} aria-expanded={isOpen}>
                <div className="guided-card-top">
                  <span className="guided-category">{routine.category}</span>
                  <span className="guided-level">{routine.level}</span>
                </div>
                <h4>{routine.name}</h4>
                <p>{routine.description}</p>
                <div className="guided-meta">
                  <span><Clock3 size={14}/>{routine.minutes} min</span>
                  <span><Activity size={14}/>{routine.daysPerWeek} días/semana</span>
                </div>
                <span className="guided-expand">{isOpen ? 'Ocultar detalles' : 'Ver ejercicios'} <ChevronDown size={15}/></span>
              </button>

              {isOpen && (
                <div className="guided-detail">
                  <div className="guided-detail-line"><b>Objetivo:</b> {routine.goal}</div>
                  <div className="guided-detail-line"><b>Equipo:</b> {routine.equipment}</div>
                  <div className="guided-prep">
                    <div><b>Calentamiento</b><ul>{routine.warmup.map((item) => <li key={item}>{item}</li>)}</ul></div>
                    <div><b>Vuelta a la calma</b><ul>{routine.cooldown.map((item) => <li key={item}>{item}</li>)}</ul></div>
                  </div>

                  <div className="guided-exercise-list">
                    {routine.exercises.map((exercise, index) => {
                      const exerciseKey = routine.slug + ':' + index;
                      const state = videoStates[exerciseKey];
                      return (
                        <div className="guided-exercise" key={exerciseKey}>
                          <div className="guided-exercise-title">
                            <span>{index + 1}</span>
                            <div><b>{exercise.name}</b><small>{exercise.sets} series · {exercise.reps} · {exercise.restSeconds}s descanso</small></div>
                          </div>
                          <p>{exercise.instructions}</p>
                          <p className="guided-alternative"><b>Adaptación:</b> {exercise.alternative}</p>
                          <button
                            className="guided-video-button"
                            type="button"
                            disabled={state?.loading}
                            onClick={() => void searchVideo(exerciseKey, exercise.videoQuery)}
                          >
                            {state?.loading ? <LoaderCircle size={15} className="guided-spin"/> : <PlayCircle size={15}/>}
                            {state?.loading ? 'Buscando demostración…' : state?.items.length ? 'Volver a buscar video' : 'Buscar video demostrativo'}
                          </button>
                          {state?.error && <p className="guided-video-error">{state.error}</p>}
                          {state?.items.map((video) => (
                            <div className="guided-video-result" key={video.id}>
                              <video controls playsInline preload="none" poster={video.posterUrl}>
                                <source src={video.videoUrl} type="video/mp4"/>
                                Tu navegador no puede reproducir este video.
                              </video>
                              <div className="guided-video-credit">
                                <span>Video de {video.authorName} · Licencia Pexels</span>
                                <a href={video.pageUrl} target="_blank" rel="noreferrer">Fuente <ExternalLink size={12}/></a>
                                {video.authorUrl && <a href={video.authorUrl} target="_blank" rel="noreferrer">Autor <ExternalLink size={12}/></a>}
                              </div>
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </div>

                  <div className="guided-safety"><Info size={15}/><span>{routine.safety}</span></div>
                  <button className="life-submit fitness-submit guided-import" type="button" disabled={Boolean(importingSlug)} onClick={() => void importRoutine(routine)}>
                    {importingSlug === routine.slug ? 'Copiando a Mis rutinas…' : importingSlug ? 'Procesando…' : 'Añadir a Mis rutinas'}
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <div className="guided-media-policy">
        <ShieldCheck size={16}/>
        <p><b>Contenido con procedencia:</b> <a href="https://www.pexels.com" target="_blank" rel="noreferrer">Videos proporcionados por Pexels <ExternalLink size={12}/></a>. Los clips muestran su fuente y autor, y se reproducen desde el proveedor. No se ofrecen archivos de stock para descarga independiente. Cada clip está sujeto a su licencia y a las condiciones de uso de Pexels. <a href="https://www.pexels.com/license/" target="_blank" rel="noreferrer">Consultar licencia <ExternalLink size={12}/></a>.</p>
      </div>
      <p className="guided-footnote">*La rutina con mancuernas requiere accesorios; las demás son de peso corporal o movilidad. Los programas son orientativos y no sustituyen asesoramiento médico o profesional.</p>
    </section>
  );
}
