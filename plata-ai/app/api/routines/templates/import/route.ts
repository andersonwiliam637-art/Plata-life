import { NextRequest, NextResponse } from 'next/server';
import { getAppUserContext } from '@/lib/db/user';
import { authenticatedUser, unauthorized } from '@/lib/db/auth';
import { GUIDED_ROUTINES } from '@/lib/workouts/guided-routines';
import { getBillingSummary } from '@/lib/billing/entitlements';

export async function POST(request: NextRequest) {
  const user = await authenticatedUser();
  if (!user) return unauthorized();

  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: 'JSON inválido.' }, { status: 400 });
  }
  const slug = body && typeof body === 'object'
    ? String((body as Record<string, unknown>).slug ?? '')
    : '';
  const template = GUIDED_ROUTINES.find((item) => item.slug === slug);
  if (!template) return NextResponse.json({ error: 'La rutina guiada no existe.' }, { status: 404 });

  try {
    const { sql, appUserId } = await getAppUserContext(user);
    const billing = await getBillingSummary(sql, appUserId);
    const routineIndex = GUIDED_ROUTINES.findIndex((item) => item.slug === slug);
    if (billing.plan === 'free' && routineIndex >= 2) {
      return NextResponse.json({ error: 'Esta rutina pertenece a la biblioteca Pro. Actualiza tu plan para desbloquear los 8 programas.' }, { status: 403 });
    }
    const exercisePayload = template.exercises.map((exercise) => ({
      name: exercise.name,
      sets: exercise.sets,
      reps: exercise.reps,
      restSeconds: exercise.restSeconds,
      notes: exercise.instructions + ' Alternativa: ' + exercise.alternative,
    }));

    const rows = await sql`
      WITH created AS (
        INSERT INTO workout_routines (user_id, name, description, days_per_week)
        VALUES (
          ${appUserId},
          ${template.name},
          ${template.description + ' Preparación: ' + template.warmup.join('; ') + '. Vuelta a la calma: ' + template.cooldown.join('; ') + '. Seguridad: ' + template.safety},
          ${template.daysPerWeek}
        )
        RETURNING id, name, description, days_per_week, created_at
      ),
      inserted_exercises AS (
        INSERT INTO routine_exercises
          (routine_id, exercise_name, sort_order, target_sets, target_reps, rest_seconds, notes)
        SELECT
          created.id,
          item->>'name',
          (entry.ordinality - 1)::integer,
          (item->>'sets')::smallint,
          item->>'reps',
          (item->>'restSeconds')::integer,
          item->>'notes'
        FROM created
        CROSS JOIN LATERAL jsonb_array_elements(${JSON.stringify(exercisePayload)}::jsonb)
          WITH ORDINALITY AS entry(item, ordinality)
        RETURNING id
      )
      SELECT created.id, created.name, created.description, created.days_per_week,
        created.created_at, (SELECT count(*)::int FROM inserted_exercises) AS exercise_count
      FROM created
    `;
    if (!rows[0]) throw new Error('La rutina no se pudo crear.');
    return NextResponse.json({ routine: rows[0], exercise_count: Number(rows[0].exercise_count) }, { status: 201 });
  } catch (error) {
    console.error('guided routine import failed', error);
    return NextResponse.json({ error: 'No se pudo copiar la rutina a tu biblioteca.' }, { status: 503 });
  }
}
