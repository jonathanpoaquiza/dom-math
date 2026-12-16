# DoMath

DoMath es una calculadora matemática web para escribir operaciones y ejercicios, y recibir una explicación paso a paso en español. Incluye un editor matemático, teclado con herramientas de aritmética, álgebra, funciones, cálculo, estadística y matrices, gráficas cuando son útiles e historial temporal.

## Tecnologías

- Next.js 16 con App Router y TypeScript.
- React 19, Tailwind CSS 4 y Lucide React.
- MathLive para editar expresiones matemáticas.
- Google Gemini mediante el SDK oficial `@google/genai`.
- Zod para validar la respuesta generada por el modelo.

No se usa base de datos. El historial existe únicamente en memoria y se borra al recargar la página o cerrar la pestaña.

## Estructura principal

```text
src/
  app/
    api/solve/route.ts   # Endpoint que valida el ejercicio y llama a Gemini
    globals.css          # Estilos globales y diseño adaptable
    layout.tsx           # Layout raíz, fuentes y metadatos
    page.tsx             # Calculadora, teclado, historial y resultados
  components/
    graph-plot.tsx       # Gráficas de las soluciones
    math-content.tsx     # Renderizado de texto y LaTeX
    math-editor.tsx      # Editor matemático interactivo
  lib/prompts.ts         # Instrucciones que se envían al modelo
  types/exercise.ts      # Esquema Zod y tipo de respuesta
```

## Cómo funciona

1. La persona escribe una expresión o problema en el editor, o inserta notación usando las categorías del teclado matemático.
2. El navegador envía el texto como JSON a `POST /api/solve`. La clave de Gemini permanece en el servidor.
3. El servidor valida el enunciado y solicita una respuesta JSON a Gemini. El modelo predeterminado es `gemini-3.1-flash-lite`; `GEMINI_MODEL` permite configurar otro modelo compatible. Si el modelo principal falla por saturación o un error temporal del proveedor, se reintenta con `gemini-3.1-flash-lite`.
4. Zod valida la respuesta antes de devolverla. La interfaz muestra el procedimiento, la respuesta y, cuando aporta al ejercicio, una gráfica.
5. Se guardan hasta seis ejercicios en un historial temporal de la sesión.

## Requisitos

- Node.js 20.9 o posterior.
- npm.
- Una clave de Google AI Studio con acceso a un modelo Gemini.

## Ejecutar localmente

1. Clona el repositorio e instala las dependencias:

   ```bash
   git clone https://github.com/jonathanpoaquiza/doom-math.git
   cd doom-math
   npm install
   ```

2. Crea `.env.local` en la raíz y configura las variables del servidor:

   ```dotenv
   GEMINI_API_KEY=tu_clave_de_google_ai_studio
   GEMINI_MODEL=gemini-3.1-flash-lite
   ```

   `GEMINI_MODEL` es opcional. No uses el prefijo `NEXT_PUBLIC_` ni subas `.env.local` al repositorio.

3. Inicia el servidor y abre <http://localhost:3000>:

   ```bash
   npm run dev
   ```

## API y despliegue

El endpoint [route.ts](./src/app/api/solve/route.ts) acepta solicitudes JSON con un campo `exercise` de hasta 4000 caracteres. Devuelve una solución validada o un error explícito. Requiere `GEMINI_API_KEY`; `GEMINI_MODEL` es opcional y por defecto usa `gemini-3.1-flash-lite`.

En Vercel, configura esas variables en **Project Settings → Environment Variables** y vuelve a desplegar después de modificarlas. Mantén las claves fuera del código y del navegador.

## Comprobaciones

```bash
npm run lint
npm run build
```

`npm run build` compila la aplicación y comprueba TypeScript.
