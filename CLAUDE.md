# CLAUDE.md

Instrucciones para los agentes de IA que trabajan en este repositorio. Hoy lo desarrolla una sola persona; si se suma alguien, el código sigue con el mismo estilo.

La aplicación se llama **Kata**. Su interfaz usa la identidad visual de Kataribe (colores, tipografías e isotipo), descrita en `docs/contexto.md`.

## Metodología

Trabajamos con **Scrum** para organizarnos y **TDD** para las reglas de negocio, igual que en el proyecto `Tesis/club-estudiantes`.

- El contexto del producto está en `docs/contexto.md`.
- El Product Backlog está en `docs/historias-de-usuario.md` y cada historia es un issue del tablero.
- Cada historia es un **corte vertical**: atraviesa base de datos, API y pantalla, y al terminarla se puede mostrar funcionando.
- Cada historia tiene: descripción ("Como… quiero… para…"), estimación en días ideales, prioridad (número y MoSCoW), dependencias, pruebas de aceptación, reglas marcadas con **TDD** y una sección **"Fuera de esta historia"**.

## Antes de empezar

- Leé `docs/contexto.md` y `docs/modelo-de-dominio.md` (entidades y reglas).
- Trabajá sobre **una sola historia** por vez. Lo que dice "Fuera de esta historia" no se programa, aunque parezca fácil.
- Si detectás una mejora, un error en otra parte o algo que falta, no lo hagas de paso: proponé crear un issue con la etiqueta `sugerencia`.
- En las historias complejas (las marcadas con **Plan** en el backlog), primero escribí un plan de implementación para que el usuario lo revise y lo publique en el issue. Recién después se programa.
- El usuario es el navigator y está aprendiendo: pasos chicos y explicá lo que escribís. Si no lo entiende, no entra.

## Empezar o retomar una historia

Cuando el usuario diga **"voy a hacer la HU03"**:

1. Traé lo último de `dev`: `git switch dev` y `git pull`.
2. Buscá el issue con `gh issue list --search "HU03"` y leelo con `gh issue view <N>`.
3. Creá la rama desde `dev`: `feat/hu03-descripcion-corta` (`chore/` para historias técnicas).
4. Antes de escribir código, explicá qué pide la historia, sus pruebas de aceptación, qué reglas van con TDD y qué queda fuera. Después proponé un plan de pasos chicos y esperá el OK.
5. Recordale que mueva la historia a **In Progress** en el tablero.

Cuando diga **"seguimos con la HU03"**:

1. Verificá con `git status` que está en la rama de la historia y sin cambios sueltos.
2. Traé lo nuevo de `dev`: `git pull origin dev`.
3. Resumí qué está hecho (`git log dev..HEAD`) y qué falta según el plan, y proponé el próximo paso.

## Tests (TDD)

- **TDD solo en las reglas de negocio** que la historia marca con TDD: primero el test que falla, después el código mínimo que lo hace pasar y al final se refactoriza con los tests en verde.
- Esas reglas van como **funciones puras** en `<modulo>.rules.js` (sin base de datos ni framework).
- Los ABM simples no necesitan test previo, pero sí un test de integración del endpoint.
- Los tests van junto al código: `<modulo>.rules.test.js`, `<modulo>.router.test.js`.

## Stack

| Pieza | Tecnología |
|---|---|
| Interfaz | React + Vite, JavaScript, en `client/` |
| API | Express, JavaScript con ES modules, en `server/` |
| Base de datos | PostgreSQL en Neon, conectado desde el Marketplace de Vercel, con Prisma (`server/prisma/`) |
| Videos | Cloudflare R2. El navegador sube y descarga directo con URLs firmadas que genera la API; los videos nunca pasan por Express |
| Publicación en redes | Por etapas, detrás de un adaptador: manual en el MVP (la app avisa y el equipo la marca como publicada); después, YouTube con su API; con el primer cliente que pague, Metricool |
| Tests | Vitest + Supertest |
| Despliegue | Vercel Pro: Express corre como función y sirve la API en `/api`; React se sirve como sitio estático. Antes de compilar, el build aplica las migraciones pendientes (`prisma migrate deploy`) en la rama de Neon de ese despliegue y, solo en los previews, carga los datos de demostración (`seed:preview`, que necesita `SEED_CONTRASENA` en el entorno Preview de Vercel). Las publicaciones programadas se disparan con Vercel Cron Jobs |

Límites que condicionan el diseño:
- Cada pedido a una función de Vercel acepta como máximo 4,5 MB: por eso los videos van directo a R2.
- Las funciones no guardan estado entre pedidos: nada se escribe en el disco del servidor.

## Estructura de cada módulo

- `<modulo>.router.js`: rutas HTTP; valida la entrada y responde.
- `<modulo>.service.js`: casos de uso; usa Prisma.
- `<modulo>.rules.js`: reglas de negocio puras.

## Comandos

Se corren desde la raíz, con Node 24. El repositorio usa npm workspaces (`server` y `client`).

| Comando | Qué hace |
|---|---|
| `npm install` | Instala las dependencias de `client/` y `server/` y genera el cliente de Prisma |
| `npm run dev` | Levanta Express en `http://localhost:3000` y Vite en `http://localhost:5173`; Vite redirige `/api` a Express |
| `npm test` | Corre todos los tests con Vitest |
| `npm run build` | Genera el cliente de Prisma y compila React en `client/dist` |
| `npm run migrate:deploy --workspace server` | Aplica las migraciones pendientes en la base del `.env`, sin resetearla. Vercel lo corre en cada build |
| `npm run seed --workspace server` | Carga los datos de demostración en la base del `.env`; se puede correr varias veces. Necesita `SEED_CONTRASENA` |
| `npm run seed:preview --workspace server` | Paso del build de Vercel: corre el seed solo si `VERCEL_ENV` es `preview`; en los demás entornos avisa y no hace nada |

Para que `/api/health` encuentre la base en desarrollo, el `.env` de la raíz necesita `DATABASE_URL` (los valores están en Vercel, en las variables de entorno del proyecto). La política de CORS del bucket de R2 está en `docs/r2-cors.json`.

## Convenciones

- **Dominio en español**, igual que en el modelo: `cliente`, `proyecto`, `pieza`, `version`, `correccion`, `publicacion`. Sin tildes ni eñes en identificadores.
- **Términos técnicos en inglés**: `router`, `service`, `handler`, `middleware`.
- **Rutas de la API**: `/api/<plural en español>`, por ejemplo `/api/proyectos`, `/api/piezas`.
- **Archivos**: `camelCase.js` en el servidor; componentes de React en `PascalCase.jsx`.
- **Tiempos de video** en milisegundos enteros, nunca en punto flotante.
- **Fechas y horas** se guardan en UTC y se muestran en la zona horaria del usuario.
- **Datos calculados** (tipo de pieza, etiqueta de la versión, correcciones pendientes, estado de una publicación) se calculan, nunca se guardan. La lista completa está en la sección 3 de `docs/modelo-de-dominio.md`.
- **La versión vigente no es un dato calculado**: las versiones forman un árbol, donde no hay una sola "última versión", así que se marca a mano (`Pieza.versionVigente`).
- **Nada se borra**: baja lógica con fecha. Los archivos en R2 se borran solo con una tarea explícita.
- **Secretos** solo en `.env`, que nunca se sube. Toda variable nueva se agrega sin valor a `.env.example`. No leas ni edites el `.env`: si hace falta cambiarlo, pedíselo al usuario.

## Definición de Terminado

Una historia está terminada cuando:
- El código está en `dev` por pull request, revisado por el usuario.
- Pasan todos los tests, incluidos los de las reglas con TDD.
- Se cumplen todas sus pruebas de aceptación.
- Funciona en el entorno de preview de Vercel.

## Git y pull requests

- Nunca push a `dev` ni a `main`. Las historias entran a `dev` por pull request con **Squash and merge**.
- `dev` pasa a `main` solo en un PR de release, con **Create a merge commit**.
- Una historia = una rama = un PR. Rama: `tipo/hu03-descripcion-corta` (`feat/`, `fix/`, `docs/`, `chore/`).
- Commits con Conventional Commits, descripción en español, presente y minúsculas: `feat(piezas): agregar subida de version`.
- Título del PR en formato de commit con el ID de la historia; descripción con `.github/pull_request_template.md` y la línea `Closes #N`.
- PRs de menos de unas 400 líneas cambiadas.
- Antes del PR: traer `dev` y correr los tests.
