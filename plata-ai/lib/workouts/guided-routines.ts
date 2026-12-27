export type GuidedExercise = {
  name: string;
  sets: number;
  reps: string;
  restSeconds: number;
  instructions: string;
  alternative: string;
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
  youtubeVideo: {
    id: string;
    title: string;
    channel: string;
    note: string;
  };
};

export const GUIDED_ROUTINES: GuidedRoutine[] = [
  {
    slug: "inicio-en-casa-15",
    youtubeVideo: {
      id: "HkbL6Np5T84",
      title: "Rutina total body 15 minutos en casa · sin material",
      channel: "DENILBASE",
      note: "Cuerpo completo · 15 min",
    },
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
      { name: "Sentadilla a silla", sets: 2, reps: "8–10", restSeconds: 45, instructions: "Coloca la silla detrás. Lleva la cadera hacia atrás, toca suavemente el asiento y vuelve a subir. Mantén los pies apoyados y las rodillas alineadas con los pies.", alternative: "Reduce el recorrido y usa las manos como apoyo." },
      { name: "Flexión contra pared", sets: 2, reps: "8–10", restSeconds: 45, instructions: "Apoya las manos en la pared a la altura del pecho. Flexiona los codos acercando el pecho y empuja para volver. Mantén el cuerpo alineado.", alternative: "Acércate más a la pared para reducir la dificultad." },
      { name: "Puente de glúteos", sets: 2, reps: "10–12", restSeconds: 45, instructions: "Acostado boca arriba, rodillas flexionadas y pies apoyados. Eleva la cadera contrayendo glúteos, sin arquear la espalda, y baja con control.", alternative: "Eleva la cadera solo hasta donde mantengas comodidad." },
      { name: "Bird dog", sets: 2, reps: "6 por lado", restSeconds: 45, instructions: "En cuatro apoyos, extiende brazo y pierna contrarios sin girar la cadera. Haz una pausa breve y cambia de lado.", alternative: "Mueve solo un brazo o una pierna cada vez." },
      { name: "Elevación de talones", sets: 2, reps: "12", restSeconds: 30, instructions: "De pie detrás de una silla, eleva los talones lentamente y desciende sin dejarte caer. Usa la silla para equilibrarte.", alternative: "Haz el movimiento sentado." }
    ]
  },
  {
    slug: "cuerpo-completo-25",
    youtubeVideo: {
      id: "m1bZGQLQ6LE",
      title: "Full body de bajo impacto · 25 minutos",
      channel: "Lilicarolfit45",
      note: "Cuerpo completo · 25 min · sin saltos",
    },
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
      { name: "Sentadilla", sets: 3, reps: "10–12", restSeconds: 60, instructions: "Separa los pies aproximadamente al ancho de caderas. Lleva la cadera atrás y abajo manteniendo el pecho cómodo y las rodillas alineadas.", alternative: "Sentadilla parcial o a silla." },
      { name: "Flexión inclinada", sets: 3, reps: "8–10", restSeconds: 60, instructions: "Apoya las manos en una mesa firme o superficie estable. Flexiona los codos acercando el torso y empuja para volver, sin hundir la zona lumbar.", alternative: "Usa una pared para una versión más sencilla." },
      { name: "Puente de glúteos", sets: 3, reps: "12", restSeconds: 45, instructions: "Eleva la pelvis desde el suelo con pies apoyados. Aprieta glúteos arriba y baja lentamente.", alternative: "Reduce el recorrido." },
      { name: "Remo con mochila ligera", sets: 3, reps: "10 por lado", restSeconds: 60, instructions: "Sujeta una mochila ligera con una mano y apoya la otra en una superficie firme. Lleva el codo hacia la cadera sin girar el torso.", alternative: "Usa una botella pequeña o elimina la carga." },
      { name: "Dead bug", sets: 2, reps: "8 por lado", restSeconds: 45, instructions: "Boca arriba, brazos arriba y rodillas flexionadas. Extiende lentamente brazo y pierna contrarios manteniendo la espalda estable.", alternative: "Mueve solo las piernas o solo los brazos." }
    ]
  },
  {
    slug: "piernas-gluteos-20",
    youtubeVideo: {
      id: "IDJEC-vR2GI",
      title: "20 min de entrenamiento de piernas y glúteos · sin saltos",
      channel: "Roberta's Gym Español",
      note: "Tren inferior · 20 min",
    },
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
      { name: "Sentadilla a silla", sets: 3, reps: "10", restSeconds: 60, instructions: "Lleva la cadera atrás hasta tocar la silla y vuelve a subir. Mantén los talones apoyados.", alternative: "Sentadilla parcial con apoyo de manos." },
      { name: "Puente de glúteos", sets: 3, reps: "12", restSeconds: 45, instructions: "Eleva la pelvis apretando glúteos, mantén un segundo y baja con control.", alternative: "Haz menos repeticiones y rango corto." },
      { name: "Zancada estática asistida", sets: 2, reps: "8 por lado", restSeconds: 60, instructions: "Con una mano en una silla estable, separa los pies y flexiona ambas rodillas ligeramente. Sube con control y cambia de lado.", alternative: "Sustituye por sentadilla a silla si no resulta cómoda." },
      { name: "Elevación de talones", sets: 3, reps: "15", restSeconds: 30, instructions: "Sujétate de una silla y sube los talones lentamente. Baja sin rebote.", alternative: "Realiza el ejercicio sentado." }
    ]
  },
  {
    slug: "core-abdomen-15",
    youtubeVideo: {
      id: "0GuuiIMZTaM",
      title: "Rutina para abdomen en casa · 15 minutos",
      channel: "Chuy Almada",
      note: "Core y abdomen · 15 min",
    },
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
      { name: "Dead bug", sets: 2, reps: "8 por lado", restSeconds: 45, instructions: "Boca arriba, abdomen activo. Extiende brazo y pierna contrarios lentamente sin perder estabilidad.", alternative: "Desliza un talón por el suelo sin extender la pierna por completo." },
      { name: "Bird dog", sets: 2, reps: "8 por lado", restSeconds: 45, instructions: "En cuatro apoyos, extiende brazo y pierna contrarios. Evita arquear la espalda.", alternative: "Extiende solo una extremidad a la vez." },
      { name: "Plancha inclinada", sets: 2, reps: "15–20 segundos", restSeconds: 45, instructions: "Apoya antebrazos o manos en una superficie estable. Mantén cuerpo alineado y abdomen activo, respirando.", alternative: "Realiza la plancha contra la pared." },
      { name: "Marcha supina", sets: 2, reps: "10 alternadas", restSeconds: 45, instructions: "Boca arriba con rodillas flexionadas, levanta un pie unos centímetros y alterna sin mover excesivamente la pelvis.", alternative: "Desliza el talón por el suelo." }
    ]
  },
  {
    slug: "cardio-sin-saltos-20",
    youtubeVideo: {
      id: "WrXMqb1oxFg",
      title: "Cardio sin saltos · 20 minutos",
      channel: "DENILBASE",
      note: "Cardio bajo impacto · 20 min",
    },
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
      { name: "Marcha activa", sets: 3, reps: "45 segundos", restSeconds: 20, instructions: "Marcha en el sitio moviendo brazos de forma natural. Mantén un ritmo que puedas sostener.", alternative: "Marcha sentado." },
      { name: "Paso lateral", sets: 3, reps: "45 segundos", restSeconds: 20, instructions: "Da un paso hacia un lado y junta los pies. Alterna dirección sin saltar.", alternative: "Reduce la amplitud del paso y usa apoyo." },
      { name: "Rodillas alternas bajas", sets: 3, reps: "30 segundos", restSeconds: 20, instructions: "Eleva una rodilla a una altura cómoda y alterna. Mantén el tronco erguido.", alternative: "Eleva menos la rodilla o hazlo sentado." },
      { name: "Boxeo al aire suave", sets: 3, reps: "30 segundos", restSeconds: 30, instructions: "Desde una postura estable, alterna golpes suaves al frente sin bloquear los codos ni girar bruscamente.", alternative: "Haz movimientos más lentos y pequeños." }
    ]
  },
  {
    slug: "mancuernas-30",
    youtubeVideo: {
      id: "smgrDCoq2AU",
      title: "Rutina full body de 30 minutos con mancuernas",
      channel: "Sergio Orduz",
      note: "Fuerza con mancuernas · 30 min",
    },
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
      { name: "Sentadilla goblet", sets: 3, reps: "10", restSeconds: 75, instructions: "Sostén una mancuerna cerca del pecho. Desciende llevando la cadera atrás y mantén el peso centrado.", alternative: "Sentadilla sin peso o a silla." },
      { name: "Remo con mancuerna", sets: 3, reps: "10 por lado", restSeconds: 60, instructions: "Apoya una mano en un banco firme o silla estable. Lleva el codo hacia la cadera sin rotar el tronco.", alternative: "Usa una botella ligera." },
      { name: "Press de pecho en suelo", sets: 3, reps: "10", restSeconds: 60, instructions: "Acostado boca arriba, codos apoyados cerca del suelo. Empuja las mancuernas hacia arriba y baja con control.", alternative: "Hazlo sin carga o con botellas ligeras." },
      { name: "Peso muerto rumano", sets: 3, reps: "10", restSeconds: 75, instructions: "Con mancuernas frente a los muslos, lleva la cadera atrás con espalda neutra y rodillas ligeramente flexionadas. Sube contrayendo glúteos.", alternative: "Practica el patrón sin peso." },
      { name: "Press de hombros sentado", sets: 2, reps: "8–10", restSeconds: 60, instructions: "Sentado y estable, empuja las mancuernas hacia arriba sin arquear la espalda. Baja hasta una posición cómoda.", alternative: "Usa menos carga o haz elevaciones sin peso." }
    ]
  },
  {
    slug: "movilidad-estiramiento-12",
    youtubeVideo: {
      id: "D0lIsy7aN-U",
      title: "Rutina de movilidad articular · 10 minutos",
      channel: "FITNESS en Casa",
      note: "Movilidad suave · 10 min",
    },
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
      { name: "Rotación torácica en cuatro apoyos", sets: 2, reps: "6 por lado", restSeconds: 20, instructions: "En cuatro apoyos, coloca una mano detrás de la cabeza y rota el codo hacia arriba lentamente. Mantén la cadera estable.", alternative: "Haz un recorrido menor." },
      { name: "Estiramiento de flexor de cadera", sets: 2, reps: "20 segundos por lado", restSeconds: 15, instructions: "En posición de zancada corta, lleva suavemente la pelvis hacia delante sin arquear la espalda.", alternative: "Hazlo de pie con apoyo y menor rango." },
      { name: "Gato-vaca", sets: 2, reps: "8 lentas", restSeconds: 15, instructions: "En cuatro apoyos, alterna redondear y extender suavemente la espalda acompañando con la respiración.", alternative: "Realiza el movimiento sentado." },
      { name: "Estiramiento de pecho en pared", sets: 2, reps: "20 segundos por lado", restSeconds: 15, instructions: "Apoya el antebrazo en una pared y gira el torso ligeramente hasta sentir un estiramiento cómodo en el pecho.", alternative: "Reduce el giro del torso." },
      { name: "Movilidad de tobillo", sets: 2, reps: "8 por lado", restSeconds: 15, instructions: "Con el pie apoyado, lleva la rodilla suavemente hacia delante sin despegar el talón.", alternative: "Haz círculos lentos de tobillo sentado." }
    ]
  },
  {
    slug: "semana-activa-5-dias",
    youtubeVideo: {
      id: "8aHLb5GXli4",
      title: "5 días para rejuvenecer tu cuerpo · Día 1",
      channel: "CUERPO ACTIVO TV",
      note: "Video de referencia del primer día de una serie de 5 días",
    },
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
      { name: "Día 1 · Sentadilla a silla", sets: 2, reps: "10", restSeconds: 45, instructions: "Lleva la cadera atrás, toca la silla y vuelve arriba con control.", alternative: "Sentadilla parcial con apoyo." },
      { name: "Día 1 · Flexión contra pared", sets: 2, reps: "10", restSeconds: 45, instructions: "Flexiona y extiende los codos manteniendo el cuerpo alineado.", alternative: "Acércate más a la pared." },
      { name: "Día 2 · Marcha activa", sets: 3, reps: "45 segundos", restSeconds: 20, instructions: "Marcha en el sitio con ritmo cómodo y continuo.", alternative: "Marcha sentado." },
      { name: "Día 2 · Paso lateral", sets: 3, reps: "45 segundos", restSeconds: 20, instructions: "Alterna pasos laterales sin saltar.", alternative: "Reduce la amplitud." },
      { name: "Día 3 · Movilidad gato-vaca", sets: 2, reps: "8", restSeconds: 20, instructions: "Alterna flexión y extensión suave de columna coordinada con la respiración.", alternative: "Hazlo sentado." },
      { name: "Día 3 · Bird dog", sets: 2, reps: "6 por lado", restSeconds: 30, instructions: "Extiende extremidades contrarias sin rotar la pelvis.", alternative: "Una extremidad a la vez." },
      { name: "Día 4 · Puente de glúteos", sets: 2, reps: "12", restSeconds: 45, instructions: "Eleva pelvis contrayendo glúteos y baja con control.", alternative: "Reduce el recorrido." },
      { name: "Día 4 · Elevación de talones", sets: 2, reps: "15", restSeconds: 30, instructions: "Eleva talones con apoyo y desciende lentamente.", alternative: "Hazlo sentado." },
      { name: "Día 5 · Respiración y movilidad", sets: 2, reps: "2 minutos", restSeconds: 20, instructions: "Respira despacio y realiza movilidad ligera de hombros, cadera y tobillos.", alternative: "Permanece sentado si lo necesitas." }
    ]
  }
];
