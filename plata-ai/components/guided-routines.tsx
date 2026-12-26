'use client';

import { useEffect, useState } from 'react';
import { Activity, CheckCircle2, ChevronDown, CircleAlert, Clock3, Dumbbell, ExternalLink, Info, ShieldCheck, Video } from 'lucide-react';
import type { GuidedRoutine } from '@/lib/workouts/guided-routines';

export default function GuidedRoutines({ plan = 'free' }: { plan?: 'free' | 'pro' | 'premium' }) {
  const [routines, setRoutines] = useState<GuidedRoutine[]>([]);
  const [effectivePlan, setEffectivePlan] = useState(plan);
  const [loadingRoutines, setLoadingRoutines] = useState(true);
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);
  const [importingSlug, setImportingSlug] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoadingRoutines(true);
    fetch('/api/workouts/guided-routines', { cache: 'no-store' })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'No se pudo cargar la biblioteca.');
        return data;
      })
      .then((data) => {
        if (!active) return;
        const available = Array.isArray(data.routines) ? data.routines as GuidedRoutine[] : [];
        setRoutines(available);
        setEffectivePlan(data.plan === 'premium' || data.plan === 'pro' ? data.plan : 'free');
        setExpandedSlug((current) => current && available.some((item) => item.slug === current)
          ? current : available[0]?.slug ?? null);
      })
      .catch((cause) => {
        if (active) setError(cause instanceof Error ? cause.message : 'No se pudo cargar la biblioteca.');
      })
      .finally(() => { if (active) setLoadingRoutines(false); });
    return () => { active = false; };
  }, [plan]);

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
        <div><h3>Rutinas guiadas en casa</h3><p>Programas listos para seguir; no necesitas ir a un gimnasio</p></div>
      </div>
      <div className="guided-intro">
        <div>
          <span className="guided-pill"><CheckCircle2 size={13}/> Biblioteca por suscripción</span>
          <h4>Entrena a tu ritmo, desde casa.</h4>
          <p>Elige tu objetivo, reproduce el video de apoyo y guarda el programa en tu biblioteca personal. Las rutinas creadas manualmente siguen disponibles por separado.</p>
        </div>
        <div className="guided-summary">
          <span><Dumbbell size={15}/> {loadingRoutines ? 'Cargando programas' : routines.length + ' programas'}</span>
          <span><Clock3 size={15}/> 12–30 minutos</span>
          <span><ShieldCheck size={15}/> Sin equipo obligatorio*</span>
        </div>
      </div>
      {effectivePlan === 'free' && !loadingRoutines && <div className="guided-plan-note"><b>Biblioteca Free</b><span>Con Pro y Premium accedes a los 8 programas completos.</span></div>}
      {loadingRoutines && <p className="life-muted">Cargando rutinas autorizadas para tu plan…</p>}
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
                <div className="guided-card-top"><span className="guided-category">{routine.category}</span><span className="guided-level">{routine.level}</span></div>
                <h4>{routine.name}</h4><p>{routine.description}</p>
                <div className="guided-meta"><span><Clock3 size={14}/>{routine.minutes} min</span><span><Activity size={14}/>{routine.daysPerWeek} días/semana</span></div>
                <span className="guided-expand">{isOpen ? 'Ocultar detalles' : 'Ver ejercicios y video'} <ChevronDown size={15}/></span>
              </button>
              {isOpen && (
                <div className="guided-detail">
                  <div className="guided-detail-line"><b>Objetivo:</b> {routine.goal}</div>
                  <div className="guided-detail-line"><b>Equipo:</b> {routine.equipment}</div>
                  <div className="guided-routine-video">
                    <div className="guided-routine-video-heading">
                      <div className="guided-routine-video-icon"><Video size={17}/></div>
                      <div><b>{routine.youtubeVideo.title}</b><span>{routine.youtubeVideo.channel} · {routine.youtubeVideo.note}</span></div>
                    </div>
                    <div className="guided-video-frame">
                      <iframe src={embedUrl} title={routine.youtubeVideo.title} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
                    </div>
                    <div className="guided-video-credit"><span>Video de apoyo externo</span><a href={watchUrl} target="_blank" rel="noopener noreferrer">Ver en YouTube <ExternalLink size={12}/></a></div>
                    <p className="guided-video-note">{routine.youtubeVideo.note}</p>
                  </div>
                  <div className="guided-prep">
                    <div><b>Preparación</b><ul>{routine.warmup.map((item) => <li key={item}>{item}</li>)}</ul></div>
                    <div><b>Vuelta a la calma</b><ul>{routine.cooldown.map((item) => <li key={item}>{item}</li>)}</ul></div>
                  </div>
                  <div className="guided-exercise-list">
                    {routine.exercises.map((exercise, index) => (
                      <article className="guided-exercise" key={exercise.name}>
                        <div className="guided-exercise-title"><span>{index + 1}</span><div><b>{exercise.name}</b><small>{exercise.sets} series · {exercise.reps} · descanso {exercise.restSeconds}s</small></div></div>
                        <p>{exercise.instructions}</p><p className="guided-alternative"><b>Alternativa:</b> {exercise.alternative}</p>
                      </article>
                    ))}
                  </div>
                  <div className="guided-safety"><Info size={15}/><span>{routine.safety}</span></div>
                  <button className="life-submit guided-import" type="button" disabled={importingSlug === routine.slug} onClick={() => void importRoutine(routine)}>
                    {importingSlug === routine.slug ? 'Copiando rutina…' : 'Añadir a Mis rutinas'}
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
      <div className="guided-media-policy"><ShieldCheck size={15}/><p>Los videos se muestran desde YouTube en un reproductor privado de privacidad mejorada. Los derechos del video pertenecen a sus respectivos creadores; Plata-Life no afirma ser propietaria del contenido audiovisual.</p></div>
      <p className="guided-footnote">* Algunas rutinas ofrecen adaptaciones sin equipo. Ajusta la intensidad a tu condición, detente ante dolor y consulta a un profesional si tienes dudas de seguridad.</p>
    </section>
  );
}
