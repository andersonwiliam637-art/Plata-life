export type GuidedExercise = {
  name: string;
  sets: number;
  reps: string;
  restSeconds: number;
  instructions: string;
  alternative: string;
  videoQuery: string;
};

export type GuidedRoutine = {
  slug: string;
  name: string;
  description: string;
  level: "Principiante" | "Intermedio";
  minutes: number;
  daysPerWeek: number;
  goal: string;
  category: string;
  equipment: string;
  warmup: string[];
  cooldown: string[];
  safety: string;
  exercises: GuidedExercise[];
};

export const GUIDED_ROUTINES: GuidedRoutine[] = [
  {
    slug: "inicio-en-casa-15",
    name: "Empieza en casa · 15 min",
    description: "Una primera sesión de cuerpo completo, controlada y sin equipo. Enfocada en aprender movimientos básicos y crear constancia.",
    level: "Principiante",
    minutes: 15,
    daysPerWeek: 2,
    goal: "Adaptación y hábitos",
    category: "Cuerpo completo",
    equipment: "Ninguno; opcional una silla estable",
    warmup: ["Marcha suave en el sitio · 2 min", "Círculos de hombros y movilidad de tobillos · 1 min"],
    cooldown: ["Respira lentamente · 1 min", "Estira suavemente piernas, pecho y espalda · 2 min"],
    safety: "Muévete sin prisa y dentro de un rango cómodo. Usa una silla estable para apoyo. Detente ante dolor, mareo o falta de aire inusual.",
    exercises: [
      { name: "Sentadilla a silla", sets: 2, reps: "8–10", restSeconds: 45, instructions: "Coloca la silla detrás. Lleva la cadera hacia atrás, toca suavemente el asiento y vuelve a subir. Mantén los pies apoyados y las rodillas alineadas con los pies.", alternative: "Reduce el recorrido y usa las manos como apoyo.", videoQuery: "chair squat exercise at home" },
      { name: "Flexión contra pared", sets: 2, reps: "8–10", restSeconds: 45, instructions: "Apoya las manos en la pared a la altura del pecho. Flexiona los codos acercando el pecho y empuja para volver. Mantén el cuerpo alineado.", alternative: "Acércate más a la pared para reducir la dificultad.", videoQuery: "wall push up exercise demonstration" },
      { name: "Puente de glúteos", sets: 2, reps: "10–12", restSeconds: 45, instructions: "Acostado boca arriba, rodillas flexionadas y pies apoyados. Eleva la cadera contrayendo glúteos, sin arquear la espalda, y baja con control.", alternative: "Eleva la cadera solo hasta donde mantengas comodidad.", videoQuery: "glute bridge exercise demonstration" },
      { name: "Bird dog", sets: 2, reps: "6 por lado", restSeconds: 45, instructions: "En cuatro apoyos, extiende brazo y pierna contrarios sin girar la cadera. Haz una pausa breve y cambia de lado.", alternative: "Mueve solo un brazo o una pierna cada vez.", videoQuery: "bird dog exercise demonstration" },
      { name: "Elevación de talones", sets: 2, reps: "12", restSeconds: 30, instructions: "De pie detrás de una silla, eleva los talones lentamente y desciende sin dejarte caer. Usa la silla para equilibrarte.", alternative: "Haz el movimiento sentado.", videoQuery: "standing calf raise exercise" }
    ]
  },
  {
    slug: "cuerpo-completo-25",
    name: "Cuerpo completo · 25 min",
    description: "Rutina doméstica de fuerza general con el peso corporal. Alterna tren inferior, empuje, core y estabilidad.",
    level: "Principiante",
    minutes: 25,
    daysPerWeek: 3,
    goal: "Fuerza general",
    category: "Cuerpo completo",
    equipment: "Ninguno; opcional una silla y una colchoneta",
    warmup: ["Marcha dinámica en el sitio · 2 min", "Movilidad de caderas, hombros y tobillos · 2 min"],
    cooldown: ["Camina lentamente · 1 min", "Estiramientos cómodos de piernas, pecho y espalda · 3 min"],
    safety: "Mantén técnica controlada y descansa cuando lo necesites. No entrenes a través del dolor.",
    exercises: [
      { name: "Sentadilla", sets: 3, reps: "10–12", restSeconds: 60, instructions: "Separa los pies aproximadamente al ancho de caderas. Lleva la cadera atrás y abajo manteniendo el pecho cómodo y las rodillas alineadas.", alternative: "Sentadilla parcial o a silla.", videoQuery: "bodyweight squat exercise demonstration" },
      { name: "Flexión inclinada", sets: 3, reps: "8–10", restSeconds: 60, instructions: "Apoya las manos en una mesa firme o superficie estable. Flexiona los codos acercando el torso y empuja para volver, sin hundir la zona lumbar.", alternative: "Usa una pared para una versión más sencilla.", videoQuery: "incline push up exercise demonstration" },
      { name: "Puente de glúteos", sets: 3, reps: "12", restSeconds: 45, instructions: "Eleva la pelvis desde el suelo con pies apoyados. Aprieta glúteos arriba y baja lentamente.", alternative: "Reduce el recorrido.", videoQuery: "glute bridge exercise demonstration" },
      { name: "Remo con mochila ligera", sets: 3, reps: "10 por lado", restSeconds: 60, instructions: "Sujeta una mochila ligera con una mano y apoya la otra en una superficie firme. Lleva el codo hacia la cadera sin girar el torso.", alternative: "Usa una botella pequeña o elimina la carga.", videoQuery: "backpack bent over row exercise" },
      { name: "Dead bug", sets: 2, reps: "8 por lado", restSeconds: 45, instructions: "Boca arriba, brazos arriba y rodillas flexionadas. Extiende lentamente brazo y pierna contrarios manteniendo la espalda estable.", alternative: "Mueve solo las piernas o solo los brazos.", videoQuery: "dead bug core exercise demonstration" }
    ]
  },
  {
    slug: "piernas-gluteos-20",
    name: "Piernas y glúteos · 20 min",
    description: "Trabajo básico de tren inferior desde casa, con alternativas de menor rango y apoyo.",
    level: "Principiante",
    minutes: 20,
    daysPerWeek: 2,
    goal: "Fuerza de tren inferior",
    category: "Piernas y glúteos",
    equipment: "Ninguno; opcional una silla",
    warmup: ["Marcha suave · 2 min", "Movilidad de tobillos y caderas · 2 min"],
    cooldown: ["Camina suave · 1 min", "Estira suavemente cuádriceps, glúteos y pantorrillas · 3 min"],
    safety: "Mantén apoyos estables y evita movimientos bruscos. Si las rodillas molestan, reduce el rango o elige la alternativa.",
    exercises: [
      { name: "Sentadilla a silla", sets: 3, reps: "10", restSeconds: 60, instructions: "Lleva la cadera atrás hasta tocar la silla y vuelve a subir. Mantén los talones apoyados.", alternative: "Sentadilla parcial con apoyo de manos.", videoQuery: "chair squat exercise demonstration" },
      { name: "Puente de glúteos", sets: 3, reps: "12", restSeconds: 45, instructions: "Eleva la pelvis apretando glúteos, mantén un segundo y baja con control.", alternative: "Haz menos repeticiones y rango corto.", videoQuery: "glute bridge exercise demonstration" },
      { name: "Zancada estática asistida", sets: 2, reps: "8 por lado", restSeconds: 60, instructions: "Con una mano en una silla estable, separa los pies y flexiona ambas rodillas ligeramente. Sube con control y cambia de lado.", alternative: "Sustituye por sentadilla a silla si no resulta cómoda.", videoQuery: "assisted split squat exercise" },
      { name: "Elevación de talones", sets: 3, reps: "15", restSeconds: 30, instructions: "Sujétate de una silla y sube los talones lentamente. Baja sin rebote.", alternative: "Realiza el ejercicio sentado.", videoQuery: "calf raise exercise demonstration" }
    ]
  },
  {
    slug: "core-abdomen-15",
    name: "Core y abdomen · 15 min",
    description: "Estabilidad del tronco con ejercicios controlados y sin movimientos abdominales explosivos.",
    level: "Principiante",
    minutes: 15,
    daysPerWeek: 2,
    goal: "Estabilidad del core",
    category: "Core",
    equipment: "Colchoneta o superficie cómoda",
    warmup: ["Respiración diafragmática · 1 min", "Movilidad suave de columna y caderas · 2 min"],
    cooldown: ["Respiración lenta · 1 min", "Movilidad suave de espalda y caderas · 2 min"],
    safety: "Mantén respiración continua y evita contener el aire. Si aparece dolor lumbar o abdominal, detente y no fuerces el movimiento.",
    exercises: [
      { name: "Dead bug", sets: 2, reps: "8 por lado", restSeconds: 45, instructions: "Boca arriba, abdomen activo. Extiende brazo y pierna contrarios lentamente sin perder estabilidad.", alternative: "Desliza un talón por el suelo sin extender la pierna por completo.", videoQuery: "dead bug core exercise demonstration" },
      { name: "Bird dog", sets: 2, reps: "8 por lado", restSeconds: 45, instructions: "En cuatro apoyos, extiende brazo y pierna contrarios. Evita arquear la espalda.", alternative: "Extiende solo una extremidad a la vez.", videoQuery: "bird dog exercise demonstration" },
      { name: "Plancha inclinada", sets: 2, reps: "15–20 segundos", restSeconds: 45, instructions: "Apoya antebrazos o manos en una superficie estable. Mantén cuerpo alineado y abdomen activo, respirando.", alternative: "Realiza la plancha contra la pared.", videoQuery: "incline plank exercise demonstration" },
      { name: "Marcha supina", sets: 2, reps: "10 alternadas", restSeconds: 45, instructions: "Boca arriba con rodillas flexionadas, levanta un pie unos centímetros y alterna sin mover excesivamente la pelvis.", alternative: "Desliza el talón por el suelo.", videoQuery: "supine marching core exercise" }
    ]
  },
  {
    slug: "cardio-sin-saltos-20",
    name: "Cardio sin saltos · 20 min",
    description: "Secuencia de bajo impacto que evita saltos y permite regular el ritmo en casa.",
    level: "Principiante",
    minutes: 20,
    daysPerWeek: 3,
    goal: "Resistencia de bajo impacto",
    category: "Cardio bajo impacto",
    equipment: "Ninguno; espacio libre",
    warmup: ["Marcha suave · 3 min", "Movilidad de hombros y tobillos · 1 min"],
    cooldown: ["Reduce gradualmente el ritmo · 2 min", "Respira y estira suavemente · 2 min"],
    safety: "Adapta la velocidad a tu condición actual. Debes poder hablar durante el esfuerzo moderado. Detente ante mareo, dolor o dificultad respiratoria inusual.",
    exercises: [
      { name: "Marcha activa", sets: 3, reps: "45 segundos", restSeconds: 20, instructions: "Marcha en el sitio moviendo brazos de forma natural. Mantén un ritmo que puedas sostener.", alternative: "Marcha sentado.", videoQuery: "low impact marching in place exercise" },
      { name: "Paso lateral", sets: 3, reps: "45 segundos", restSeconds: 20, instructions: "Da un paso hacia un lado y junta los pies. Alterna dirección sin saltar.", alternative: "Reduce la amplitud del paso y usa apoyo.", videoQuery: "step touch low impact cardio" },
      { name: "Rodillas alternas bajas", sets: 3, reps: "30 segundos", restSeconds: 20, instructions: "Eleva una rodilla a una altura cómoda y alterna. Mantén el tronco erguido.", alternative: "Eleva menos la rodilla o hazlo sentado.", videoQuery: "low impact alternating knee lift exercise" },
      { name: "Boxeo al aire suave", sets: 3, reps: "30 segundos", restSeconds: 30, instructions: "Desde una postura estable, alterna golpes suaves al frente sin bloquear los codos ni girar bruscamente.", alternative: "Haz movimientos más lentos y pequeños.", videoQuery: "standing shadow boxing beginner low impact" }
    ]
  },
  {
    slug: "mancuernas-30",
    name: "Fuerza con mancuernas · 30 min",
    description: "Entrenamiento doméstico de fuerza con mancuernas ligeras o moderadas y técnica controlada.",
    level: "Intermedio",
    minutes: 30,
    daysPerWeek: 3,
    goal: "Fuerza general con carga",
    category: "Con accesorios",
    equipment: "Par de mancuernas; alternativa con botellas de agua",
    warmup: ["Marcha y movilidad articular · 3 min", "Una serie suave de cada movimiento · 2 min"],
    cooldown: ["Camina suave · 2 min", "Movilidad de hombros, cadera y piernas · 3 min"],
    safety: "Elige una carga que permita completar cada repetición con control y sin compensaciones. No contengas la respiración. No uses objetos inestables.",
    exercises: [
      { name: "Sentadilla goblet", sets: 3, reps: "10", restSeconds: 75, instructions: "Sostén una mancuerna cerca del pecho. Desciende llevando la cadera atrás y mantén el peso centrado.", alternative: "Sentadilla sin peso o a silla.", videoQuery: "goblet squat dumbbell exercise" },
      { name: "Remo con mancuerna", sets: 3, reps: "10 por lado", restSeconds: 60, instructions: "Apoya una mano en un banco firme o silla estable. Lleva el codo hacia la cadera sin rotar el tronco.", alternative: "Usa una botella ligera.", videoQuery: "single arm dumbbell row exercise" },
      { name: "Press de pecho en suelo", sets: 3, reps: "10", restSeconds: 60, instructions: "Acostado boca arriba, codos apoyados cerca del suelo. Empuja las mancuernas hacia arriba y baja con control.", alternative: "Hazlo sin carga o con botellas ligeras.", videoQuery: "dumbbell floor chest press exercise" },
      { name: "Peso muerto rumano", sets: 3, reps: "10", restSeconds: 75, instructions: "Con mancuernas frente a los muslos, lleva la cadera atrás con espalda neutra y rodillas ligeramente flexionadas. Sube contrayendo glúteos.", alternative: "Practica el patrón sin peso.", videoQuery: "dumbbell romanian deadlift exercise" },
      { name: "Press de hombros sentado", sets: 2, reps: "8–10", restSeconds: 60, instructions: "Sentado y estable, empuja las mancuernas hacia arriba sin arquear la espalda. Baja hasta una posición cómoda.", alternative: "Usa menos carga o haz elevaciones sin peso.", videoQuery: "seated dumbbell shoulder press exercise" }
    ]
  },
  {
    slug: "movilidad-estiramiento-12",
    name: "Movilidad y estiramiento · 12 min",
    description: "Sesión suave para mover articulaciones y realizar estiramientos sin rebotes.",
    level: "Principiante",
    minutes: 12,
    daysPerWeek: 4,
    goal: "Movilidad y recuperación",
    category: "Movilidad",
    equipment: "Ninguno; opcional colchoneta",
    warmup: ["Respiración tranquila y marcha suave · 1 min"],
    cooldown: ["Respira profundamente y relaja hombros · 1 min"],
    safety: "Los estiramientos deben sentirse suaves, nunca dolorosos. No rebotes ni fuerces el rango articular.",
    exercises: [
      { name: "Rotación torácica en cuatro apoyos", sets: 2, reps: "6 por lado", restSeconds: 20, instructions: "En cuatro apoyos, coloca una mano detrás de la cabeza y rota el codo hacia arriba lentamente. Mantén la cadera estable.", alternative: "Haz un recorrido menor.", videoQuery: "quadruped thoracic rotation mobility" },
      { name: "Estiramiento de flexor de cadera", sets: 2, reps: "20 segundos por lado", restSeconds: 15, instructions: "En posición de zancada corta, lleva suavemente la pelvis hacia delante sin arquear la espalda.", alternative: "Hazlo de pie con apoyo y menor rango.", videoQuery: "half kneeling hip flexor stretch" },
      { name: "Gato-vaca", sets: 2, reps: "8 lentas", restSeconds: 15, instructions: "En cuatro apoyos, alterna redondear y extender suavemente la espalda acompañando con la respiración.", alternative: "Realiza el movimiento sentado.", videoQuery: "cat cow stretch demonstration" },
      { name: "Estiramiento de pecho en pared", sets: 2, reps: "20 segundos por lado", restSeconds: 15, instructions: "Apoya el antebrazo en una pared y gira el torso ligeramente hasta sentir un estiramiento cómodo en el pecho.", alternative: "Reduce el giro del torso.", videoQuery: "chest stretch against wall" },
      { name: "Movilidad de tobillo", sets: 2, reps: "8 por lado", restSeconds: 15, instructions: "Con el pie apoyado, lleva la rodilla suavemente hacia delante sin despegar el talón.", alternative: "Haz círculos lentos de tobillo sentado.", videoQuery: "ankle mobility knee to wall exercise" }
    ]
  },
  {
    slug: "semana-activa-5-dias",
    name: "Semana activa · 5 días",
    description: "Programa semanal para distribuir fuerza, cardio suave y movilidad. Alterna días de carga y recuperación.",
    level: "Principiante",
    minutes: 20,
    daysPerWeek: 5,
    goal: "Crear una semana equilibrada",
    category: "Plan semanal",
    equipment: "Ninguno; silla estable y colchoneta opcionales",
    warmup: ["Antes de cada sesión: marcha suave · 2 min", "Movilidad de articulaciones · 2 min"],
    cooldown: ["Después de cada sesión: caminar lento · 1 min", "Estiramientos suaves · 2 min"],
    safety: "Programa orientativo, no una prescripción médica. Descansa o reduce sesiones según tu recuperación. No es necesario entrenar todos los días.",
    exercises: [
      { name: "Día 1 · Sentadilla a silla", sets: 2, reps: "10", restSeconds: 45, instructions: "Lleva la cadera atrás, toca la silla y vuelve arriba con control.", alternative: "Sentadilla parcial con apoyo.", videoQuery: "chair squat exercise" },
      { name: "Día 1 · Flexión contra pared", sets: 2, reps: "10", restSeconds: 45, instructions: "Flexiona y extiende los codos manteniendo el cuerpo alineado.", alternative: "Acércate más a la pared.", videoQuery: "wall push up exercise" },
      { name: "Día 2 · Marcha activa", sets: 3, reps: "45 segundos", restSeconds: 20, instructions: "Marcha en el sitio con ritmo cómodo y continuo.", alternative: "Marcha sentado.", videoQuery: "march in place low impact cardio" },
      { name: "Día 2 · Paso lateral", sets: 3, reps: "45 segundos", restSeconds: 20, instructions: "Alterna pasos laterales sin saltar.", alternative: "Reduce la amplitud.", videoQuery: "step touch low impact cardio" },
      { name: "Día 3 · Movilidad gato-vaca", sets: 2, reps: "8", restSeconds: 20, instructions: "Alterna flexión y extensión suave de columna coordinada con la respiración.", alternative: "Hazlo sentado.", videoQuery: "cat cow stretch" },
      { name: "Día 3 · Bird dog", sets: 2, reps: "6 por lado", restSeconds: 30, instructions: "Extiende extremidades contrarias sin rotar la pelvis.", alternative: "Una extremidad a la vez.", videoQuery: "bird dog exercise" },
      { name: "Día 4 · Puente de glúteos", sets: 2, reps: "12", restSeconds: 45, instructions: "Eleva pelvis contrayendo glúteos y baja con control.", alternative: "Reduce el recorrido.", videoQuery: "glute bridge exercise" },
      { name: "Día 4 · Elevación de talones", sets: 2, reps: "15", restSeconds: 30, instructions: "Eleva talones con apoyo y desciende lentamente.", alternative: "Hazlo sentado.", videoQuery: "calf raise exercise" },
      { name: "Día 5 · Respiración y movilidad", sets: 2, reps: "2 minutos", restSeconds: 20, instructions: "Respira despacio y realiza movilidad ligera de hombros, cadera y tobillos.", alternative: "Permanece sentado si lo necesitas.", videoQuery: "gentle home mobility routine" }
    ]
  }
];
