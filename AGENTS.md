# AGENTS.md — House Lab

## Sobre este proyecto

**House Lab** es una PWA mobile-first para entrenar el modelo de comunicación de Gregory House aplicado al Chile cotidiano. Sistema de entrenamiento en 100 días con módulos de generación, evaluación, modo en vivo (micrófono), análisis personal y biblioteca.

## Antes de programar NADA

Lee TODOS los archivos en `conocimiento/` en orden:

1. `01-identidad.md` — qué es el proyecto
2. `02-perfil-usuario.md` — quién es Alejandro
3. `03-audiencias-tipoA-tipoB.md` — las dos audiencias
4. `04-worldview-house.md` — axiomas y psicoanálisis
5. `05-mecanica-verbal.md` — cómo se construyen las frases
6. `06-las-6-formulas.md` — el arsenal retórico completo
7. `07-registro-linguistico.md` — qué SÍ y qué NO se puede decir
8. `08-guia-interpretacion.md` — kinesia, proxémica, dirección teatral
9. `09-banco-frases-base.md` — biblioteca canónica
10. `10-situaciones-diario.md` — situaciones por momento del día
11. `11-situaciones-por-nivel.md` — situaciones por dificultad
12. `12-plan-100-dias.md` — curriculum estructurado
13. `system-prompt.md` — prompt destilado para la API

Después de leerlos, presenta tu plan de construcción en 6-8 puntos numerados y espera mi OK antes de tocar código.

## Stack técnico definido

- **Frontend:** React + Vite (PWA con manifest.json + service worker)
- **Estilo:** CSS modules o Tailwind (decidir según `05-mecanica-verbal.md` aesthetic: oscuro, limpio, tipo Notion/Linear)
- **Backend ligero:** Cloudflare Workers (cuando sea necesario)
- **Base de datos:** Supabase (free tier) para banco de frases y métricas históricas
- **API de IA:** Gemini 2.5 Pro (free tier 1500 req/día)
- **Transcripción audio:** Web Speech API nativa del navegador (gratis, sin API key)
- **Hosting:** Cloudflare Pages (gratis, deploy automático desde GitHub)

## Módulos a construir (en este orden)

1. **Setup base:** estructura del proyecto Vite + React + PWA manifest
2. **Modo Setup:** pantalla de configuración inicial, ingreso de API key Gemini
3. **Modo Diario:** detección hora local + selección de situación + generación de respuesta
4. **Modo Entrenamiento:** situación → cronómetro 60/30/15s → respuesta usuario → evaluación
5. **Modo Biblioteca:** listado de frases guardadas, filtros por fórmula
6. **Modo Análisis:** dashboard de métricas con gráficos
7. **Modo En Vivo:** grabación micrófono + Web Speech API + generación
8. **PWA features:** offline support, instalable

## Skills relevantes activas en mi Antigravity

Estas son las skills que el agente debe usar conscientemente:

- `frontend-design` — diseño visual de la app
- `progressive-web-app` — convertir en PWA instalable
- `react-best-practices`, `react-patterns` — código React
- `tailwind-patterns` — si usamos Tailwind
- `form-cro` — formularios optimizados
- `supabase-automation` — backend de datos
- `cloudflare-workers-expert` — backend ligero
- `code-review-checklist` — antes de cada commit
- `lint-and-validate` — validación final
- `test-driven-development` — para lógica crítica
- `e2e-testing-patterns` — para flujos completos
- `theme-factory` — paleta oscura coherente

## Reglas de seguridad obligatorias

1. La API key de Gemini NO va al código. Va en variable de entorno y se ingresa por el usuario en Setup.
2. Las respuestas generadas NO se cachean en la URL ni en query params (privacidad).
3. Las frases del banco SÍ se guardan en Supabase pero solo el usuario las ve (Row Level Security).
4. No tracking de analytics de terceros (Google Analytics, etc).
5. Cookies: solo las funcionales, ningún tracking.

## Lo que el usuario NO quiere

- Suscripciones nuevas
- Apps complicadas de instalar
- Configuración manual de cosas técnicas
- Diseño genérico tipo "AI app 2026"
- Frases canónicas literales del banco como respuestas (debe generar nuevas con el patrón)

## Lo que el usuario SÍ quiere

- App que funcione en su iPhone 11 Pro Max
- Diseño oscuro, limpio, profesional (tipo Notion/Linear)
- Dictado por voz funcional
- Métricas visibles del progreso
- Instalable en pantalla de inicio
- Funcionamiento offline cuando sea posible
- Costo $0/mes (tier gratis de todo)

## Próximo paso

Cuando el usuario te pida "vamos a construir la app", lee los 13 archivos de `conocimiento/`, propón plan numerado de los 8 pasos de construcción, y espera OK.
