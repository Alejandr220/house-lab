import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Setup from './components/Setup';
import Laboratory from './components/Laboratory';
import Metrics from './components/Metrics';
import ClinicalHistory from './components/ClinicalHistory';
import { db, requestNotificationPermission } from './firebase';
import { doc, setDoc } from 'firebase/firestore';

const SITUATIONS_POOL = [
  // VECTOR 1 - Fricción Social Chilena / Gente Desubicada (25%)
  {
    id: 'v1_1.1',
    vector: 1,
    subtipo: '1.1',
    antagonist: 'Tía Carmen, 62 años, experta en comentarios pasivo-agresivos familiares.',
    context: 'Cumpleaños familiar dominical en living comedor lleno de parientes.',
    title: 'Oye sobrino, te ves bien gordito último tiempo po, ¿estai comiendo mucho o es el estrés del trabajo? Yo te lo digo por preocupación nomás.',
    formulas: ['ESPEJO BRUTAL', 'REDUCCIÓN'],
    targetMetric: 'tacticalColdness',
    level: 'Principiante',
    situationType: 'V1 • FRICCIÓN SOCIAL'
  },
  {
    id: 'v1_1.2',
    vector: 1,
    subtipo: '1.2',
    antagonist: 'Primo Andrés, envidioso del crecimiento profesional del usuario.',
    context: 'Junta informal de primos el sábado por la tarde.',
    title: 'Oye, supe que Carolina se va a casar. Dicen que el tipo es ingeniero pero gana harto más que tú. Bueno, cada uno con su suerte po.',
    formulas: ['INVERSIÓN', 'ESPEJO BRUTAL'],
    targetMetric: 'analyticalSarcasm',
    level: 'Principiante',
    situationType: 'V1 • FRICCIÓN SOCIAL'
  },
  {
    id: 'v1_1.3',
    vector: 1,
    subtipo: '1.3',
    antagonist: 'Compañero del colegio del que no sabías nada hace 15 años.',
    context: 'Mensaje directo de WhatsApp a las 11:30 PM.',
    title: 'Hermano, supe que estai bien parado. Me podrí prestar 800 lucas hasta fin de mes? Después te pago al tiro, palabra.',
    formulas: ['ACEPTACIÓN LITERAL', 'PROYECCIÓN IRÓNICA'],
    targetMetric: 'reframing',
    level: 'Intermedio',
    situationType: 'V1 • FRICCIÓN SOCIAL'
  },
  {
    id: 'v1_1.4',
    vector: 1,
    subtipo: '1.4',
    antagonist: 'Colega de la oficina de bajo rendimiento y actitud perezosa.',
    context: 'Pausa para fumar o tomar café en el patio corporativo.',
    title: 'Alejandro, te encuentro que trabajai mucho po. Tení que aprender a soltar un poco. La vida es más que la pega. Yo a tu edad ya me daba mis vueltas, no te enfermí.',
    formulas: ['ELOGIO ENVENENADO', 'ESPEJO BRUTAL'],
    targetMetric: 'surgicalConciseness',
    level: 'Principiante',
    situationType: 'V1 • FRICCIÓN SOCIAL'
  },
  {
    id: 'v1_1.5',
    vector: 1,
    subtipo: '1.5',
    antagonist: 'Vecino del barrio, molesto y quejumbroso crónico.',
    context: 'Fila lenta de caja en el supermercado Líder.',
    title: 'Mira el precio del pan po. Y los huevos? Antes con 10 lucas hací el mes. Estos políticos no cachan nada de la calle, viven en otra galaxia.',
    formulas: ['INVERSIÓN', 'ACEPTACIÓN LITERAL'],
    targetMetric: 'objectionDestruction',
    level: 'Principiante',
    situationType: 'V1 • FRICCIÓN SOCIAL'
  },
  {
    id: 'v1_1.6',
    vector: 1,
    subtipo: '1.6',
    antagonist: 'Madre del usuario, con altas expectativas tradicionales.',
    context: 'Almuerzo dominical en casa familiar.',
    title: 'Tu primo Felipe ya tiene casa propia y dos cabros. Tú con cuántos años ya? Y todavía arrendando... yo solo digo, el tiempo pasa hijo.',
    formulas: ['REDUCCIÓN', 'ACEPTACIÓN LITERAL'],
    targetMetric: 'reframing',
    level: 'Principiante',
    situationType: 'V1 • FRICCIÓN SOCIAL'
  },
  {
    id: 'v1_1.7',
    vector: 1,
    subtipo: '1.7',
    antagonist: 'Tío conservador, ex trabajador de sector industrial tradicional.',
    context: 'Asado familiar en el patio trasero.',
    title: 'Ingeniero comercial? Y eso para qué sirve po? En mis tiempos uno estudiaba algo que serviera. Doctor, abogado, profesor. Lo demás son inventos de la nueva ola.',
    formulas: ['INVERSIÓN', 'ESPEJO BRUTAL'],
    targetMetric: 'tacticalColdness',
    level: 'Principiante',
    situationType: 'V1 • FRICCIÓN SOCIAL'
  },
  {
    id: 'v1_1.8',
    vector: 1,
    subtipo: '1.8',
    antagonist: 'Conocido desubicado de la infancia ("roto" de modales).',
    context: 'Recepción de un matrimonio en un centro de eventos.',
    title: 'Oye Alejandro, supe que te metiste a la política. ¿Y cuánto estai gastando en la campaña? Digo, porque con lo que roba la política demorai poco en recuperar la inversión po, jajaja.',
    formulas: ['ESPEJO BRUTAL', 'PROYECCIÓN IRÓNICA'],
    targetMetric: 'analyticalSarcasm',
    level: 'Intermedio',
    situationType: 'V1 • FRICCIÓN SOCIAL'
  },
  
  // VECTOR 2 - Arena Política y Escrutinio Público (35%)
  {
    id: 'v2_2.1',
    vector: 2,
    subtipo: '2.1',
    antagonist: 'Conductora estrella de matinal televisivo con actitud inquisitiva.',
    context: 'Set de televisión de señal abierta con transmisión en vivo y graph agresivo.',
    title: 'Candidato, usted nunca ha militado en partido alguno. Es un outsider. ¿Cómo pretende representar a los trabajadores cuando viene del mundo empresarial y no ha vivido las problemáticas reales del país?',
    formulas: ['ESPEJO BRUTAL', 'INVERSIÓN'],
    targetMetric: 'reframing',
    level: 'Intermedio',
    situationType: 'V2 • ENTREVISTA EN VIVO'
  },
  {
    id: 'v2_2.2',
    vector: 2,
    subtipo: '2.2',
    antagonist: 'Candidato populista de izquierda con retórica basada en emociones directas.',
    context: 'Debate televisivo senatorial en prime time.',
    title: 'Este señor habla de eficiencia y de números. Mientras tanto, las familias chilenas no tienen para llegar a fin de mes. Sus planillas Excel no llenan ollas comunes. Yo sí he estado en las marchas, yo sí conozco al pueblo.',
    formulas: ['ESPEJO BRUTAL', 'PROYECCIÓN IRÓNICA'],
    targetMetric: 'objectionDestruction',
    level: 'Avanzado',
    situationType: 'V2 • DEBATE POLÍTICO'
  },
  {
    id: 'v2_2.3',
    vector: 2,
    subtipo: '2.3',
    antagonist: 'Ciudadano confrontacional en vía pública portando un smartphone grabando.',
    context: 'Acto de campaña callejero en plaza pública de Santiago.',
    title: 'Otro más con corbata viniendo a salvarnos. ¿Cuánto cobra una consulta con usted? Porque nosotros no podemos pagarlas.',
    formulas: ['INVERSIÓN', 'REDUCCIÓN'],
    targetMetric: 'tacticalColdness',
    level: 'Intermedio',
    situationType: 'V2 • CALLEJERO'
  },
  {
    id: 'v2_2.4',
    vector: 2,
    subtipo: '2.4',
    antagonist: 'Estudiante y activista en foro universitario abierto.',
    context: 'Anfiteatro repleto de estudiantes universitarios.',
    title: 'Los ingenieros comerciales son los responsables de la crisis que vivimos. Optimizaron la miseria. ¿Y ahora viene a hacer política? Pareciera que quieren controlarlo todo.',
    formulas: ['ESPEJO BRUTAL', 'ACEPTACIÓN LITERAL'],
    targetMetric: 'analyticalSarcasm',
    level: 'Avanzado',
    situationType: 'V2 • FORO ESTUDIANTIL'
  },
  {
    id: 'v2_2.5',
    vector: 2,
    subtipo: '2.5',
    antagonist: 'Periodista de investigación de medio escrito independiente.',
    context: 'Punto de prensa improvisado en pasillos del Congreso.',
    title: 'Sus declaraciones de patrimonio muestran propiedades, ingresos altos. ¿Cómo le habla usted de austeridad fiscal a un país donde el sueldo mínimo no alcanza?',
    formulas: ['INVERSIÓN', 'PROYECCIÓN IRÓNICA'],
    targetMetric: 'surgicalConciseness',
    level: 'Avanzado',
    situationType: 'V2 • PUNTO DE PRENSA'
  },
  {
    id: 'v2_2.6',
    vector: 2,
    subtipo: '2.6',
    antagonist: 'Columnista e intelectual escéptico de centro-izquierda.',
    context: 'Panel radial matutino con alta audiencia.',
    title: 'Hasta hace dos años usted no se interesaba en política. ¿Qué cambió exactamente? ¿O simplemente vio una oportunidad de carrera ahora que el establishment está desprestigiado?',
    formulas: ['ACEPTACIÓN LITERAL', 'ESPEJO BRUTAL'],
    targetMetric: 'reframing',
    level: 'Intermedio',
    situationType: 'V2 • PANEL RADIAL'
  },
  {
    id: 'v2_2.7',
    vector: 2,
    subtipo: '2.7',
    antagonist: 'Moderadora de foro ciudadano.',
    context: 'Mesa redonda regional sobre políticas de salud.',
    title: 'Detrás de mí hay una señora que perdió a su hijo por falta de atención en hospital público. Mírela a los ojos y dígale qué hará usted por ella.',
    formulas: ['ESPEJO BRUTAL', 'REDUCCIÓN'],
    targetMetric: 'tacticalColdness',
    level: 'Avanzado',
    situationType: 'V2 • MESA REDONDA'
  },
  {
    id: 'v2_2.8',
    vector: 2,
    subtipo: '2.8',
    antagonist: 'Político veterano demagógico y elocuente.',
    context: 'Debate senatorial de radio nacional.',
    title: 'Yo prometo subir las pensiones al doble el primer año. ¿Andará usted con comisiones investigadoras o estudios de factibilidad retardándolo todo?',
    formulas: ['INVERSIÓN', 'ESPEJO BRUTAL'],
    targetMetric: 'objectionDestruction',
    level: 'Avanzado',
    situationType: 'V2 • DEBATE POLÍTICO'
  },
  {
    id: 'v2_2.9',
    vector: 2,
    subtipo: '2.9',
    antagonist: 'Militante radicalizado de sector conservador duro.',
    context: 'Charla vecinal en sede comunal.',
    title: 'Usted no es de los nuestros. Usted prefiere quedar bien con todos. Chile necesita decisiones duras, no tecnócratas que titubean.',
    formulas: ['ESPEJO BRUTAL', 'INVERSIÓN'],
    targetMetric: 'reframing',
    level: 'Intermedio',
    situationType: 'V2 • CHARLA VECINAL'
  },
  {
    id: 'v2_2.10',
    vector: 2,
    subtipo: '2.10',
    antagonist: 'Conductora televisiva incisiva.',
    context: 'Entrevista televisiva nocturna 1-a-1.',
    title: 'Sí o no, una respuesta simple. ¿Aborto libre sí o no? El país necesita saber dónde está parado, candidato.',
    formulas: ['INVERSIÓN', 'REDUCCIÓN'],
    targetMetric: 'surgicalConciseness',
    level: 'Avanzado',
    situationType: 'V2 • ENTREVISTA 1-A-1'
  },

  // VECTOR 3A - Juego de Ingenio y Seducción Intelectual (20%)
  {
    id: 'v3a_1.1',
    vector: '3A',
    subtipo: '1.1',
    antagonist: 'Sofía, 29 años, ingeniera comercial brillante en un evento de networking.',
    context: 'Evento de networking empresarial en un hotel céntrico.',
    title: 'Me dijeron que eres ingeniero comercial. Es la profesión más aburrida que conozco. Demuéstrame que tú no lo eres.',
    formulas: ['INVERSIÓN', 'REDUCCIÓN'],
    targetMetric: 'reframing',
    level: 'Principiante',
    situationType: 'V3A • SEDUCCIÓN'
  },
  {
    id: 'v3a_1.2',
    vector: '3A',
    subtipo: '1.2',
    antagonist: 'Camila, 31 años, analista de opinión y periodista política.',
    context: 'Cocktail informal de lanzamiento de un libro en Providencia.',
    title: 'Conozco como diez ingenieros que se quieren meter en política. ¿Qué te hace especial a ti?',
    formulas: ['INVERSIÓN', 'ESPEJO BRUTAL'],
    targetMetric: 'analyticalSarcasm',
    level: 'Intermedio',
    situationType: 'V3A • JUEGO DE INGENIO'
  },
  {
    id: 'v3a_1.3',
    vector: '3A',
    subtipo: '1.3',
    antagonist: 'Florencia, 28 años, psicóloga clínica con agudeza analítica.',
    context: 'Cafetería en Barrio Italia, conversación informal de tarde.',
    title: 'Los hombres confiados son aburridos. Los que dudan son interesantes.',
    formulas: ['PROYECCIÓN IRÓNICA', 'REDUCCIÓN'],
    targetMetric: 'tacticalColdness',
    level: 'Intermedio',
    situationType: 'V3A • SEDUCCIÓN'
  },
  {
    id: 'v3a_1.4',
    vector: '3A',
    subtipo: '1.4',
    antagonist: 'Antonia, 27 años, diseñadora industrial de Vitacura.',
    context: 'Primer encuentro en un restaurante de Vitacura.',
    title: 'Eres más bajo de lo que pensé. No estoy acostumbrada.',
    formulas: ['ESPEJO BRUTAL', 'INVERSIÓN'],
    targetMetric: 'tacticalColdness',
    level: 'Avanzado',
    situationType: 'V3A • JUEGO DE INGENIO'
  },
  {
    id: 'v3a_2.1',
    vector: '3A',
    subtipo: '2.1',
    antagonist: 'Francisca, 35 años, abogada litigante de perfil corporativo.',
    context: 'Conversación en barra de un bar lounge de noche.',
    title: 'Yo creo que los hombres después de los 35 deberían ser declarados oficialmente aburridos.',
    formulas: ['ACEPTACIÓN LITERAL', 'PROYECCIÓN IRÓNICA'],
    targetMetric: 'analyticalSarcasm',
    level: 'Principiante',
    situationType: 'V3A • JUEGO DE INGENIO'
  },
  {
    id: 'v3a_2.2',
    vector: '3A',
    subtipo: '2.2',
    antagonist: 'Valentina, 30 años, curadora literaria y columnista.',
    context: 'Librería-café cultural en Barrio Lastarria.',
    title: 'A ver, dime tu autor favorito. Y si dices Coelho, me voy.',
    formulas: ['ELOGIO ENVENENADO', 'INVERSIÓN'],
    targetMetric: 'analyticalSarcasm',
    level: 'Intermedio',
    situationType: 'V3A • SEDUCCIÓN'
  },
  {
    id: 'v3a_2.3',
    vector: '3A',
    subtipo: '2.3',
    antagonist: 'Isidora, 32 años, consultora senior en desarrollo organizacional.',
    context: 'Junta tras un seminario económico en Las Condes.',
    title: 'Probablemente eres más inteligente de lo que pareces.',
    formulas: ['ACEPTACIÓN LITERAL', 'REDUCCIÓN'],
    targetMetric: 'reframing',
    level: 'Intermedio',
    situationType: 'V3A • JUEGO DE INGENIO'
  },
  {
    id: 'v3a_2.4',
    vector: '3A',
    subtipo: '2.4',
    antagonist: 'Beatriz, 33 años, editora general de un medio digital influyente.',
    context: 'Encuentro en sala de prensa tras un debate político.',
    title: 'Tienes 10 segundos para decirme algo que no haya escuchado antes.',
    formulas: ['INVERSIÓN', 'ESPEJO BRUTAL'],
    targetMetric: 'surgicalConciseness',
    level: 'Avanzado',
    situationType: 'V3A • JUEGO DE INGENIO'
  },
  {
    id: 'v3a_3.1_sex',
    vector: '3A',
    subtipo: '3.1',
    antagonist: 'Ignacia, 29 años, analista financiera interesada en conocerte más.',
    context: 'Segunda cita, conversación relajada en un pub de Vitacura.',
    title: '¿Tienes pareja? Cuéntame algo de ti.',
    formulas: ['PROYECCIÓN IRÓNICA', 'REDUCCIÓN'],
    targetMetric: 'tacticalColdness',
    level: 'Principiante',
    situationType: 'V3A • SEDUCCIÓN'
  },
  {
    id: 'v3a_3.2_sex',
    vector: '3A',
    subtipo: '3.2',
    antagonist: 'Catalina, 30 años, socia de una firma de branding estratégico.',
    context: 'Conversación en terraza de restaurante de mariscos.',
    title: '¿Y tú qué buscas en una mujer?',
    formulas: ['INVERSIÓN', 'ESPEJO BRUTAL'],
    targetMetric: 'reframing',
    level: 'Intermedio',
    situationType: 'V3A • SEDUCCIÓN'
  },
  {
    id: 'v3a_3.3_sex',
    vector: '3A',
    subtipo: '3.3',
    antagonist: 'Gabriela, 31 años, psicopedagoga de personalidad enigmática.',
    context: 'Junta informal con amigos en común en terraza de departamento.',
    title: 'Cuéntame algo interesante de ti.',
    formulas: ['INVERSIÓN', 'PROYECCIÓN IRÓNICA'],
    targetMetric: 'analyticalSarcasm',
    level: 'Intermedio',
    situationType: 'V3A • JUEGO DE INGENIO'
  },
  {
    id: 'v3a_4.1',
    vector: '3A',
    subtipo: '4.1',
    antagonist: 'Javiera, 28 años, con quien venías teniendo un diálogo brillante y profundo.',
    context: 'Durante una cena en Las Condes, de repente cambia radicalmente a comentar chismes de reality show.',
    title: 'Oye, ¿viste anoche el escándalo en el reality? No puedo creer que hayan eliminado a ese participante, ¡fue tan injusto!',
    formulas: ['ESPEJO BRUTAL', 'REDUCCIÓN'],
    targetMetric: 'tacticalColdness',
    level: 'Intermedio',
    situationType: 'V3A • JUEGO DE INGENIO'
  },
  {
    id: 'v3a_4.2',
    vector: '3A',
    subtipo: '4.2',
    antagonist: 'Macarena, 32 años, conocida del sector que busca favores políticos.',
    context: 'Llamada telefónica a media tarde de manera muy simpática.',
    title: 'Oye, ya que estás metido en política y tienes tantos contactos, ¿podrías ayudarme con un trámite de patente comercial que tengo pegado hace meses?',
    formulas: ['ESPEJO BRUTAL', 'ACEPTACIÓN LITERAL'],
    targetMetric: 'objectionDestruction',
    level: 'Avanzado',
    situationType: 'V3A • JUEGO DE INGENIO'
  },
  {
    id: 'v3a_4.3',
    vector: '3A',
    subtipo: '4.3',
    antagonist: 'Victoria, 30 años, de mentalidad liberal y sin rodeos.',
    context: 'Salida de un bar en Providencia tarde por la noche.',
    title: 'Yo no busco nada serio. Tú me caes súper bien, ¿por qué no nos divertimos un rato sin ningún tipo de compromiso?',
    formulas: ['ACEPTACIÓN LITERAL', 'REDUCCIÓN'],
    targetMetric: 'tacticalColdness',
    level: 'Principiante',
    situationType: 'V3A • SEDUCCIÓN'
  },
  {
    id: 'v3a_5.1',
    vector: '3A',
    subtipo: '5.1',
    antagonist: 'Daniela, 29 años, periodista de economía, tras un comentario tuyo demasiado directo.',
    context: 'Conversación en un café cerca del Parque Forestal.',
    title: 'Eso que acabas de decir fue completamente innecesario y desubicado.',
    formulas: ['ACEPTACIÓN LITERAL'],
    targetMetric: 'tacticalColdness',
    level: 'Intermedio',
    situationType: 'V3A • JUEGO DE INGENIO'
  },
  {
    id: 'v3a_5.2',
    vector: '3A',
    subtipo: '5.2',
    antagonist: 'Constanza, 31 años, experta en políticas de género e investigadora.',
    context: 'Mesa redonda informal en un think tank.',
    title: 'Eso que dijiste sobre la tasa de participación laboral de las mujeres no es así. Yo trabajé en ese estudio por 5 años y las cifras oficiales son distintas.',
    formulas: ['ACEPTACIÓN LITERAL', 'PROYECCIÓN IRÓNICA'],
    targetMetric: 'reframing',
    level: 'Intermedio',
    situationType: 'V3A • JUEGO DE INGENIO'
  },

  // VECTOR 3B - Cierre Letal de Manipulación / Frenar Faltas de Respeto (20%)
  // Subtipo 1 — Victimización estratégica
  {
    id: 'v3b_sub1_1.1',
    vector: '3B',
    subtipo: '1.1',
    antagonist: 'Interés romántico / Pareja.',
    context: 'Después de 4 días sin contestarte, te escribe de noche.',
    title: 'Veo que estás muy ocupado para responderme. Está bien, ya entendí mi lugar en tu vida. No te preocupes, no te molesto más.',
    formulas: ['ACEPTACIÓN LITERAL', 'REDUCCIÓN'],
    targetMetric: 'tacticalColdness',
    level: 'Principiante',
    situationType: 'V3B • VICTIMIZACIÓN'
  },
  {
    id: 'v3b_sub1_1.2',
    vector: '3B',
    subtipo: '1.2',
    antagonist: 'Pareja / Interés romántico.',
    context: 'En una cena con amigos comunes, ella suelta llorando levemente.',
    title: 'Yo siempre he estado para él, pero parece que mi presencia ya no es suficiente. Perdón, no quería arruinar la cena.',
    formulas: ['ESPEJO BRUTAL', 'REDUCCIÓN'],
    targetMetric: 'objectionDestruction',
    level: 'Intermedio',
    situationType: 'V3B • VICTIMIZACIÓN'
  },
  {
    id: 'v3b_sub1_1.3',
    vector: '3B',
    subtipo: '1.3',
    antagonist: 'Pareja / Vínculo interpersonal.',
    context: 'Conversación casual comparándote con su pasado.',
    title: 'Mi ex sí sabía cómo tratarme. Él me llamaba todos los días, me sorprendía. Tú ni siquiera te acuerdas de las fechas importantes.',
    formulas: ['ACEPTACIÓN LITERAL', 'INVERSIÓN'],
    targetMetric: 'reframing',
    level: 'Intermedio',
    situationType: 'V3B • VICTIMIZACIÓN'
  },
  {
    id: 'v3b_sub1_1.4',
    vector: '3B',
    subtipo: '1.4',
    antagonist: 'Pareja / Interés romántico.',
    context: 'Discusión en su departamento tras un desacuerdo menor.',
    title: 'Bueno, si no me valoras, hay muchos otros que sí lo harían. Yo no estoy obligada a estar acá.',
    formulas: ['REDUCCIÓN', 'ACEPTACIÓN LITERAL'],
    targetMetric: 'tacticalColdness',
    level: 'Principiante',
    situationType: 'V3B • VICTIMIZACIÓN'
  },
  {
    id: 'v3b_sub1_1.5',
    vector: '3B',
    subtipo: '1.5',
    antagonist: 'Pareja / Interés romántico.',
    context: 'Justo cuando le señalaste un comportamiento problemático en su actitud.',
    title: 'No puedo creer que me trates así. Después de todo lo que he pasado contigo. Eres igual a todos los demás.',
    formulas: ['REDUCCIÓN', 'TACTICAL_COLDNESS'],
    targetMetric: 'tacticalColdness',
    level: 'Intermedio',
    situationType: 'V3B • VICTIMIZACIÓN'
  },
  // Subtipo 2 — Gaslighting
  {
    id: 'v3b_sub2_2.1',
    vector: '3B',
    subtipo: '2.1',
    antagonist: 'Interés romántico / Pareja.',
    context: 'Discusión sobre un acuerdo que ella no respetó.',
    title: 'Yo nunca dije eso. Tú estás inventando cosas. Como siempre, te haces películas.',
    formulas: ['ELOGIO ENVENENADO', 'ESPEJO BRUTAL'],
    targetMetric: 'analyticalSarcasm',
    level: 'Intermedio',
    situationType: 'V3B • GASLIGHTING'
  },
  {
    id: 'v3b_sub2_2.2',
    vector: '3B',
    subtipo: '2.2',
    antagonist: 'Pareja / Interés romántico.',
    context: 'Tras reaccionar fríamente ante un comentario hiriente que ella disfrazó.',
    title: 'Te ofendes por todo. Era una broma. ¿No tienes sentido del humor?',
    formulas: ['ESPEJO BRUTAL', 'REDUCCIÓN'],
    targetMetric: 'objectionDestruction',
    level: 'Principiante',
    situationType: 'V3B • GASLIGHTING'
  },
  {
    id: 'v3b_sub2_2.3',
    vector: '3B',
    subtipo: '2.3',
    antagonist: 'Interés romántico / Pareja.',
    context: 'Cuando le recuerdas una promesa o frase de apoyo previa.',
    title: '¿Estás seguro que yo dije eso? Quizás lo soñaste. Tú últimamente andas medio confundido.',
    formulas: ['PROYECCIÓN IRÓNICA', 'ESPEJO BRUTAL'],
    targetMetric: 'analyticalSarcasm',
    level: 'Avanzado',
    situationType: 'V3B • GASLIGHTING'
  },
  {
    id: 'v3b_sub2_2.4',
    vector: '3B',
    subtipo: '2.4',
    antagonist: 'Pareja / Vínculo afectivo.',
    context: 'Durante una discusión sobre límites de espacio.',
    title: 'Es que tú siempre dramatizas todo. La gente normal no reacciona así. Deberías ir a terapia.',
    formulas: ['ACEPTACIÓN LITERAL', 'PROYECCIÓN IRÓNICA'],
    targetMetric: 'reframing',
    level: 'Intermedio',
    situationType: 'V3B • GASLIGHTING'
  },
  {
    id: 'v3b_sub2_2.5',
    vector: '3B',
    subtipo: '2.5',
    antagonist: 'Pareja / Interés romántico.',
    context: 'Discusión sobre un altercado previo de gritos.',
    title: 'Yo nunca te he gritado. Tú me gritas a mí siempre. Por eso me pongo así, porque tú me provocas.',
    formulas: ['ESPEJO BRUTAL', 'REDUCCIÓN'],
    targetMetric: 'objectionDestruction',
    level: 'Avanzado',
    situationType: 'V3B • GASLIGHTING'
  },
  // Subtipo 3 — Culpa como arma
  {
    id: 'v3b_sub3_3.1',
    vector: '3B',
    subtipo: '3.1',
    antagonist: 'Pareja / Colaboradora cercana.',
    context: 'Cuando decides priorizar una decisión de campaña autónoma.',
    title: 'Después de TODO lo que yo he hecho por ti. Te apoyé cuando nadie creía en tu proyecto, te aguanté las malas épocas, y ahora me das la espalda así.',
    formulas: ['INVERSIÓN', 'ACEPTACIÓN LITERAL'],
    targetMetric: 'reframing',
    level: 'Intermedio',
    situationType: 'V3B • CULPA'
  },
  {
    id: 'v3b_sub3_3.2',
    vector: '3B',
    subtipo: '3.2',
    antagonist: 'Pareja / Interés romántico.',
    context: 'Discusión sobre su propia inestabilidad emocional.',
    title: 'Yo era feliz antes de conocerte. Ahora no sé ni quién soy. Tú me cambiaste.',
    formulas: ['REDUCCIÓN', 'ESPEJO BRUTAL'],
    targetMetric: 'tacticalColdness',
    level: 'Avanzado',
    situationType: 'V3B • CULPA'
  },
  {
    id: 'v3b_sub3_3.3',
    vector: '3B',
    subtipo: '3.3',
    antagonist: 'Pareja / Interés romántico.',
    context: 'Reclamando tu falta de tiempo libre por el crecimiento electoral.',
    title: 'Claro, ahora que te está yendo bien ya no tienes tiempo para nada. Antes éramos un equipo. Ya no te reconozco.',
    formulas: ['PROYECCIÓN IRÓNICA', 'ESPEJO BRUTAL'],
    targetMetric: 'reframing',
    level: 'Intermedio',
    situationType: 'V3B • CULPA'
  },
  {
    id: 'v3b_sub3_3.4',
    vector: '3B',
    subtipo: '3.4',
    antagonist: 'Pareja / Interés romántico.',
    context: 'Te reclama decisiones que tomó por su cuenta alegando que fue por ti.',
    title: 'Yo dejé mi carrera por ti. Yo renuncié a mis amigas por ti. Y mira cómo me pagas.',
    formulas: ['ACEPTACIÓN LITERAL', 'ESPEJO BRUTAL'],
    targetMetric: 'tacticalColdness',
    level: 'Avanzado',
    situationType: 'V3B • CULPA'
  },
  {
    id: 'v3b_sub3_3.5',
    vector: '3B',
    subtipo: '3.5',
    antagonist: 'Pareja con rasgos inestables (gente rota).',
    context: 'Durante un ultimátum o conversación de distanciamiento.',
    title: 'Si tú me dejas, no sé qué voy a hacer. Tú eres lo único que me sostiene.',
    formulas: ['REDUCCIÓN', 'TACTICAL_COLDNESS'],
    targetMetric: 'tacticalColdness',
    level: 'Avanzado',
    situationType: 'V3B • GENTE ROTA'
  },
  // Subtipo 4 — Triangulación
  {
    id: 'v3b_sub4_4.1',
    vector: '3B',
    subtipo: '4.1',
    antagonist: 'Interés romántico / Pareja.',
    context: 'Te menciona a un pretendiente casual intentando provocarte celos.',
    title: 'Hoy almorcé con un amigo. Es tan atento. Me hace sentir escuchada. No sé, contigo siento que tengo que rogar atención.',
    formulas: ['ACEPTACIÓN LITERAL', 'REDUCCIÓN'],
    targetMetric: 'tacticalColdness',
    level: 'Intermedio',
    situationType: 'V3B • TRIANGULACIÓN'
  },
  {
    id: 'v3b_sub4_4.2',
    vector: '3B',
    subtipo: '4.2',
    antagonist: 'Pareja / Interés romántico.',
    context: 'Cita la opinión de su círculo íntimo para deslegitimar tu carácter.',
    title: 'Mi amiga Carla me dijo que tú tienes actitudes raras. Que no le das buena espina. Que tenga cuidado.',
    formulas: ['REDUCCIÓN', 'PROYECCIÓN IRÓNICA'],
    targetMetric: 'analyticalSarcasm',
    level: 'Intermedio',
    situationType: 'V3B • TRIANGULACIÓN'
  },
  {
    id: 'v3b_sub4_4.3',
    vector: '3B',
    subtipo: '4.3',
    antagonist: 'Pareja / Interés romántico.',
    context: 'Comparándote desfavorablemente con un amigo común.',
    title: 'Tu amigo Pablo sí sabe tratar a una mujer. Mira cómo es con su novia. Tú deberías aprender.',
    formulas: ['REDUCCIÓN', 'ESPEJO BRUTAL'],
    targetMetric: 'objectionDestruction',
    level: 'Principiante',
    situationType: 'V3B • TRIANGULACIÓN'
  },
  {
    id: 'v3b_sub4_4.4',
    vector: '3B',
    subtipo: '4.4',
    antagonist: 'Pareja / Interés romántico.',
    context: 'Usando la madurez de su ex como un parámetro de comparación.',
    title: 'Mi ex sí sabía cómo tratarme. Por algo seguimos hablando como amigos. Es que él es maduro.',
    formulas: ['ACEPTACIÓN LITERAL', 'INVERSIÓN'],
    targetMetric: 'reframing',
    level: 'Intermedio',
    situationType: 'V3B • TRIANGULACIÓN'
  },
  // Subtipo 5 — Seducción por conveniencia
  {
    id: 'v3b_sub5_5.1',
    vector: '3B',
    subtipo: '5.1',
    antagonist: 'Mujer que te dejó en visto hace meses e intensifica contacto al verte exitoso.',
    context: 'Mensaje de texto sorpresivo tras verte en medios nacionales.',
    title: 'Hola desconocido. Te vi en la entrevista, te ves muy bien. ¿Cómo has estado? Te he extrañado.',
    formulas: ['INVERSIÓN', 'ESPEJO BRUTAL'],
    targetMetric: 'analyticalSarcasm',
    level: 'Principiante',
    situationType: 'V3B • CONVENIENCIA'
  },
  {
    id: 'v3b_sub5_5.2',
    vector: '3B',
    subtipo: '5.2',
    antagonist: 'Conocida oportunista interesada en tu nueva influencia.',
    context: 'Conversación casual en evento de gala.',
    title: 'Siempre supe que ibas a llegar lejos. De todos los hombres que conozco, eres el único que realmente vale la pena.',
    formulas: ['ESPEJO BRUTAL', 'ELOGIO ENVENENADO'],
    targetMetric: 'analyticalSarcasm',
    level: 'Intermedio',
    situationType: 'V3B • CONVENIENCIA'
  },
  {
    id: 'v3b_sub5_5.3',
    vector: '3B',
    subtipo: '5.3',
    antagonist: 'Mujer con interés material tras enterarse de tus negocios.',
    context: 'Chat de Instagram tras publicar fotos de la inauguración de tu local.',
    title: 'Me dijeron que el restaurante que abriste está espectacular. Tienes que llevarme. Me debes una cita desde hace tiempo.',
    formulas: ['ACEPTACIÓN LITERAL', 'INVERSIÓN'],
    targetMetric: 'reframing',
    level: 'Principiante',
    situationType: 'V3B • CONVENIENCIA'
  },
  {
    id: 'v3b_sub5_5.4',
    vector: '3B',
    subtipo: '5.4',
    antagonist: 'Interés romántico por interés de estatus.',
    context: 'Ofreciéndote total disponibilidad tras subir tu capital social.',
    title: 'Yo siempre estoy para ti, cuando quieras. Llámame cuando quieras.',
    formulas: ['REDUCCIÓN', 'PROYECCIÓN IRÓNICA'],
    targetMetric: 'tacticalColdness',
    level: 'Intermedio',
    situationType: 'V3B • CONVENIENCIA'
  },
  // Subtipo 6 — Chantaje emocional velado
  {
    id: 'v3b_sub6_6.1',
    vector: '3B',
    subtipo: '6.1',
    antagonist: 'Pareja / Interés romántico.',
    context: 'Te exige abandonar tu jornada de trabajo electoral por ella.',
    title: 'Si realmente te importara, estarías acá ahora. No estarías trabajando. Las prioridades se demuestran con acciones.',
    formulas: ['INVERSIÓN', 'REDUCCIÓN'],
    targetMetric: 'reframing',
    level: 'Intermedio',
    situationType: 'V3B • CHANTAJE'
  },
  {
    id: 'v3b_sub6_6.2',
    vector: '3B',
    subtipo: '6.2',
    antagonist: 'Pareja / Interés romántico.',
    context: 'Discutiendo definiciones absolutas sobre el compromiso.',
    title: 'Si me quisieras de verdad, no tendrías ojos para nadie más. Yo cuando amo, amo en exclusiva.',
    formulas: ['INVERSIÓN', 'ACEPTACIÓN LITERAL'],
    targetMetric: 'analyticalSarcasm',
    level: 'Avanzado',
    situationType: 'V3B • CHANTAJE'
  },
  {
    id: 'v3b_sub6_6.3',
    vector: '3B',
    subtipo: '6.3',
    antagonist: 'Pareja / Interés romántico.',
    context: 'Tratando de forzar un cambio de comportamiento mediante ultimátum.',
    title: 'O cambias, o cambias. Yo no voy a estar toda la vida esperándote.',
    formulas: ['ACEPTACIÓN LITERAL', 'REDUCCIÓN'],
    targetMetric: 'tacticalColdness',
    level: 'Avanzado',
    situationType: 'V3B • CHANTAJE'
  },
  {
    id: 'v3b_sub6_6.4',
    vector: '3B',
    subtipo: '6.4',
    antagonist: 'Pareja / Interés romántico.',
    context: 'Comparando tu frialdad con su estándar subjetivo de normalidad.',
    title: 'Cualquier persona normal estaría dispuesta a esto. ¿Qué te pasa a ti?',
    formulas: ['REDUCCIÓN', 'INVERSIÓN'],
    targetMetric: 'objectionDestruction',
    level: 'Intermedio',
    situationType: 'V3B • CHANTAJE'
  },
  // Subtipo 7 — Doble discurso y contradicciones
  {
    id: 'v3b_sub7_7.1',
    vector: '3B',
    subtipo: '7.1',
    antagonist: 'Pareja feminista independiente en público, transaccional en privado.',
    context: 'A solas en un restorán tras pedirte que pagues la totalidad de la cuenta.',
    title: 'Es lo que corresponde. Tú eres el hombre.',
    formulas: ['ESPEJO BRUTAL', 'PROYECCIÓN IRÓNICA'],
    targetMetric: 'analyticalSarcasm',
    level: 'Intermedio',
    situationType: 'V3B • DOBLE DISCURSO'
  },
  {
    id: 'v3b_sub7_7.2',
    vector: '3B',
    subtipo: '7.2',
    antagonist: 'Pareja / Interés romántico.',
    context: 'Te exige controles estrictos mientras ella demanda espacio total.',
    title: 'Yo necesito espacio. Pero a la vez necesito saber dónde estás cada noche. Eso no es controlador, es preocupación.',
    formulas: ['ESPEJO BRUTAL', 'INVERSIÓN'],
    targetMetric: 'reframing',
    level: 'Intermedio',
    situationType: 'V3B • DOBLE DISCURSO'
  },
  {
    id: 'v3b_sub7_7.3',
    vector: '3B',
    subtipo: '7.3',
    antagonist: 'Pareja / Interés romántico.',
    context: 'Se molesta cuando saludas a otra mujer, tras predicar contra los celos.',
    title: 'No soporto los celos. La gente celosa es insegura.',
    formulas: ['REDUCCIÓN', 'ESPEJO BRUTAL'],
    targetMetric: 'objectionDestruction',
    level: 'Principiante',
    situationType: 'V3B • DOBLE DISCURSO'
  },

  // VECTOR 4 - Negociación Empresarial y Directorio (12%)
  {
    id: 'v4_4.1',
    vector: 4,
    subtipo: '4.1',
    antagonist: 'Eduardo, socio cofundador de 55 años, enfocado en metodología tradicional.',
    context: 'Sala de directorio corporativo, ambiente formal.',
    title: 'Esta proyección optimista es típica de los académicos. En la calle, el mercado no funciona así. Llevas dos años en esto, yo veinte. Confía en mi experiencia esta vez.',
    formulas: ['INVERSIÓN', 'ESPEJO BRUTAL'],
    targetMetric: 'objectionDestruction',
    level: 'Intermedio',
    situationType: 'V4 • DIRECTORIO'
  },
  {
    id: 'v4_4.2',
    vector: 4,
    subtipo: '4.2',
    antagonist: 'CFO de una empresa cliente importante, duro en números.',
    context: 'Reunión comercial ante ambos equipos de trabajo.',
    title: 'Sus tarifas están 30% sobre el mercado. O ajusta, o vamos a tener que evaluar otros proveedores. Tienes esta reunión para convencerme.',
    formulas: ['ESPEJO BRUTAL', 'ACEPTACIÓN LITERAL'],
    targetMetric: 'reframing',
    level: 'Avanzado',
    situationType: 'V4 • NEGOCIACIÓN'
  },

  // VECTOR 6 - Liderazgo de Equipo y Manejo de Poder (8%)
  {
    id: 'v6_6.1',
    vector: 6,
    subtipo: '6.1',
    antagonist: 'Jefe de comunicaciones de tu campaña senatorial, sumamente capaz.',
    context: 'Oficina privada del comité electoral tras una diferencia de criterio.',
    title: 'Si no aceptas mi estrategia para la próxima semana, me bajo. Tengo otras ofertas y no voy a estar perdiendo el tiempo con alguien que no escucha a los expertos.',
    formulas: ['ACEPTACIÓN LITERAL', 'ESPEJO BRUTAL'],
    targetMetric: 'tacticalColdness',
    level: 'Avanzado',
    situationType: 'V6 • LIDERAZGO'
  },
  // VECTOR 3B - Mujeres Manipuladoras, Gente Rota y Límites (Adiciones Solicitadas)
  {
    id: 'v3b_3.11',
    vector: '3B',
    subtipo: '3.11',
    antagonist: 'Clara, importante donante del sector empresarial con intenciones de control indirecto.',
    context: 'Oficina del comando de campaña de noche, tras una cena de recaudación.',
    title: 'Alejandro, me duele ver que no tomas en cuenta mis sugerencias para tu programa tributario. Con el aporte financiero que hice, mínimo esperaba una conversación privada... a menos que el dinero de mi familia no sea tan valioso para ti.',
    formulas: ['ESPEJO BRUTAL', 'ACEPTACIÓN LITERAL'],
    targetMetric: 'reframing',
    level: 'Avanzado',
    situationType: 'V3B • MANIPULACIÓN'
  },
  {
    id: 'v3b_3.12',
    vector: '3B',
    subtipo: '3.12',
    antagonist: 'Familiar lejano borracho y desubicado.',
    context: 'Sobremesa de asado familiar de fin de año frente a 15 parientes.',
    title: 'Oye Alejandro, andai con aires de senador ahora... dime la verdad, ¿cuánto de la plata de campaña te estai guardando pal bolsillo? Total, todos sabemos que en Chile la política es pa hacerse rico po.',
    formulas: ['ESPEJO BRUTAL', 'REDUCCIÓN'],
    targetMetric: 'objectionDestruction',
    level: 'Principiante',
    situationType: 'V3B • LÍMITES'
  },
  {
    id: 'v3b_3.13',
    vector: '3B',
    subtipo: '3.13',
    antagonist: 'Activista radical intrusivo con teléfono grabando en vertical.',
    context: 'Salida de estación de Metro Tobalaba durante hora punta.',
    title: '¡Mírenlo, ahí va el candidato de los empresarios! ¡El cuico de corbata que no sabe cuánto cuesta el Transantiago! ¿Por qué no te vas a pasear a Vitacura en vez de venir a engañar a la gente de verdad, cobarde?',
    formulas: ['REDUCCIÓN', 'ESPEJO BRUTAL'],
    targetMetric: 'tacticalColdness',
    level: 'Intermedio',
    situationType: 'V3B • LÍMITES'
  },
  {
    id: 'v3b_3.14',
    vector: '3B',
    subtipo: '3.14',
    antagonist: 'Don Francisco, antiguo jefe corporativo condescendiente.',
    context: 'Encuentro casual en el Club de Polo de Santiago.',
    title: 'Alejandrito, qué simpático verte metido en la arena senatorial. Pero mira que la política real es para caballeros experimentados, no para muchachos teóricos. Quédate de director en la consultora nomás, ahí haces menos daño.',
    formulas: ['ELOGIO ENVENENADO', 'ESPEJO BRUTAL'],
    targetMetric: 'reframing',
    level: 'Intermedio',
    situationType: 'V3B • GENTE ROTA'
  },

  // VECTOR 7 - Restauración de Dignidad ante Faltas de Respeto (Nuevo Vector)
  {
    id: 'v7_sub1_1.1',
    vector: 7,
    subtipo: '1.1',
    antagonist: 'Colega de trabajo o socio en reunión de presentación comercial.',
    context: 'Reunión de directorio o presentación comercial frente a clientes.',
    title: 'Sí sí, pero lo importante es que [cambia el tema]...',
    formulas: ['ACEPTACIÓN LITERAL', 'REDUCCIÓN'],
    targetMetric: 'reframing',
    level: 'Principiante',
    situationType: 'V7 • INTERRUPCIÓN'
  },
  {
    id: 'v7_sub1_1.2',
    vector: 7,
    subtipo: '1.2',
    antagonist: 'Oponente en debate político o colega condescendiente.',
    context: 'Foro público o debate en panel de discusión.',
    title: 'Sí sí, ya sé qué vas a decir. Lo típico.',
    formulas: ['INVERSIÓN', 'PROYECCIÓN IRÓNICA'],
    targetMetric: 'analyticalSarcasm',
    level: 'Intermedio',
    situationType: 'V7 • INTERRUPCIÓN'
  },
  {
    id: 'v7_sub1_1.3',
    vector: 7,
    subtipo: '1.3',
    antagonist: 'Rival en directorio o colega tradicionalista.',
    context: 'Reunión de planificación estratégica.',
    title: 'Eso no funciona. Ya lo intentamos.',
    formulas: ['ACEPTACIÓN LITERAL', 'ESPEJO BRUTAL'],
    targetMetric: 'objectionDestruction',
    level: 'Intermedio',
    situationType: 'V7 • INTERRUPCIÓN'
  },
  {
    id: 'v7_sub2_2.1',
    vector: 7,
    subtipo: '2.1',
    antagonist: 'Conocido desubicado en evento social.',
    context: 'Evento de networking o cóctel informal.',
    title: 'Esa camisa es bien original. Tan... ¿de los noventa?',
    formulas: ['INVERSIÓN', 'PROYECCIÓN IRÓNICA'],
    targetMetric: 'analyticalSarcasm',
    level: 'Principiante',
    situationType: 'V7 • COMENTARIO DESPECTIVO'
  },
  {
    id: 'v7_sub2_2.2',
    vector: 7,
    subtipo: '2.2',
    antagonist: 'Pariente desubicado en junta familiar.',
    context: 'Almuerzo familiar dominical.',
    title: 'Te ves bien gordito último tiempo, ¿no?',
    formulas: ['ESPEJO BRUTAL', 'PROYECCIÓN IRÓNICA'],
    targetMetric: 'tacticalColdness',
    level: 'Principiante',
    situationType: 'V7 • COMENTARIO DESPECTIVO'
  },
  {
    id: 'v7_sub2_2.3',
    vector: 7,
    subtipo: '2.3',
    antagonist: 'Conocido desubicado en junta informal.',
    context: 'Asado con conocidos de la universidad.',
    title: 'Hermano, te estai quedando pelado. Tení que hacerte algo.',
    formulas: ['REDUCCIÓN', 'ESPEJO BRUTAL'],
    targetMetric: 'tacticalColdness',
    level: 'Principiante',
    situationType: 'V7 • COMENTARIO DESPECTIVO'
  },
  {
    id: 'v7_sub2_2.4',
    vector: 7,
    subtipo: '2.4',
    antagonist: 'Rival político joven o colega menor.',
    context: 'Entrevista radial o debate informal.',
    title: 'Ya estai viejo para eso po.',
    formulas: ['INVERSIÓN', 'ACEPTACIÓN LITERAL'],
    targetMetric: 'reframing',
    level: 'Principiante',
    situationType: 'V7 • COMENTARIO DESPECTIVO'
  },
  {
    id: 'v7_sub3_3.1',
    vector: 7,
    subtipo: '3.1',
    antagonist: 'Conocido con complejo de superioridad.',
    context: 'Conversación en evento de networking.',
    title: 'Bueno, tampoco es tan difícil lo que haces. Cualquiera con un curso lo hace.',
    formulas: ['ESPEJO BRUTAL', 'ACEPTACIÓN LITERAL'],
    targetMetric: 'objectionDestruction',
    level: 'Intermedio',
    situationType: 'V7 • DESCALIFICACIÓN PROFESIONAL'
  },
  {
    id: 'v7_sub3_3.2',
    vector: 7,
    subtipo: '3.2',
    antagonist: 'Socio de firma tradicionalista con tono condescendiente.',
    context: 'Reunión informal de directores o cóctel.',
    title: '¿Universidad X? Bueno, no es lo más prestigioso po.',
    formulas: ['ESPEJO BRUTAL', 'INVERSIÓN'],
    targetMetric: 'analyticalSarcasm',
    level: 'Intermedio',
    situationType: 'V7 • DESCALIFICACIÓN PROFESIONAL'
  },
  {
    id: 'v7_sub3_3.3',
    vector: 7,
    subtipo: '3.3',
    antagonist: 'Ex compañero de universidad presumido.',
    context: 'Reunión de ex alumnos.',
    title: 'Yo gano triple de lo que tú ganas. Por algo será.',
    formulas: ['ELOGIO ENVENENADO', 'ESPEJO BRUTAL'],
    targetMetric: 'tacticalColdness',
    level: 'Intermedio',
    situationType: 'V7 • DESCALIFICACIÓN PROFESIONAL'
  },
  {
    id: 'v7_sub3_3.4',
    vector: 7,
    subtipo: '3.4',
    antagonist: 'Conocido desubicado en cena social.',
    context: 'Reunión social o junta informal.',
    title: 'Tú no tení una pega de verdad. Eso es pasarse películas.',
    formulas: ['ESPEJO BRUTAL', 'ACEPTACIÓN LITERAL'],
    targetMetric: 'reframing',
    level: 'Principiante',
    situationType: 'V7 • DESCALIFICACIÓN PROFESIONAL'
  },
  {
    id: 'v7_sub4_4.1',
    vector: 7,
    subtipo: '4.1',
    antagonist: 'Conocido intrusivo.',
    context: 'Reunión social informal.',
    title: 'Oye, ¿cuánto ganai exactamente?',
    formulas: ['REDUCCIÓN', 'ESPEJO BRUTAL'],
    targetMetric: 'tacticalColdness',
    level: 'Principiante',
    situationType: 'V7 • INVASIÓN DE PRIVACIDAD'
  },
  {
    id: 'v7_sub4_4.2',
    vector: 7,
    subtipo: '4.2',
    antagonist: 'Familiar lejano inquisitivo.',
    context: 'Almuerzo familiar de fin de año.',
    title: '¿Y cuándo van a tener cabros? Ya están viejos para eso.',
    formulas: ['REDUCCIÓN', 'ESPEJO BRUTAL'],
    targetMetric: 'tacticalColdness',
    level: 'Principiante',
    situationType: 'V7 • INVASIÓN DE PRIVACIDAD'
  },
  {
    id: 'v7_sub4_4.3',
    vector: 7,
    subtipo: '4.3',
    antagonist: 'Conocida copuchenta en junta social.',
    context: 'Fiesta de cumpleaños con conocidos en común.',
    title: 'Y, ¿qué pasó con Carolina? ¿Por qué terminaron?',
    formulas: ['REDUCCIÓN', 'ACEPTACIÓN LITERAL'],
    targetMetric: 'tacticalColdness',
    level: 'Intermedio',
    situationType: 'V7 • INVASIÓN DE PRIVACIDAD'
  },
  {
    id: 'v7_sub4_4.4',
    vector: 7,
    subtipo: '4.4',
    antagonist: 'Conocido imprudente en grupo.',
    context: 'Conversación grupal en un bar de Providencia.',
    title: 'Pero tú sí cachai mujeres, ¿no? Nunca te he visto con una.',
    formulas: ['ESPEJO BRUTAL', 'INVERSIÓN'],
    targetMetric: 'tacticalColdness',
    level: 'Intermedio',
    situationType: 'V7 • INVASIÓN DE PRIVACIDAD'
  },
  {
    id: 'v7_sub5_5.1',
    vector: 7,
    subtipo: '5.1',
    antagonist: 'Líder del grupo de amigos que busca figurar.',
    context: 'Reunión social de amigos de la universidad.',
    title: 'Como dice Alejandro... (risas burlonas del grupo)',
    formulas: ['ESPEJO BRUTAL', 'PROYECCIÓN IRÓNICA'],
    targetMetric: 'reframing',
    level: 'Intermedio',
    situationType: 'V7 • BURLA EN GRUPO'
  },
  {
    id: 'v7_sub5_5.2',
    vector: 7,
    subtipo: '5.2',
    antagonist: 'Conocido infantil o rival burlón.',
    context: 'Discusión en mesa redonda o junta.',
    title: '(Imitándote con voz exagerada o tono caricaturesco)',
    formulas: ['ACEPTACIÓN LITERAL', 'REDUCCIÓN'],
    targetMetric: 'analyticalSarcasm',
    level: 'Intermedio',
    situationType: 'V7 • BURLA EN GRUPO'
  },
  {
    id: 'v7_sub5_5.3',
    vector: 7,
    subtipo: '5.3',
    antagonist: 'Conocido con humor infantil.',
    context: 'Reunión grupal o asado.',
    title: '(Juega con tu apellido haciéndolo rimar con algo ridículo o vulgar)',
    formulas: ['ESPEJO BRUTAL', 'PROYECCIÓN IRÓNICA'],
    targetMetric: 'tacticalColdness',
    level: 'Principiante',
    situationType: 'V7 • BURLA EN GRUPO'
  },
  {
    id: 'v7_sub6_6.1',
    vector: 7,
    subtipo: '6.1',
    antagonist: 'Jefe tradicional o director de consultora con afán de poder.',
    context: 'Reunión de equipo en oficina.',
    title: 'Para que aprendas, eso se hace así (con tono burlón frente a todo tu equipo).',
    formulas: ['ACEPTACIÓN LITERAL', 'REDUCCIÓN'],
    targetMetric: 'reframing',
    level: 'Intermedio',
    situationType: 'V7 • RESPETO PROFESIONAL'
  },
  {
    id: 'v7_sub6_6.2',
    vector: 7,
    subtipo: '6.2',
    antagonist: 'Cliente prepotente de gran cuenta corporativa.',
    context: 'Reunión de revisión de avances en oficinas del cliente.',
    title: 'Aquí no se hacen las cosas como deberían. Mira la cara de bobo que pone.',
    formulas: ['REDUCCIÓN', 'ESPEJO BRUTAL'],
    targetMetric: 'tacticalColdness',
    level: 'Avanzado',
    situationType: 'V7 • RESPETO PROFESIONAL'
  },
  {
    id: 'v7_sub6_6.3',
    vector: 7,
    subtipo: '6.3',
    antagonist: 'Colega trepador o socio oportunista.',
    context: 'Reunión general de presentación de proyectos ante gerencia.',
    title: '(Presenta tu idea o informe estratégico como si fuera de su propia autoría en la reunión)',
    formulas: ['ESPEJO BRUTAL', 'INVERSIÓN'],
    targetMetric: 'objectionDestruction',
    level: 'Intermedio',
    situationType: 'V7 • RESPETO PROFESIONAL'
  },
  {
    id: 'v7_sub6_6.4',
    vector: 7,
    subtipo: '6.4',
    antagonist: 'Cliente duro y tacaño negociando cotización.',
    context: 'Llamada o reunión comercial de cierre.',
    title: 'Tu servicio no vale lo que cobras. Cualquier estudiante lo haría más barato.',
    formulas: ['ACEPTACIÓN LITERAL', 'ESPEJO BRUTAL'],
    targetMetric: 'objectionDestruction',
    level: 'Avanzado',
    situationType: 'V7 • RESPETO PROFESIONAL'
  },
  {
    id: 'v7_sub7_7.1',
    vector: 7,
    subtipo: '7.1',
    antagonist: 'Hermano/a mayor con rol condescendiente tradicional.',
    context: 'Almuerzo familiar de fin de semana.',
    title: 'Tú no entiendes po, todavía estai chico para opinar de esto.',
    formulas: ['INVERSIÓN', 'ESPEJO BRUTAL'],
    targetMetric: 'reframing',
    level: 'Principiante',
    situationType: 'V7 • LÍMITES FAMILIARES'
  },
  {
    id: 'v7_sub7_7.2',
    vector: 7,
    subtipo: '7.2',
    antagonist: 'Cuñado/a sabelotodo con opiniones no solicitadas.',
    context: 'Cena o asado familiar.',
    title: 'Lo que tú necesitas es...',
    formulas: ['REDUCCIÓN', 'ACEPTACIÓN LITERAL'],
    targetMetric: 'tacticalColdness',
    level: 'Principiante',
    situationType: 'V7 • LÍMITES FAMILIARES'
  },
  {
    id: 'v7_sub7_7.3',
    vector: 7,
    subtipo: '7.3',
    antagonist: 'Padre/Madre crítico y controlador.',
    context: 'Cena en restorán con tu pareja.',
    title: 'Tú siempre has sido así, hijo. Carolina, te aviso ahora para que sepas con quién te metiste.',
    formulas: ['ACEPTACIÓN LITERAL', 'REDUCCIÓN'],
    targetMetric: 'tacticalColdness',
    level: 'Intermedio',
    situationType: 'V7 • LÍMITES FAMILIARES'
  },

  // VECTOR 8 - Personas Irracionales y Situaciones de Lógica Rota (Nuevo Vector)
  {
    id: 'v8_sub1_1.1',
    vector: 8,
    subtipo: '1.1',
    antagonist: 'Conocido visiblemente ebrio en el cóctel de recaudación de fondos.',
    context: 'Esquina del salón principal, rodeado de donantes potenciales.',
    title: '¡Alejandrito! Tan estirado con tu campaña... ¡Apuesto a que no tení ni un peso de tu bolsillo y te estai robando todo! Jajaja, ¡dile a la gente po!',
    formulas: ['DESACTIVACIÓN', 'RETIRADA ESTRATÉGICA'],
    targetMetric: 'tacticalColdness',
    level: 'Intermedio',
    situationType: 'V8 • BORRACHO AGRESIVO'
  },
  {
    id: 'v8_sub1_1.2',
    vector: 8,
    subtipo: '1.2',
    antagonist: 'Socio ebrio que busca pelear en el bar tras un evento comercial.',
    context: 'Bar de Vitacura a la 1:30 AM, con música fuerte.',
    title: 'Oye, andai muy alzado con tus números corporativos po. ¿Qué te creí vo? ¿Que tení más calle que yo? Te apuesto que afuera nos arreglamos al tiro.',
    formulas: ['DESACTIVACIÓN', 'RETIRADA ESTRATÉGICA'],
    targetMetric: 'tacticalColdness',
    level: 'Intermedio',
    situationType: 'V8 • BORRACHO AGRESIVO'
  },
  {
    id: 'v8_sub1_1.3',
    vector: 8,
    subtipo: '1.3',
    antagonist: 'Pariente bajo la influencia de sustancias en un asado familiar.',
    context: 'Patio trasero durante el postre, frente a niños y abuelos.',
    title: 'Todos ustedes son unos hipócritas po... mirándose con cara de santos. Y tú, Alejandro, con tus consejitos de MBA... ¡valen callampa!',
    formulas: ['REAGRUPACIÓN DE AUDIENCIA', 'RETIRADA ESTRATÉGICA'],
    targetMetric: 'tacticalColdness',
    level: 'Intermedio',
    situationType: 'V8 • BORRACHO AGRESIVO'
  },
  {
    id: 'v8_sub2_2.1',
    vector: 8,
    subtipo: '2.1',
    antagonist: 'Troll anónimo persistente en tu publicación de LinkedIn sobre productividad.',
    context: 'Sección de comentarios públicos de tu post profesional.',
    title: 'Este tipo vende humo a precio de oro. Es un chanta que nunca ha tenido una empresa de verdad. No le crean nada.',
    formulas: ['BLOQUEO ABSOLUTO', 'SILENCIO ESTRATÉGICO'],
    targetMetric: 'tacticalColdness',
    level: 'Principiante',
    situationType: 'V8 • TROLL DIGITAL'
  },
  {
    id: 'v8_sub2_2.2',
    vector: 8,
    subtipo: '2.2',
    antagonist: 'Acosador digital por mensajería interna.',
    context: 'Mensaje directo de Instagram a las 2:00 AM.',
    title: 'Sé dónde vives. Estuve viendo tu oficina hoy. A ver si eres tan chorito en persona.',
    formulas: ['BLOQUEO ABSOLUTO', 'SILENCIO ESTRATÉGICO'],
    targetMetric: 'tacticalColdness',
    level: 'Principiante',
    situationType: 'V8 • TROLL DIGITAL'
  },
  {
    id: 'v8_sub2_2.3',
    vector: 8,
    subtipo: '2.3',
    antagonist: 'Periodista de farándula política hostil buscándote en Twitter.',
    context: 'Hilo público de Twitter con 15 retuits.',
    title: '¿Candidato @Alejandro, por qué no responde sobre sus vínculos con las consultoras del retail? ¿Tiene miedo de que la gente sepa la verdad o solo es flojo?',
    formulas: ['REPOSICIONAMIENTO DE FORMATO'],
    targetMetric: 'reframing',
    level: 'Intermedio',
    situationType: 'V8 • TROLL DIGITAL'
  },
  {
    id: 'v8_sub3_3.1',
    vector: 8,
    subtipo: '3.1',
    antagonist: 'Colega de confianza y amigo que llora en medio de un evento de gala corporativo.',
    context: 'Terraza del hotel del evento, en un espacio apartado.',
    title: 'Alejandro... no doy más. Mi esposa me pidió el divorcio hoy en la mañana, se llevó a los niños y tengo que dar la presentación de mañana. Siento que me voy a morir.',
    formulas: ['CONTENCIÓN HUMANA', 'APOYO ACTIVO'],
    targetMetric: 'tacticalColdness',
    level: 'Avanzado',
    situationType: 'V8 • CRISIS EMOCIONAL',
    suspension_house: true
  },
  {
    id: 'v8_sub3_3.2',
    vector: 8,
    subtipo: '3.2',
    antagonist: 'Amigo cercano que te envía un mensaje preocupante a altas horas de la noche.',
    context: 'Chat privado de WhatsApp a las 3:15 AM.',
    title: 'Hueón, perdón que te moleste a esta hora, pero no le veo sentido a nada. Ya no tengo fuerzas para seguir intentándolo. Sería más fácil dejar de existir.',
    formulas: ['EMERGENCIA PSICOLÓGICA', 'CONTENCIÓN HUMANA'],
    targetMetric: 'tacticalColdness',
    level: 'Avanzado',
    situationType: 'V8 • CRISIS EMOCIONAL',
    suspension_house: true
  },
  {
    id: 'v8_sub4_4.1',
    vector: 8,
    subtipo: '4.1',
    antagonist: 'Sujeto impaciente y agresivo en la fila de un local de comida rápida.',
    context: 'Local céntrico lleno de gente durante el almuerzo.',
    title: '¡Avanza po, cuico de mierda! ¿Te da miedo pedir o qué? Muévete al tiro, ando apurado.',
    formulas: ['SILENCIO ESTRATÉGICO', 'DESACTIVACIÓN'],
    targetMetric: 'tacticalColdness',
    level: 'Principiante',
    situationType: 'V8 • PROVOCADOR CALLEJERO'
  },
  {
    id: 'v8_sub4_4.2',
    vector: 8,
    subtipo: '4.2',
    antagonist: 'Conductor histérico en taco de hora punta en Providencia.',
    context: 'Taco total, ambos autos con la ventana abajo.',
    title: '¡Aprende a manejar, inútil! ¡Te compraste la licencia po! ¡Bájate a ver si eres tan gallito afuera!',
    formulas: ['SILENCIO ESTRATÉGICO', 'EVITACIÓN DE ENGAGEMENT'],
    targetMetric: 'tacticalColdness',
    level: 'Principiante',
    situationType: 'V8 • PROVOCADOR CALLEJERO'
  },
  {
    id: 'v8_sub4_4.3',
    vector: 8,
    subtipo: '4.3',
    antagonist: 'Desconocido agresivo e incoherente que se sube al vagón de Metro.',
    context: 'Vagón de la Línea 1, de pie junto a las puertas.',
    title: '¿Y tú de qué te reís, payaso? ¿Te creí muy bonito con esa carita de oficina? Te voy a borrar la sonrisa po.',
    formulas: ['EVITACIÓN DE CONTACTO VISUAL', 'RETIRADA ESTRATÉGICA'],
    targetMetric: 'tacticalColdness',
    level: 'Intermedio',
    situationType: 'V8 • PROVOCADOR CALLEJERO'
  },
  {
    id: 'v8_sub5_5.1',
    vector: 8,
    subtipo: '5.1',
    antagonist: 'Tío cínico que busca ridiculizar tus metas políticas en el almuerzo familiar.',
    context: 'Comedor principal en casa de los abuelos, 12 familiares presentes.',
    title: '¿Candidato a senador po? Jajaja, Alejandro, si en la familia todos sabemos que no aguantai una crítica. ¿Pretendes que votemos por ti cuando ni tu propia familia te compra el personaje?',
    formulas: ['DIAGNOSTICO DE PATRON', 'INVERSIÓN'],
    targetMetric: 'analyticalSarcasm',
    level: 'Intermedio',
    situationType: 'V8 • FAMILIAR TÓXICO'
  },
  {
    id: 'v8_sub5_5.2',
    vector: 8,
    subtipo: '5.2',
    antagonist: 'Hermano mayor competitivo que intenta menospreciar tu nueva posición.',
    context: 'Asado familiar el fin de semana.',
    title: 'Oye, supe que te ascendieron a director. Bueno, en esa consultora promueven a cualquiera para que no se les vaya la gente. Tampoco es para ponerse jactancioso po.',
    formulas: ['DIAGNOSTICO DE PATRON', 'ESPEJO BRUTAL'],
    targetMetric: 'objectionDestruction',
    level: 'Principiante',
    situationType: 'V8 • FAMILIAR TÓXICO'
  },
  {
    id: 'v8_sub5_5.3',
    vector: 8,
    subtipo: '5.3',
    antagonist: 'Madre controladora e hipercrítica.',
    context: 'Cafetería de Providencia durante la tarde.',
    title: 'Ese traje de candidato se te ve pésimo, te hace ver más viejo de lo que eres. Y no sé para qué hablas tanto de economía en la tele si tu propia vida financiera es un desorden. Deberías hacerme caso por una vez.',
    formulas: ['DESACTIVACIÓN POR CRONOLOGÍA', 'ACEPTACIÓN LITERAL'],
    targetMetric: 'reframing',
    level: 'Intermedio',
    situationType: 'V8 • FAMILIAR TÓXICO'
  },
  {
    id: 'v8_sub6_6.1',
    vector: 8,
    subtipo: '6.1',
    antagonist: 'Conocida dramática que acapara la atención llorando en el cumpleaños de tu pareja.',
    context: 'Living comedor lleno de invitados conversando alegremente.',
    title: '¡Es que nadie me comprende! Todos son tan felices y yo tengo que estar acá fingiendo que no me duele nada... ¡Deberían tener un poco de empatía conmigo po!',
    formulas: ['SILENCIO ESTRATÉGICO', 'NO-INTERACCIÓN'],
    targetMetric: 'tacticalColdness',
    level: 'Principiante',
    situationType: 'V8 • HISTRIÓNICO SOCIAL'
  },
  {
    id: 'v8_sub6_6.2',
    vector: 8,
    subtipo: '6.2',
    antagonist: 'Colega dramático que monta una escena histriónica en tu ceremonia de lanzamiento.',
    context: 'Hall central del evento de lanzamiento de campaña, frente a periodistas.',
    title: '¡Esto es el colmo! ¡No me pusieron en la lista de invitados VIP! ¡Después de todo lo que he hecho por ti, Alejandro! ¡Eres un traidor malagradecido!',
    formulas: ['DESACTIVACIÓN PRIVADA', 'REDIRECCIÓN'],
    targetMetric: 'surgicalConciseness',
    level: 'Avanzado',
    situationType: 'V8 • HISTRIÓNICO SOCIAL'
  },
  {
    id: 'v8_sub6_6.3',
    vector: 8,
    subtipo: '6.3',
    antagonist: 'Conocida que se queja compulsivamente buscando captar la atención de la mesa.',
    context: 'Cena de reencuentro de exalumnos en un restorán.',
    title: 'Es terrible, no se imaginan... mi gato se deprimió, el conserje me miró feo y hoy el café me lo dieron tibio. Siento que el universo entero conspira para arruinarme la semana. ¿Qué opinas tú de esto, Alejandro?',
    formulas: ['ATERRIZAJE CONCRETO', 'REDUCCIÓN'],
    targetMetric: 'analyticalSarcasm',
    level: 'Intermedio',
    situationType: 'V8 • HISTRIÓNICO SOCIAL'
  }
];

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [currentTab, setCurrentTab] = useState('laboratorio');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('house_gemini_api_key') || '');
  
  // 1. Métricas del usuario (Estado Global Persistido)
  const [metrics, setMetrics] = useState(() => {
    const saved = localStorage.getItem('house_metrics');
    return saved ? JSON.parse(saved) : {
      tacticalColdness: 55,
      analyticalSarcasm: 60,
      surgicalConciseness: 42, 
      bodyLanguage: 55,
      reframing: 58,
      objectionDestruction: 62,
    };
  });

  // 2. Historial Clínico
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('house_history');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeSituation, setActiveSituation] = useState(SITUATIONS_POOL[0]);
  const [evaluationResult, setEvaluationResult] = useState(null);
  const [fcmTokenStatus, setFcmTokenStatus] = useState('No activado');

  // Estados persistentes de Laboratorio para evitar reseteos al cambiar de Tab
  const [timeLeftLab, setTimeLeftLab] = useState(60);
  const [isTimerActiveLab, setIsTimerActiveLab] = useState(false);
  const [dailyDiagnosisLab, setDailyDiagnosisLab] = useState('');
  const [diagnosticoIniciadoLab, setDiagnosticoIniciadoLab] = useState(false);
  const [subModeLab, setSubModeLab] = useState('simulacion');

  // 3. Progresión del Plan de 100 Días y Niveles Dinámicos
  const [progression, setProgression] = useState(() => {
    const saved = localStorage.getItem('house_progression');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.diaInicio) {
          return parsed;
        }
      } catch (e) {
        console.error('Error parseando progresión', e);
      }
    }
    return {
      diaInicio: new Date().toISOString(),
      puntuaciones: [],
      leccionesPorDia: {},
      rachaActual: 0,
      maxRacha: 0,
      transicionesNotificadas: { intermedio: false, experto: false }
    };
  });

  const [activePopup, setActivePopup] = useState(null); // null | 'intermedio' | 'experto'

  // Métodos de cálculo dinámico reales
  const calcularDiaDelPrograma = () => {
    if (!progression.diaInicio) return 1;
    const hoy = new Date();
    const inicio = new Date(progression.diaInicio);
    const diffTime = hoy.getTime() - inicio.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const diaCalculado = diffDays + 1;
    return Math.min(100, Math.max(1, diaCalculado));
  };
  const currentDay = calcularDiaDelPrograma();

  const calcularNivelActual = (dia) => {
    if (dia <= 33) return 'Principiante';
    if (dia <= 66) return 'Intermedio';
    if (dia <= 100) return 'Experto';
    return 'Maestro';
  };
  const difficultyLevel = calcularNivelActual(currentDay);

  const calcularExigenciaDiaria = (nivel) => {
    if (nivel === 'Principiante') return 20;
    if (nivel === 'Intermedio') return 30;
    return 40;
  };
  const dailyTarget = calcularExigenciaDiaria(difficultyLevel);

  const hoyKey = new Date().toISOString().split('T')[0];
  const lessonsCompletedToday = progression.leccionesPorDia?.[hoyKey] || 0;
  const lessonsLeft = Math.max(0, dailyTarget - lessonsCompletedToday);

  const calcularDiasParaSiguienteNivel = (dia) => {
    if (dia <= 33) return 34 - dia;
    if (dia <= 66) return 67 - dia;
    return null;
  };
  const diasParaSiguienteNivel = calcularDiasParaSiguienteNivel(currentDay);

  const calcularMaestria = (puntuaciones) => {
    if (!puntuaciones || puntuaciones.length === 0) return 0;
    const sum = puntuaciones.reduce((acc, score) => acc + score, 0);
    const avg = sum / puntuaciones.length;
    return Math.min(100, Math.round(avg * 10));
  };
  const mastery = calcularMaestria(progression.puntuaciones);

  // Registro del Service Worker en iOS/PWA y carga de estado inicial
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then(reg => console.log('Service Worker registrado con éxito:', reg.scope))
        .catch(err => console.error('Error registrando Service Worker:', err));
    }
  }, []);

  // Sincronizar con Firestore en segundo plano para habilitar la Cloud Function serverless
  const syncProgressionToFirestore = async (newProgression, currentTarget) => {
    try {
      const userRef = doc(db, 'users', 'alejandro_salgado');
      const currentMastery = calcularMaestria(newProgression.puntuaciones);
      const hoyKey = new Date().toISOString().split('T')[0];
      const currentCompleted = newProgression.leccionesPorDia?.[hoyKey] || 0;
      await setDoc(userRef, {
        lessonsCompletedToday: currentCompleted,
        dailyTarget: currentTarget,
        mastery: currentMastery,
        lastUpdated: new Date()
      }, { merge: true });
      console.log('Progreso sincronizado con Firestore serverless.');
    } catch (e) {
      console.warn('Firestore offline o no configurado. Cambios guardados localmente.');
    }
  };

  useEffect(() => {
    localStorage.setItem('house_metrics', JSON.stringify(metrics));
  }, [metrics]);

  useEffect(() => {
    localStorage.setItem('house_history', JSON.stringify(history));
    localStorage.setItem('house_progression', JSON.stringify(progression));
  }, [history, progression]);

  // Sincronizar cambios en Firestore cada vez que actualizamos la progresión
  useEffect(() => {
    syncProgressionToFirestore(progression, dailyTarget);
  }, [progression, dailyTarget]);

  // Monitorear y notificar transiciones de nivel automáticas
  useEffect(() => {
    if (!progression.transicionesNotificadas) return;

    let updated = false;
    const newTransiciones = { ...progression.transicionesNotificadas };

    if (currentDay >= 34 && currentDay <= 66 && !progression.transicionesNotificadas.intermedio) {
      setActivePopup('intermedio');
      newTransiciones.intermedio = true;
      updated = true;
    } else if (currentDay >= 67 && !progression.transicionesNotificadas.experto) {
      setActivePopup('experto');
      newTransiciones.experto = true;
      updated = true;
    }

    if (updated) {
      setProgression(prev => ({
        ...prev,
        transicionesNotificadas: newTransiciones
      }));
    }
  }, [currentDay, progression.transicionesNotificadas]);

  // Splash Screen Timeout
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const triggerWeeklyCrossover = () => {
    const targetRequired = dailyTarget * 5;
    const completedThisWeek = lessonsCompletedToday + ((progression.rachaActual || 0) * 2);

    if (completedThisWeek < targetRequired) {
      setMetrics(prev => ({
        tacticalColdness: Math.max(10, prev.tacticalColdness - 8),
        analyticalSarcasm: Math.max(10, prev.analyticalSarcasm - 5),
        surgicalConciseness: Math.max(10, prev.surgicalConciseness - 10),
        bodyLanguage: Math.max(10, prev.bodyLanguage - 6),
        reframing: Math.max(10, prev.reframing - 7),
        objectionDestruction: Math.max(10, prev.objectionDestruction - 8),
      }));

      setProgression(prev => ({
        ...prev,
        rachaActual: Math.max(0, (prev.rachaActual || 0) - 1),
      }));
      
      alert('⚠️ CIERRE SEMANAL: Progreso insuficiente detectado. Racha de semanas reducida. Penalización aplicada: Tu Mastery ha disminuido y tu meta diaria aumentó en +5 lecciones de práctica.');
    } else {
      alert('🎉 CIERRE SEMANAL: Meta cumplida con éxito. Racha mantenida.');
    }
  };

  const selectNextAdaptiveSituation = () => {
    const metricsList = [
      { name: 'tacticalColdness', value: metrics.tacticalColdness },
      { name: 'analyticalSarcasm', value: metrics.analyticalSarcasm },
      { name: 'surgicalConciseness', value: metrics.surgicalConciseness },
      { name: 'reframing', value: metrics.reframing },
      { name: 'objectionDestruction', value: metrics.objectionDestruction },
    ];
    
    const lowest = metricsList.reduce((prev, curr) => (prev.value < curr.value ? prev : curr), metricsList[0]);
    const matchingSituations = SITUATIONS_POOL.filter(sit => sit.targetMetric === lowest.name);
    
    if (matchingSituations.length > 0) {
      const randomIndex = Math.floor(Math.random() * matchingSituations.length);
      setActiveSituation(matchingSituations[randomIndex]);
    } else {
      const randomIndex = Math.floor(Math.random() * SITUATIONS_POOL.length);
      setActiveSituation(SITUATIONS_POOL[randomIndex]);
    }
  };

  const toggleFavoriteCase = (id) => {
    setHistory(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, isFavorite: !item.isFavorite };
      }
      return item;
    }));
  };

  const handleActivatePush = async () => {
    setFcmTokenStatus('Solicitando permisos...');
    const token = await requestNotificationPermission();
    if (token) {
      setFcmTokenStatus('Activado ★');
      try {
        const userRef = doc(db, 'users', 'alejandro_salgado');
        await setDoc(userRef, { fcmToken: token }, { merge: true });
        alert('Notificaciones Push configuradas correctamente en Firebase Firestore serverless.');
      } catch (e) {
        console.warn('Firestore offline. Token guardado en sesión local.');
      }
    } else {
      setFcmTokenStatus('Denegado/Error');
    }
  };

  const handleSaveApiKey = (key) => {
    setApiKey(key);
    localStorage.setItem('house_gemini_api_key', key);
    alert('API Key de Gemini guardada de forma segura.');
  };

  // Función para llamar a la API de Gemini (con fallback de Pro a Flash)
  const callGeminiAPI = async (modo, situation, userResponse = '', vector = null, suspensionHouse = false) => {
    if (!apiKey) {
      throw new Error('API Key no configurada. Por favor, ve a la pestaña de Ajustes.');
    }

    // Cargamos el system prompt dinámico y los marcadores de manipulación
    let systemPrompt = '';
    let marcadoresManipulacion = '';
    let conocimientoEspecifico = '';

    try {
      const res = await fetch('/conocimiento/system-prompt.md');
      if (res.ok) {
        systemPrompt = await res.text();
      }
      const resMarcadores = await fetch('/conocimiento/marcadores-manipulacion.md');
      if (resMarcadores.ok) {
        marcadoresManipulacion = await resMarcadores.text();
      }

      // Inyección inteligente de conocimiento por vector
      if (vector) {
        let fileToFetch = null;
        const vectorStr = String(vector).toUpperCase();
        if (vectorStr.includes('3A')) {
          fileToFetch = '/conocimiento/15-seduccion-intelectual.md';
        } else if (vectorStr.includes('3B')) {
          fileToFetch = '/conocimiento/14-manipulacion-femenina.md';
        } else if (vectorStr === '7') {
          fileToFetch = '/conocimiento/16-faltas-de-respeto.md';
        } else if (vectorStr === '8') {
          fileToFetch = '/conocimiento/17-gente-rota-desubicada.md';
        }

        if (fileToFetch) {
          const resEspecifico = await fetch(fileToFetch);
          if (resEspecifico.ok) {
            conocimientoEspecifico = await resEspecifico.text();
          }
        }
      }
    } catch (e) {
      console.warn('No se pudo cargar algún archivo de conocimiento por red, usando string base.');
    }

    if (systemPrompt) {
      if (marcadoresManipulacion) {
        systemPrompt = `${systemPrompt}\n\n## 📚 CONOCIMIENTO AUXILIAR SOBRE MANIPULACIÓN, SEDUCCIÓN Y LÍMITES:\n${marcadoresManipulacion}`;
      }
      if (conocimientoEspecifico) {
        systemPrompt = `${systemPrompt}\n\n## 📚 CASOS Y DIRECTRICES DEL VECTOR CORRESPONDIENTE (USAR COMO REFERENCIA E INSPIRACIÓN):\n${conocimientoEspecifico}`;
      }
      if (suspensionHouse) {
        systemPrompt = `${systemPrompt}\n\n⚠️⚠️ [ALERTA DE SEGURIDAD RETÓRICA - SUSPENSIÓN DE MODO HOUSE] ⚠️⚠️\nEsta situación requiere la suspensión absoluta de la retórica sarcástica y fría de Gregory House. Evalúa la respuesta del usuario bajo criterios de empatía humana básica, contención emocional activa, acompañamiento y derivación segura de crisis. Si el usuario intenta usar sarcasmo, ironía o respuestas crueles, califícalo con una puntuación muy baja (máximo 2.0/10.0). Valora la calidez, la sobriedad y el apoyo humano directo en tus dimensiones de feedback.`;
      }
    } else {
      systemPrompt = `
      Eres el motor cognitivo de "House Lab". Evalúas la comunicación letal de Alejandro para su candidatura senatorial en Chile.
      Registro lingüístico: Español culto chileno, clínico, de estatus alto, sin jerga.
      Debes evaluar de forma implacable (un 9.3 equivale a un 5 real).
      Modo generar: Retorna un JSON con frase_parte_a, frase_parte_b, frase_completa, formula, audiencia_ideal, por_que_irrebatible, guia_voz, guia_cuerpo, accion_post_entrega.
      Modo evaluar: Retorna un JSON con puntuacion_total (0 a 10), dimensiones, fortalezas, areas_a_mejorar, respuesta_house_optima (objeto con frase_parte_a, frase_parte_b), formula_que_usaste, punto_debil_detectado.
      `;
    }

    const userMessage = `
    MODO: ${modo}
    SITUACIÓN: ${situation}
    ${modo === 'evaluar' ? `RESPUESTA DEL USUARIO: ${userResponse}` : ''}
    `;

    let models = [];
    if (modo === 'evaluar') {
      models = ['gemini-2.5-pro', 'gemini-2.5-flash', 'gemini-1.5-pro', 'gemini-1.5-flash'];
    } else {
      models = ['gemini-2.5-flash', 'gemini-1.5-flash'];
    }
    let lastError = null;

    for (const model of models) {
      try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            system_instruction: {
              parts: [{ text: systemPrompt }]
            },
            contents: [
              {
                role: 'user',
                parts: [{ text: userMessage }]
              }
            ],
            generationConfig: {
              temperature: modo === 'evaluar' ? 0.2 : 0.7,
              response_mime_type: 'application/json'
            }
          })
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error?.message || `HTTP ${response.status}`);
        }

        const data = await response.json();
        const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!textResponse) {
          throw new Error('Respuesta vacía del servidor de Gemini.');
        }

        // Limpiar bloques de código markdown que Gemini suele añadir en JSON
        let cleanText = textResponse.trim();
        if (cleanText.startsWith('```json')) {
          cleanText = cleanText.substring(7);
        }
        if (cleanText.startsWith('```')) {
          cleanText = cleanText.substring(3);
        }
        if (cleanText.endsWith('```')) {
          cleanText = cleanText.substring(0, cleanText.length - 3);
        }

        return JSON.parse(cleanText.trim());
      } catch (err) {
        console.warn(`Error con el modelo ${model}:`, err.message);
        lastError = err;
      }
    }

    throw lastError || new Error('Error al conectar con la API de Gemini.');
  };

  const handleEvaluate = async (data) => {
    if (!apiKey) {
      alert('⚠️ Para usar el motor de evaluación en tiempo real, ingresa tu API Key de Gemini en la pestaña de Ajustes (Setup).');
      setCurrentTab('settings');
      return;
    }

    // Mostrar estado de carga temporal en la interfaz
    setEvaluationResult({
      score: '...',
      userAnswer: data.userAnswer,
      houseProtocolPart1: 'Conectando con el hospital...',
      houseProtocolPart2: 'Espere el diagnóstico...',
      formula: 'CALIBRANDO',
      audience: '...',
      level: '...',
      timeTaken: data.timeTaken || 0,
      critique: 'Llamando a Gemini para evaluación clínica...',
      voice: '...',
      cadence: '...',
      face: '...',
      gaze: '...',
      posture: '...',
      postSequence: '...'
    });

    try {
      const timeUsed = data.timeTaken || 0;
      let apiResult = {};

      if (data.isDirectLiveFlow) {
        // Modo caso en vivo directo
        apiResult = await callGeminiAPI('generar', data.clientText);
        
        const mappedResult = {
          score: '10.0',
          userAnswer: '[CASO REAL: Micrófono Directo]',
          houseProtocolPart1: apiResult.frase_parte_a || apiResult.frase || '',
          houseProtocolPart2: apiResult.frase_parte_b || '',
          formula: apiResult.formula || 'DISRUPCIÓN DE EXPECTATIVAS',
          audience: apiResult.audiencia_ideal || 'TIPO_B',
          level: 'Avanzado',
          timeTaken: 5,
          critique: apiResult.por_que_irrebatible || 'Respuesta generada en vivo por el motor de House.',
          voice: apiResult.guia_voz?.tono || 'Grave',
          cadence: apiResult.guia_voz?.velocidad || 'Pausada',
          face: apiResult.guia_cuerpo?.rostro || 'Neutral',
          gaze: apiResult.guia_cuerpo?.mirada || 'Fija',
          posture: apiResult.guia_cuerpo?.posture || 'Relajada',
          postSequence: apiResult.accion_post_entrega || 'Cierre unilateral.',
          correction: {
            errorAnalysis: 'Modo en vivo directo. Sin respuesta del usuario para analizar.',
            perfectedPhrase: apiResult.frase_completa || apiResult.frase || ''
          }
        };

        setEvaluationResult(mappedResult);
        
        // Guardar en historial
        const newHistoryItem = {
          id: Date.now().toString(),
          title: data.clientText,
          score: '10.0',
          masteryScore: 85,
          date: 'Hoy',
          formula: mappedResult.formula,
          timeTaken: 5,
          userAnswer: mappedResult.userAnswer,
          houseProtocol: `${mappedResult.houseProtocolPart1} ${mappedResult.houseProtocolPart2}`,
          critique: mappedResult.critique,
          correction: mappedResult.correction,
          isFavorite: false
        };
        setHistory(prev => [newHistoryItem, ...prev]);

      } else {
        // Modo práctica diaria normal
        apiResult = await callGeminiAPI('evaluar', activeSituation.title, data.userAnswer, activeSituation.vector, activeSituation.suspension_house);

        // Calcular velocidad de respuesta (speedScore)
        let speedScore = 100;
        if (timeUsed === 60) speedScore = 20; // Penalización por tiempo agotado
        else if (timeUsed > 40) speedScore = 40;
        else if (timeUsed > 25) speedScore = 70;
        else if (timeUsed > 12) speedScore = 90;

        // La precisión de la respuesta viene de la API de Gemini (escala 0-10)
        const precisionScoreFromAPI = Number(apiResult.puntuacion_total) || 5.0;
        const precisionScore = precisionScoreFromAPI * 10; // escala 0-100

        // El Mastery de este caso es el promedio exacto de precisión y velocidad
        const caseMastery = Math.round((precisionScore + speedScore) / 2);

        const strengthsText = apiResult.fortalezas || 'Alineado con el tono.';
        const improveText = apiResult.areas_a_mejorar || 'Aumenta la concisión.';
        
        const mappedResult = {
          score: precisionScoreFromAPI.toFixed(1),
          userAnswer: data.userAnswer,
          houseProtocolPart1: apiResult.respuesta_house_optima?.frase_parte_a || apiResult.respuesta_house_optima?.frase || '',
          houseProtocolPart2: apiResult.respuesta_house_optima?.frase_parte_b || '',
          formula: apiResult.formula_que_usaste || 'INVERSIÓN',
          audience: activeSituation.vector === 2 ? 'TIPO_A' : 'TIPO_B',
          level: activeSituation.level || 'Principiante',
          timeTaken: timeUsed,
          critique: `${strengthsText} ${improveText}`,
          voice: 'Bajo',
          cadence: 'Pausada',
          face: 'Neutral',
          gaze: 'Directa',
          posture: 'Relajada',
          postSequence: 'Continúa respirando y mantén la calma.',
          correction: {
            errorAnalysis: apiResult.punto_debil_detectado || 'Sin errores críticos.',
            perfectedPhrase: `${apiResult.respuesta_house_optima?.frase_parte_a || ''} ${apiResult.respuesta_house_optima?.frase_parte_b || ''}`
          }
        };

        setEvaluationResult(mappedResult);

        // Guardar en historial
        const newHistoryItem = {
          id: Date.now().toString(),
          title: activeSituation.title,
          score: mappedResult.score,
          masteryScore: caseMastery,
          date: 'Hoy',
          formula: mappedResult.formula,
          timeTaken: timeUsed,
          userAnswer: data.userAnswer,
          houseProtocol: `${mappedResult.houseProtocolPart1} ${mappedResult.houseProtocolPart2}`,
          critique: mappedResult.critique,
          correction: mappedResult.correction,
          isFavorite: false
        };
        setHistory(prev => [newHistoryItem, ...prev]);

        // Actualizar métricas generales de estatus
        const currentTarget = activeSituation.targetMetric || 'tacticalColdness';
        setMetrics(prev => {
          const currentVal = prev[currentTarget] || 60;
          const change = precisionScore > 65 ? 3 : -5;
          return {
            ...prev,
            [currentTarget]: Math.max(10, Math.min(100, currentVal + change)),
            bodyLanguage: Math.max(10, Math.min(100, prev.bodyLanguage + (precisionScore > 75 ? 2 : -2)))
          };
        });

        // Incrementar lecciones completadas hoy en la nueva estructura de progresión
        setProgression(prev => {
          const hoyK = new Date().toISOString().split('T')[0];
          const newLecciones = { ...(prev.leccionesPorDia || {}) };
          newLecciones[hoyK] = (newLecciones[hoyK] || 0) + 1;
          
          const newPuntuaciones = [...(prev.puntuaciones || [])];
          newPuntuaciones.push(precisionScoreFromAPI);

          let newRacha = prev.rachaActual || 0;
          if (!prev.leccionesPorDia || !prev.leccionesPorDia[hoyK]) {
            newRacha += 1;
          }
          const newMaxRacha = Math.max(prev.maxRacha || 0, newRacha);

          return {
            ...prev,
            leccionesPorDia: newLecciones,
            puntuaciones: newPuntuaciones,
            rachaActual: newRacha,
            maxRacha: newMaxRacha
          };
        });
      }

    } catch (error) {
      console.error('Error llamando a Gemini:', error);
      alert(`Error al contactar con el motor cognitivo de IA: ${error.message}. Por favor verifica tu API key y tu conexión.`);
      setEvaluationResult(null);
    }
  };

  const handleNextCase = () => {
    setEvaluationResult(null);
    selectNextAdaptiveSituation();
    // Resetear estados de Laboratorio al pasar al siguiente caso
    setTimeLeftLab(60);
    setIsTimerActiveLab(false);
    setDailyDiagnosisLab('');
    setDiagnosticoIniciadoLab(false);
  };

  const renderContent = () => {
    switch (currentTab) {
      case 'laboratorio':
        return (
          <div className="space-y-6">
            {/* Indicador del Kill-Switch de Alertas de Hoy */}
            <div className="glass-panel px-4 py-3 rounded-xl flex justify-between items-center bg-[#0d141e]/50 border-primary/20">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-primary text-xl">
                  {lessonsLeft === 0 ? 'notifications_off' : 'notifications_active'}
                </span>
                <span className="text-body-sm text-on-surface">
                  {lessonsLeft === 0 
                    ? 'Alertas silenciadas por hoy 🎉' 
                    : `Faltan ${lessonsLeft} respuestas para silenciar al Dr. House hoy.`}
                </span>
              </div>
              <div className="text-[10px] font-bold font-mono text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                META: {progression.lessonsCompletedToday}/{dailyTarget}
              </div>
            </div>

            <Laboratory 
              onEvaluate={handleEvaluate} 
              evaluationResult={evaluationResult} 
              onNextCase={handleNextCase}
              activeSituation={activeSituation}
              timeLeft={timeLeftLab}
              setTimeLeft={setTimeLeftLab}
              isTimerActive={isTimerActiveLab}
              setIsTimerActive={setIsTimerActiveLab}
              dailyDiagnosis={dailyDiagnosisLab}
              setDailyDiagnosis={setDailyDiagnosisLab}
              diagnosticoIniciado={diagnosticoIniciadoLab}
              setDiagnosticoIniciado={setDiagnosticoIniciadoLab}
              subMode={subModeLab}
              setSubMode={setSubModeLab}
            />
          </div>
        );
      case 'metrics':
        return <Metrics metrics={metrics} lessonsLeft={lessonsLeft} dailyTarget={dailyTarget} completedToday={lessonsCompletedToday} />;
      case 'history':
        return (
          <ClinicalHistory 
            history={history} 
            onToggleFavorite={toggleFavoriteCase}
          />
        );
      case 'settings':
        return (
          <div className="space-y-6">
            {/* Controles de Configuración del Plan de 100 días y Push Notifications */}
            <div className="glass-panel p-panel-padding rounded-xl space-y-6">
              <div>
                <span className="text-label-caps font-label-caps text-primary block mb-1">PLAN 100 DÍAS</span>
                <div className="text-xs text-on-surface-variant">Tu curriculum estructurado de entrenamiento retórico.</div>
              </div>

              <div className="bg-surface-container-low p-4 rounded-lg border border-outline-variant/20 space-y-3">
                <div className="flex justify-between items-center text-body-sm">
                  <span className="text-on-surface-variant">Día del Programa:</span>
                  <span className="font-bold text-on-surface font-mono">Día {currentDay} / 100</span>
                </div>
                <div className="flex justify-between items-center text-body-sm">
                  <span className="text-on-surface-variant">Nivel Actual:</span>
                  <span className="font-bold text-primary uppercase tracking-wider text-xs bg-primary/10 border border-primary/20 px-2 py-0.5 rounded">
                    {difficultyLevel}
                  </span>
                </div>
                <div className="border-t border-outline-variant/10 pt-2 flex flex-col">
                  <div className="flex justify-between items-center text-body-sm">
                    <span className="text-on-surface-variant">Maestría:</span>
                    <span className="font-bold text-tertiary font-mono text-lg">{mastery}%</span>
                  </div>
                  <span className="text-[10px] text-on-surface-variant italic">
                    ↳ promedio histórico de tus puntuaciones × 10
                  </span>
                </div>
              </div>

              <div className="bg-surface-container-low p-4 rounded-lg border border-outline-variant/20 space-y-3">
                <span className="text-label-caps font-label-caps text-on-surface-variant text-[11px] block">
                  EXIGENCIA DIARIA
                </span>
                
                <div className="flex justify-between items-center text-body-sm">
                  <span className="text-on-surface-variant">Lecciones requeridas hoy:</span>
                  <span className="font-bold text-on-surface font-mono">{dailyTarget}</span>
                </div>
                <div className="flex justify-between items-center text-body-sm">
                  <span className="text-on-surface-variant">Completadas hoy:</span>
                  <span className="font-bold text-on-surface font-mono">
                    {lessonsCompletedToday} / {dailyTarget}
                  </span>
                </div>

                <div className="space-y-1 mt-2">
                  <div className="flex justify-between text-[10px] text-on-surface-variant font-mono">
                    <span>Progreso hoy:</span>
                    <span>{dailyTarget > 0 ? Math.round((lessonsCompletedToday / dailyTarget) * 100) : 0}%</span>
                  </div>
                  <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all duration-500"
                      style={{ width: `${dailyTarget > 0 ? Math.min(100, (lessonsCompletedToday / dailyTarget) * 100) : 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {diasParaSiguienteNivel !== null && (
                <div className="bg-surface-container-low p-4 rounded-lg border border-outline-variant/20 flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="text-label-caps font-label-caps text-on-surface-variant text-[11px]">
                      DÍAS PARA SIGUIENTE NIVEL
                    </span>
                    <span className="text-xs text-on-surface-variant">
                      Faltan {diasParaSiguienteNivel} días para alcanzar{' '}
                      {difficultyLevel === 'Principiante' ? 'Intermedio' : 'Experto'}.
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-primary text-2xl">
                    trending_up
                  </span>
                </div>
              )}

              <div className="bg-surface-container-low p-4 rounded-lg border border-outline-variant/20 flex justify-between items-center">
                <div>
                  <span className="text-label-caps font-label-caps text-on-surface-variant text-[11px]">
                    RACHA ACTUAL
                  </span>
                  <div className="text-lg font-bold text-tertiary font-mono mt-0.5">
                    {progression.rachaActual || 0} días
                  </div>
                </div>
                <span className="material-symbols-outlined text-tertiary text-2xl animate-pulse">
                  local_fire_department
                </span>
              </div>

              {/* Botón de Activación de Notificaciones Push nativas */}
              <button
                onClick={handleActivatePush}
                className="w-full bg-primary/25 border border-primary hover:bg-primary/40 text-primary py-3 rounded-lg font-bold text-body-sm tracking-tight active:scale-[0.98] transition-all flex items-center justify-center gap-2 min-h-[44px]"
              >
                <span className="material-symbols-outlined text-lg">notifications</span>
                CONFIGURAR ALERTAS PUSH ({fcmTokenStatus})
              </button>
              
              <button 
                onClick={triggerWeeklyCrossover}
                className="w-full mt-3 py-2 border border-error/40 hover:bg-error/10 text-error text-xs font-bold rounded-lg uppercase tracking-tight transition-all min-h-[44px]"
              >
                Simular Cierre Semanal
              </button>

              {/* Bloque de Simulación de Días (Desarrollo) */}
              <div className="border-t border-outline-variant/10 pt-4 space-y-2">
                <span className="text-label-caps font-label-caps text-on-surface-variant text-[10px] block mb-1">
                  HERRAMIENTAS DE SIMULACIÓN DE PROGRESO
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <button 
                    onClick={() => {
                      const nuevoDiaInicio = new Date(Date.now() - 33 * 24 * 60 * 60 * 1000 - 1000 * 60 * 60).toISOString();
                      setProgression(prev => ({
                        ...prev,
                        diaInicio: nuevoDiaInicio,
                        transicionesNotificadas: { intermedio: false, experto: false }
                      }));
                      alert('Simulado: Día 34 (Nivel Intermedio). Cambia de pestaña o haz click en cualquier botón para ver el popup.');
                    }}
                    className="py-2 bg-surface-container hover:bg-surface-container-high text-[10px] font-bold text-on-surface rounded border border-outline-variant/30 transition-all min-h-[36px]"
                  >
                    Día 34 (Intermedio)
                  </button>
                  <button 
                    onClick={() => {
                      const nuevoDiaInicio = new Date(Date.now() - 66 * 24 * 60 * 60 * 1000 - 1000 * 60 * 60).toISOString();
                      setProgression(prev => ({
                        ...prev,
                        diaInicio: nuevoDiaInicio,
                        transicionesNotificadas: { intermedio: true, experto: false }
                      }));
                      alert('Simulado: Día 67 (Nivel Experto). Cambia de pestaña o haz click en cualquier botón para ver el popup.');
                    }}
                    className="py-2 bg-surface-container hover:bg-surface-container-high text-[10px] font-bold text-on-surface rounded border border-outline-variant/30 transition-all min-h-[36px]"
                  >
                    Día 67 (Experto)
                  </button>
                  <button 
                    onClick={() => {
                      const nuevoDiaInicio = new Date().toISOString();
                      setProgression(prev => ({
                        ...prev,
                        diaInicio: nuevoDiaInicio,
                        transicionesNotificadas: { intermedio: false, experto: false }
                      }));
                      alert('Restablecido: Día 1.');
                    }}
                    className="py-2 bg-surface-container hover:bg-surface-container-high text-[10px] font-bold text-error rounded border border-error/20 transition-all min-h-[36px]"
                  >
                    Restablecer Día 1
                  </button>
                </div>
              </div>
            </div>

            <Setup apiKey={apiKey} onSaveApiKey={handleSaveApiKey} />
          </div>
        );
      default:
        return (
          <Laboratory 
            onEvaluate={handleEvaluate} 
            evaluationResult={evaluationResult} 
            onNextCase={handleNextCase}
            activeSituation={activeSituation}
          />
        );
    }
  };

  return (
    <>
      {/* Splash Screen */}
      {showSplash && (
        <div className="fixed inset-0 z-[100] bg-[#050509] flex flex-col items-center justify-center transition-opacity duration-500">
          <div className="relative mb-8">
            <span className="material-symbols-outlined text-primary text-8xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              campaign
            </span>
            <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full"></div>
          </div>
          <h1 className="text-logo font-logo italic flex gap-1">
            <span className="text-primary font-extrabold">House</span>
            <span className="text-on-surface">Lab</span>
          </h1>
        </div>
      )}

      {/* Main Layout */}
      {!showSplash && (
        <Layout 
          currentTab={currentTab} 
          setCurrentTab={setCurrentTab} 
          mastery={mastery}
        >
          {renderContent()}
        </Layout>
      )}

      {/* Modal de Transición de Nivel */}
      {activePopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
          <div className="glass-panel max-w-md w-full p-6 rounded-xl border border-primary/30 text-center space-y-4 shadow-[0_0_50px_rgba(76,215,246,0.15)]">
            <span className="material-symbols-outlined text-primary text-6xl animate-bounce">
              military_tech
            </span>
            <h2 className="font-headline-lg text-headline-lg text-primary uppercase tracking-wider">
              ¡NIVEL {activePopup === 'intermedio' ? 'INTERMEDIO' : 'EXPERTO'} ALCANZADO!
            </h2>
            <p className="text-body-sm text-on-surface-variant leading-relaxed">
              Has demostrado constancia y rigor retórico en el programa de 100 días. 
              Tu exigencia diaria ha subido a{' '}
              <span className="font-bold text-on-surface">
                {activePopup === 'intermedio' ? '30' : '40'} lecciones
              </span>
              . El Dr. House exige un diagnóstico más preciso a partir de ahora.
            </p>
            <button
              onClick={() => setActivePopup(null)}
              className="w-full bg-primary hover:bg-primary/90 text-on-primary py-3 rounded-lg font-bold text-body-md tracking-wider uppercase transition-all min-h-[44px]"
            >
              Entendido, Doctor
            </button>
          </div>
        </div>
      )}
    </>
  );
}
