'use client';

import { useState } from 'react';
import { Activity, CheckCircle2, ChevronDown, CircleAlert, Clock3, Dumbbell, ExternalLink, Info, ShieldCheck, Video } from 'lucide-react';
import { GUIDED_ROUTINES, type GuidedRoutine } from '@/lib/workouts/guided-routines';
import type { PlanCode } from '@/lib/billing/plans';

export default function GuidedRoutines({ plan = 'free' }: { plan?: PlanCode }) {
  const routines = plan === 'free' ? GUIDED_ROUTINES.slice(0, 2) : GUIDED_ROUTINES;
  const [expandedSlug, setExpandedSlug] = useState<string | null>(routines[0]?.slug ?? null);
  const [importingSlug, setImportingSlug] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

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
          <p>Elige tu objetivo, reproduce el video de apoyo y guarda el programa en tu biblioteca personal. Las rutinas creadas manualmente siguen disponibles por separado.</p>
        </div>
        <div className="guided-summary">
          <span><Dumbbell size={15}/> {routines.length} programas</span>
          <span><Clock3 size={15}/> 12–30 minutos</span>
          <span><ShieldCheck size={15}/> Sin equipo obligatorio*</span>
        </div>
      </div>

      {plan === 'free' && <div className="guided-plan-note"><b>Biblioteca Free</b><span>Con Pro y Premium accedes a los 8 programas completos.</span></div>}
      {notice && <p className="guided-notice"><CheckCircle2 size={16}/>{notice}</p>}
      {error && <div className="life-alert error"><CircleAlert size={16}/>{error}</div>}

      <div className="guided-grid">
        {routines.map((routine) => {
          const isOpen = expandedSlug === routine.slug;
          const watchUrl = 'https://www.youtube.com/watch?v=' + routine.youtubeVideo.id;
          const embedUrl = 'https://www.youtube-nocookie.com/embed/' + routine.youtubeVideo.id + '?rel=0';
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
                <span className="guided-expand">{isOpen ? 'Ocultar detalles' : 'Ver ejercicios y video'} <ChevronDown size={15}/></span>
              </button>

              {isOpen && (
                <div className="guided-detail">
                  <div className="guided-detail-line"><b>Objetivo:</b> {routine.goal}</div>
                  <div className="guided-detail-line"><b>Equipo:</b> {routine.equipment}</div>

                  <div className="guided-routine-video">
                    <div className="guided-routine-video-heading">
                      <div className="guided-routine-video-icon"><Video size={17}/></div>
                      <div>
                        <b>{routine.youtubeVideo.title}</b>
                        <span>{routine.youtubeVideo.channel} · {routine.youtubeVideo.note}</span>
                      </div>
                    </div>
                    <div className="guided-video-frame">
                      <iframe
                        src={embedUrl}
                        title={routine.youtubeVideo.title}
                        loading="lazy"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                      />
                    </div>
                    <div className="guided-video-credit">
                      <span>Reproducción desde el reproductor oficial de YouTube.</span>
                      <a href={watchUrl} target="_blank" rel="noopener noreferrer">Abrir en YouTube <ExternalLink size={12}/></a>
                    </div>
                    <p className="guided-video-note">El video pertenece a su canal original. La disponibilidad, los anuncios y la opción de inserción dependen de YouTube y del titular del contenido.</p>
                  </div>

                  <div className="guided-prep">
                    <div><b>Calentamiento</b><ul>{routine.warmup.map((item) => <li key={item}>{item}</li>)}</ul></div>
                    <div><b>Vuelta a la calma</b><ul>{routine.cooldown.map((item) => <li key={item}>{item}</li>)}</ul></div>
                  </div>

                  <div className="guided-exercise-list">
                    {routine.exercises.map((exercise, index) => {
                      const exerciseKey = routine.slug + ':' + index;
                      return (
                        <div className="guided-exercise" key={exerciseKey}>
                          <div className="guided-exercise-title">
                            <span>{index + 1}</span>
                            <div><b>{exercise.name}</b><small>{exercise.sets} series · {exercise.reps} · {exercise.restSeconds}s descanso</small></div>
                          </div>
                          <p>{exercise.instructions}</p>
                          <p className="guided-alternative"><b>Adaptación:</b> {exercise.alternative}</p>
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
        <p><b>Videos enlazados desde YouTube:</b> Plata-Life utiliza el reproductor oficial de YouTube y no descarga ni almacena copias de videos de terceros. La reproducción puede mostrar anuncios y está sujeta a las condiciones del creador y de YouTube. Si el propietario desactiva la inserción o retira el video, el enlace alternativo permite abrirlo directamente en YouTube.</p>
      </div>
      <p className="guided-footnote">*La rutina con mancuernas requiere accesorios; las demás son de peso corporal o movilidad. Los programas son orientativos y no sustituyen asesoramiento médico o profesional.</p>
    </section>
  );
}
