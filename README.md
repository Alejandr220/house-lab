# House Lab — Conocimiento curado

## Qué contiene este paquete

Este paquete contiene la **base de conocimiento completa** del proyecto House Lab destilada desde 4 PDFs fuente, lista para instalar en tu Mac.

### Estructura

```
house-lab/
├── AGENTS.md                                  Instrucciones para Antigravity
├── README.md                                  Este archivo
├── conocimiento/                              Material destilado (13 archivos)
│   ├── 01-identidad.md
│   ├── 02-perfil-usuario.md
│   ├── 03-audiencias-tipoA-tipoB.md
│   ├── 04-worldview-house.md
│   ├── 05-mecanica-verbal.md
│   ├── 06-las-6-formulas.md
│   ├── 07-registro-linguistico.md
│   ├── 08-guia-interpretacion.md
│   ├── 09-banco-frases-base.md
│   ├── 10-situaciones-diario.md
│   ├── 11-situaciones-por-nivel.md
│   ├── 12-plan-100-dias.md
│   └── system-prompt.md
└── fuentes-originales/                        Vacío - copia tus PDFs aquí
```

## Cómo instalarlo en tu Mac

### Paso 1: Mover el archivo descargado

El archivo descargado se llama `house-lab.tar.gz`. Lo encuentras en tu carpeta `Downloads`.

### Paso 2: Descomprimir en la ubicación correcta

Abre la Terminal y pega exactamente esto:

```bash
mkdir -p ~/Desktop/Proyectos/apps
cd ~/Desktop/Proyectos/apps
tar -xzf ~/Downloads/house-lab.tar.gz
```

Esto crea la carpeta `~/Desktop/Proyectos/apps/house-lab/` con todo el contenido.

### Paso 3: Verificar que todo está

```bash
ls -la ~/Desktop/Proyectos/apps/house-lab/
ls -la ~/Desktop/Proyectos/apps/house-lab/conocimiento/
```

Deberías ver:
- En `house-lab/`: AGENTS.md, README.md, carpetas `conocimiento/` y `fuentes-originales/`
- En `conocimiento/`: los 13 archivos `.md`

### Paso 4: Copiar tus PDFs originales como respaldo

```bash
cp ~/Downloads/Creacio_n_Perfil_Personaje_Dr__House.pdf ~/Desktop/Proyectos/apps/house-lab/fuentes-originales/
cp ~/Downloads/House_Lab_Intruccion.pdf ~/Desktop/Proyectos/apps/house-lab/fuentes-originales/
cp ~/Downloads/incorporar_los_ejemplos_siguinetes_y_buscar_simil___.pdf ~/Desktop/Proyectos/apps/house-lab/fuentes-originales/
cp ~/Downloads/Retorica_House.pdf ~/Desktop/Proyectos/apps/house-lab/fuentes-originales/
```

(Ajusta las rutas si los PDFs no están en Downloads.)

### Paso 5: Abrir el proyecto en Antigravity

```bash
open -a "Antigravity" ~/Desktop/Proyectos/apps/house-lab/
```

O desde Antigravity: File → Open Folder → seleccionar `house-lab/`.

## Qué sigue

Una vez abierto en Antigravity:

1. Inicia nueva conversación con **Claude Opus 4.6 (Thinking)** + modo **Plan**
2. Pega este primer mensaje:

> Hola. Acabo de abrir el proyecto House Lab. Por favor:
>
> 1. Lee el `AGENTS.md` de la raíz para entender qué es el proyecto
> 2. Lee TODOS los 13 archivos en `conocimiento/` en orden, antes de proponer cualquier cosa
> 3. Después, preséntame un plan de construcción en 6-8 puntos numerados
> 4. Espera mi OK antes de empezar a programar
>
> Recuerda mis reglas globales: español, stack simple, mobile-first, pide confirmación.

Y dejas que Antigravity haga lo suyo.

## Tamaño del paquete

- 13 archivos de conocimiento curado
- ~3,086 líneas de contenido en español
- ~100 KB total (texto plano)
- Cero binarios, cero código ejecutable

## Verificación de integridad

Si todo se descomprimió bien, este comando debe devolver `13`:

```bash
ls ~/Desktop/Proyectos/apps/house-lab/conocimiento/ | wc -l
```

Si te devuelve otro número, algo falló en la descompresión. Borra la carpeta y vuelve al Paso 2.

## Soporte

Si algún paso falla, comparte el mensaje de error con Claude para destrabarlo.
