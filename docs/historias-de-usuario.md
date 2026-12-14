# Product Backlog — Kata

> Versión 1 (13/12/2026). Basada en `docs/contexto.md`, `docs/modelo-de-dominio.md` y el canvas de wireframes.

## Cómo leer este backlog

- Cada historia es un **corte vertical**: atraviesa base de datos, API y pantalla, y al terminarla se puede mostrar funcionando.
- **Estimación** en días ideales (una jornada sin interrupciones).
- **Prioridad**: número (mayor = más importante) y MoSCoW.
- **Etapa**: MVP o después del MVP.
- **Pantalla**: número del canvas de wireframes. Las pantallas C1 a C9 son las del cliente; usa las mismas que el equipo, limitadas por sus permisos.
- **TDD**: reglas de negocio que se escriben primero como test. Los números de regla son los de la sección 4 de `modelo-de-dominio.md`. Los ABM simples no requieren test previo, pero sí un test de integración del endpoint.
- **Fuera de esta historia**: lo que esa historia no incluye, aunque esté relacionado.
- **Plan**: las historias complejas publican su plan de implementación en el issue antes de programar.

---

## Resumen

| ID | Historia | Est. | Prioridad | Etapa | Depende de |
|---|---|---|---|---|---|
| HT01 | Repositorio, tablero y CLAUDE.md | 1 | 1000 Must | MVP | — |
| HT02 | Esqueleto desplegado de punta a punta | 3 | 990 Must | MVP | HT01 |
| HT03 | Esquema de base de datos y datos de prueba | 2 | 980 Must | MVP | HT02 |
| HT05 | Datos de demostración en los previews | 1 | 960 Must | MVP | HT03 |
| HU01 | Iniciar sesión según el rol | 3 | 950 Must | MVP | HT03 |
| HU02 | Gestionar clientes | 1 | 920 Must | MVP | HU01 |
| HU03 | Gestionar usuarios | 2 | 900 Must | MVP | HU02 |
| HU04 | Gestionar cuentas de redes | 1 | 880 Must | MVP | HU02 |
| HU05 | Gestionar proyectos y asignar equipo | 2 | 860 Must | MVP | HU03 |
| HU06 | Gestionar piezas | 2 | 840 Must | MVP | HU05 |
| HU07 | Subir una versión | 4 | 820 Must | MVP | HU06 |
| HU08 | Árbol de versiones y versión vigente | 3 | 800 Must | MVP | HU07 |
| HU09 | Ver y descargar una versión | 1 | 780 Must | MVP | HU07 |
| HU10 | Correcciones sobre un rango del video | 3 | 760 Must | MVP | HU09 |
| HU11 | Dibujar en una corrección | 3 | 750 Must | MVP | HU10 |
| HU12 | Aprobar una versión | 2 | 740 Must | MVP | HU10 |
| HU13 | Crear una publicación | 3 | 720 Must | MVP | HU04, HU12 |
| HU14 | Calendario semanal y mensual | 4 | 690 Must | MVP | HU13 |
| HU15 | Publicar a mano y marcar como publicada | 2 | 680 Must | MVP | HU14 |
| HT04 | Recorrido completo con los tres roles | 2 | 650 Must | MVP | todas las del MVP |
| HU16 | Mover una publicación en el calendario | 1 | 600 Should | MVP | HU14 |
| HU17 | Inicio del cliente | 2 | 560 Should | MVP | HU12 |
| HU18 | Calendario de un cliente | 1 | 540 Should | MVP | HU14 |
| HU19 | Usar una versión como pieza nueva | 1 | 520 Should | MVP | HU08 |
| HU20 | Publicar en YouTube con su API | 5 | 400 Should | Después del MVP | HU15 |
| HU21 | Publicar con Metricool | 5 | 300 Could | Con el primer cliente que pague | HU15 |
| HU22 | Árbol de versiones con nodos arrastrables | 2 | 200 Could | Después del MVP | HU08 |
| — | Chat o mensajes entre equipo y cliente | — | Won't | — | queda en WhatsApp o Slack |
| — | Métricas y dashboard de resultados | — | Won't | — | — |
| — | Facturación y cobros | — | Won't | — | — |
| — | Publicación directa en TikTok | — | Won't | — | la API no se habilita para herramientas internas de agencia; va por Metricool |
| — | Ingreso con enlace por email y avisos por email | — | Won't (por ahora) | — | requiere dominio propio |

**Totales**: Must 44 días · Should 10 (5 del MVP) · Could 7 · **Total 61 días**. El MVP son las Must más las Should del MVP: 49 días.

---

## Historias técnicas

### HT01 · Repositorio, tablero y CLAUDE.md
**Estimación**: 1 · **Prioridad**: 1000 Must

Crear el repositorio en GitHub con las ramas `main` y `dev`, la plantilla de pull request y el tablero de GitHub Projects con los campos Estimación, Prioridad y MoSCoW; cargar cada historia como issue.

**Terminado cuando**
- `dev` y `main` están protegidas: solo se entra por pull request.
- Cada historia de este documento es un issue del tablero, con la etiqueta de su etapa.
- `CLAUDE.md` refleja las decisiones del modelo (por ejemplo, que la versión vigente se marca a mano).
- Existe `.env.example` sin valores y `.env` está en `.gitignore`.

**Fuera de esta historia**: código de la aplicación (empieza en HT02).

### HT02 · Esqueleto desplegado de punta a punta
**Estimación**: 3 · **Prioridad**: 990 Must

Proyecto mínimo con `client/` (React + Vite) y `server/` (Express con ES modules), Prisma conectado a Neon desde el Marketplace de Vercel, Vitest + Supertest configurados y despliegue en Vercel: Express como función en `/api` y React como sitio estático. Crear el bucket de R2 con su CORS para que el navegador pueda subir y descargar directo.

**Terminado cuando**
- `GET /api/health` responde `200` en producción y consulta la base de datos.
- La página de React carga desde la URL de Vercel con el estilo de Kataribe (colores, tipografías e isotipo).
- Cada pull request genera un entorno de preview con su propia rama de base de datos.
- Un test de ejemplo corre con `npm test` desde la raíz.
- Los comandos de `CLAUDE.md` (`npm install`, `npm run dev`, `npm test`, `npm run build`) funcionan.

**Fuera de esta historia**: tablas del dominio (HT03), login (HU01) y subida de videos (HU07).

### HT03 · Esquema de base de datos y datos de prueba
**Estimación**: 2 · **Prioridad**: 980 Must

Pasar el modelo de dominio a `schema.prisma`, crear la primera migración y un *seed* con datos de demostración: un administrador, dos personas de equipo, dos clientes (uno de founders y uno de filmmaking) con sus usuarios y cuentas de redes, un lanzamiento con piezas, y un árbol de versiones como el del canvas (v1 → v2 → v3.1 → v4.1 y v2 → v3.2).

**Terminado cuando**
- La migración crea todas las tablas en Neon.
- El seed se puede correr de nuevo sin duplicar datos.
- Las contraseñas del seed se guardan con hash.
- Los tiempos están en milisegundos enteros y las fechas en UTC.

**Fuera de esta historia**: endpoints y pantallas; solo esquema, migración y datos de prueba. Los archivos de video del seed no se suben a R2: las versiones del seed apuntan a claves de ejemplo.

### HT04 · Recorrido completo con los tres roles
**Estimación**: 2 · **Prioridad**: 650 Must

Recorrer la app con un administrador, una persona de equipo y un cliente, de punta a punta: crear el cliente, el proyecto y la pieza, subir versiones, corregir, aprobar, crear la publicación y marcarla como publicada. Corregir los errores encontrados en el preview de Vercel.

**Fuera de esta historia**: funcionalidades nuevas; solo se corrigen errores de lo ya hecho.

### HT05 · Datos de demostración en los previews
**Estimación**: 1 · **Prioridad**: 960 Must · **Depende de**: HT03

Como equipo de desarrollo, quiero que cada preview de Vercel cargue solo los datos de demostración, para poder entrar con los usuarios de demo en cada pull request sin tocar la base a mano.

Cada preview recibe su propia rama de Neon. El build aplicaba las migraciones pero no corría el seed, así que la base quedaba sin usuarios y no se podía iniciar sesión.

**Terminado cuando**
- En el build de un preview, el log muestra que corrió el seed ("Seed listo.") y se puede entrar con `admin@kata.test`, `editora@kata.test`, `founder@kata.test` y `asistente@kata.test`.
- En producción y en desarrollo local, el paso nuevo avisa que se omite y no toca la base.
- Si en un preview falta `SEED_CONTRASENA`, el build falla con un mensaje claro.
- `CLAUDE.md` explica el paso nuevo y la variable `SEED_CONTRASENA` de Preview.

**TDD**: la decisión de correr o no el seed según `VERCEL_ENV` (solo `preview`), como función pura en `seed.rules.js`.

**Fuera de esta historia**: cargar el seed en producción, cambiar los datos del seed y cambiar la rama de origen de los previews en Neon.

---

## Historias de usuario

### HU01 · Iniciar sesión según el rol
**Como** usuario de Kata **quiero** entrar con mi email y mi contraseña **para** ver solo lo que me corresponde.
**Estimación**: 3 · **Prioridad**: 950 Must · **Depende de**: HT03 · **Pantalla**: login (sin boceto) y C9

**Slice**: tabla `usuario` · `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PATCH /api/auth/contrasena` · pantalla de login, cambio de contraseña y menú según el rol.

**Pruebas de aceptación**
- Email o contraseña incorrectos: muestra "Email o contraseña incorrectos" y no deja entrar.
- Usuario dado de baja: no puede entrar, con el mismo mensaje.
- Primer ingreso con contraseña provisoria: pide una contraseña nueva antes de seguir.
- Administrador: ve el menú completo (Calendario, Proyectos, Clientes y cuentas, Usuarios).
- Equipo: ve Calendario y Proyectos; no ve Clientes y cuentas ni Usuarios.
- Cliente: entra a su Inicio (C1) y no ve los menús de administración.
- Una ruta de administrador llamada con sesión de equipo o de cliente responde `403`.
- Sin sesión, cualquier ruta de `/api` salvo login y health responde `401`.

**TDD**: permisos por rol (regla 1): una función pura que dice si un rol puede hacer una acción.

**Fuera de esta historia**: crear usuarios y resetear contraseñas (HU03), ingreso con enlace por email y que alguien se registre solo. La visibilidad por proyecto (equipo asignado, cliente dueño) se completa en HU05.

### HU02 · Gestionar clientes
**Como** administrador **quiero** dar de alta, editar y dar de baja clientes **para** tener ordenados a los founders y a los clientes de filmmaking.
**Estimación**: 1 · **Prioridad**: 920 Must · **Depende de**: HU01 · **Pantalla**: 10a, 10b (encabezado)

**Slice**: tabla `cliente` · `GET/POST/PATCH /api/clientes` · lista de clientes (10a) y ficha (10b).

**Pruebas de aceptación**
- Cliente sin nombre o sin servicio: no guarda.
- La lista muestra nombre, servicio y fecha de alta.
- Cliente dado de baja: sale de la lista de activos y se puede ver con "Ver dados de baja".
- Solo el administrador ve y usa estas pantallas.

**TDD**: no aplica (ABM); test de integración de los endpoints.

**Fuera de esta historia**: usuarios del cliente (HU03), cuentas de redes (HU04) y proyectos (HU05).

### HU03 · Gestionar usuarios
**Como** administrador **quiero** crear usuarios con un rol, darles una contraseña provisoria, resetearla y darlos de baja **para** que cada persona entre con sus permisos.
**Estimación**: 2 · **Prioridad**: 900 Must · **Depende de**: HU02 · **Pantalla**: 10b (Usuarios del cliente) y menú Usuarios

**Slice**: tabla `usuario` · `GET/POST/PATCH /api/usuarios`, `POST /api/usuarios/:id/contrasena` · lista de usuarios y sección de la ficha del cliente.

**Pruebas de aceptación**
- Email repetido: muestra "Ya existe un usuario con ese email" y no guarda.
- Usuario con rol CLIENTE sin cliente: no guarda.
- Usuario con rol EQUIPO o ADMINISTRADOR con cliente: no guarda.
- Resetear la contraseña genera una provisoria nueva; al entrar, el usuario debe cambiarla.
- La contraseña nunca se guarda ni se devuelve en texto plano.
- Usuario dado de baja: no puede entrar y sale de la lista de activos.

**TDD**: no aplica (ABM); test de integración de los endpoints.

**Fuera de esta historia**: asignar equipo a proyectos (HU05) y envío de la contraseña por email (el administrador la pasa por WhatsApp).

### HU04 · Gestionar cuentas de redes
**Como** administrador **quiero** cargar las cuentas de redes de cada cliente **para** elegirlas al crear publicaciones.
**Estimación**: 1 · **Prioridad**: 880 Must · **Depende de**: HU02 · **Pantalla**: 10b (Cuentas de redes)

**Slice**: tabla `cuenta_red` · `GET/POST/PATCH /api/cuentas` · tabla de cuentas en la ficha del cliente.

**Pruebas de aceptación**
- Cuenta sin red o sin nombre: no guarda.
- Se marca si es espejo y si tiene duración ampliada; la pregunta cambia según la red: "¿Tiene X Premium?" en X, "¿Está verificada?" en YouTube; en Instagram y TikTok no aparece.
- La columna de conexión muestra "Publicación manual" mientras no haya servicio de publicación.
- Cuenta dada de baja: no se ofrece en publicaciones nuevas.

**TDD**: no aplica (ABM); test de integración de los endpoints.

**Fuera de esta historia**: conectar la cuenta con el servicio de publicación (HU20 y HU21).

### HU05 · Gestionar proyectos y asignar equipo
**Como** administrador **quiero** crear proyectos de un cliente y asignarles personas del equipo **para** que cada uno vea solo aquello en lo que trabaja.
**Estimación**: 2 · **Prioridad**: 860 Must · **Depende de**: HU03 · **Pantalla**: 03, 04, 05 (encabezado y "Equipo asignado")

**Slice**: tablas `proyecto`, `asignacion_proyecto` · `GET/POST/PATCH /api/proyectos`, `POST/DELETE /api/proyectos/:id/asignaciones` · explorador de clientes y proyectos.

**Pruebas de aceptación**
- Equipo y administrador crean y editan proyectos; solo el administrador asigna equipo.
- Una persona de equipo sin asignación no ve el proyecto, y su URL responde `404`.
- Un cliente ve solo los proyectos de su cliente.
- Quitar una asignación la cierra con fecha; el historial queda.
- Proyecto dado de baja: sale de la lista y se puede recuperar.

**TDD**: visibilidad de un proyecto según el rol, el cliente del usuario y sus asignaciones (parte de la regla 1).

**Fuera de esta historia**: piezas del proyecto (HU06) y la pestaña Calendario del cliente (HU18).

### HU06 · Gestionar piezas
**Como** persona del equipo **quiero** agregar, editar y dar de baja las piezas de un proyecto **para** organizar los videos de cada lanzamiento.
**Estimación**: 2 · **Prioridad**: 840 Must · **Depende de**: HU05 · **Pantalla**: 05

**Slice**: tabla `pieza` · `GET/POST/PATCH /api/piezas` · tabla de piezas del proyecto.

**Pruebas de aceptación**
- Pieza sin título: no guarda.
- Una pieza nueva aparece sin tipo y sin versiones.
- Dar de baja pide confirmación; la pieza se ve en "Ver borradas (N)" y se puede recuperar.
- El cliente ve las piezas de sus proyectos pero no ve los botones de agregar, editar ni borrar.

**TDD**: no aplica (ABM); test de integración de los endpoints.

**Fuera de esta historia**: subir videos, tipo y thumbnail (HU07); columnas de vigente, aprobada, correcciones y publicaciones (se completan en HU08, HU10, HU12 y HU13).

### HU07 · Subir una versión
**Como** persona del equipo **quiero** subir el video de una pieza **para** que el cliente lo pueda revisar y descargar.
**Estimación**: 4 · **Prioridad**: 820 Must · **Depende de**: HU06 · **Pantalla**: 06 ("+ Subir v1", "+ Subir versión")

**Slice**: tabla `version` · `POST /api/versiones/subida` (devuelve la URL firmada de R2), `POST /api/piezas/:id/versiones` · botón de subida con barra de progreso.

**Pruebas de aceptación**
- El video va del navegador a R2 con una URL firmada; no pasa por Express.
- Al subir, se guardan ancho, alto y duración en milisegundos enteros, leídos del video en el navegador, y una miniatura de un cuadro.
- La versión nueva sale de la vigente (la primera, sin padre) y pasa a ser la vigente.
- Se puede poner un nombre opcional a la versión.
- Al subir la v1, la pieza muestra su tipo: un video de 1080×1920 y 32 s es VERTICAL; uno de 1920×1080 y 12:30 es HORIZONTAL_LARGO; uno de 1920×1080 y 2:59 es HORIZONTAL_CORTO.
- Si la subida a R2 falla, no se crea la versión y se muestra "No se pudo subir el video. Probá de nuevo.".

**TDD**: tipo de pieza (regla 6), con los bordes 180000 ms y video cuadrado; versión vigente al subir (regla 7).

**Fuera de esta historia**: ramas y árbol (HU08), reproducir y descargar (HU09).

**Plan**: antes de programar, publicar el plan en el issue. Resolver la subida de archivos de más de 5 GB (subida en partes de R2) y cómo se genera la miniatura en el navegador.

### HU08 · Árbol de versiones y versión vigente
**Como** persona del equipo **quiero** ver las versiones de una pieza como un árbol, abrir una rama nueva desde cualquier versión y marcar cuál es la vigente **para** probar distintas opciones de edición sin perder ninguna.
**Estimación**: 3 · **Prioridad**: 800 Must · **Depende de**: HU07 · **Pantalla**: 06

**Slice**: `version.versionPadre`, `pieza.versionVigente` · `GET /api/piezas/:id/versiones`, `PATCH /api/piezas/:id` (vigente) · árbol ordenado solo, panel de la versión seleccionada.

**Pruebas de aceptación**
- "Subir versión desde aquí" crea una versión hija de la seleccionada.
- Las etiquetas del seed se ven como v1, v2, v3.1, v4.1 y v3.2; si la versión tiene nombre, se muestra "v3.2 · Corte con música nueva".
- Clic selecciona una versión; doble clic abre sus correcciones.
- "Marcar como vigente" cambia la vigente; hay una sola por pieza.
- El cliente ve el árbol pero no los botones de subir ni de marcar vigente.

**TDD**: etiqueta de versión (regla 5): v1 → v2 → v3 sin ramas; al aparecer una segunda hija, v3.1 y v3.2; los descendientes heredan el número de rama.

**Fuera de esta historia**: mover los nodos a mano (HU22) y "Usar como pieza nueva" (HU19).

**Plan**: antes de programar, publicar en el issue cómo se dibuja el árbol (posición calculada de cada nodo) sin librerías de grafos.

### HU09 · Ver y descargar una versión
**Como** cliente o persona del equipo **quiero** reproducir y descargar cualquier versión **para** revisarla o usar el archivo final.
**Estimación**: 1 · **Prioridad**: 780 Must · **Depende de**: HU07 · **Pantalla**: 06 ("Descargar"), 07

**Slice**: `GET /api/versiones/:id/descarga` (URL firmada de lectura) · reproductor de la pantalla 07 y botón Descargar.

**Pruebas de aceptación**
- El video se reproduce y se descarga directo desde R2 con una URL firmada que vence.
- Un cliente no puede pedir la URL de una versión de otro cliente: responde `404`.
- La descarga conserva el nombre original del archivo.

**TDD**: no aplica; test de integración del endpoint con permisos.

**Fuera de esta historia**: correcciones (HU10).

### HU10 · Correcciones sobre un rango del video
**Como** cliente o persona del equipo **quiero** dejar un comentario sobre un tramo del video **para** decir exactamente qué cambiar y dónde.
**Estimación**: 3 · **Prioridad**: 760 Must · **Depende de**: HU09 · **Pantalla**: 07, C6

**Slice**: tabla `correccion` · `GET/POST /api/versiones/:id/correcciones`, `PATCH /api/correcciones/:id` (resolver) · marcas de entrada y salida sobre el reproductor, lista de correcciones.

**Pruebas de aceptación**
- Se marca entrada y salida en el reproductor; un solo cuadro es entrada igual a salida.
- Al hacer clic en una corrección, el reproductor salta a su entrada.
- Corrección sin texto: no guarda.
- Equipo y administrador la marcan como resuelta; el cliente no ve ese botón.
- La lista muestra pendientes y resueltas, y la tabla de piezas muestra cuántas pendientes tiene la vigente.

**TDD**: rango de la corrección (regla 10): enteros, `0 ≤ inicio ≤ fin ≤ duración`; estado calculado de la corrección.

**Fuera de esta historia**: dibujo (HU11) y respuestas o hilos de conversación (la comunicación queda fuera de la app).

**Plan**: antes de programar, publicar en el issue cómo se pasa del tiempo del reproductor a milisegundos enteros y cómo se marca el rango.

### HU11 · Dibujar en una corrección
**Como** cliente o persona del equipo **quiero** dibujar a mano alzada sobre el video en una corrección **para** señalar justo la parte de la imagen que hay que cambiar.
**Estimación**: 3 · **Prioridad**: 750 Must · **Depende de**: HU10 · **Pantalla**: 08, C7

**Slice**: `correccion.dibujo` · `PATCH /api/correcciones/:id` · capa de dibujo sobre el reproductor.

**Pruebas de aceptación**
- El dibujo se ve durante todo el rango de la corrección y desaparece fuera de él.
- Se ve en el mismo lugar del cuadro aunque cambie el tamaño del reproductor (coordenadas de 0 a 1).
- Se puede borrar el último trazo antes de guardar.
- Una corrección tiene como máximo un dibujo.

**TDD**: no aplica; test de integración del endpoint con el formato del dibujo.

**Fuera de esta historia**: colores, formas y texto sobre el dibujo.

**Plan**: antes de programar, publicar en el issue el formato de los trazos y cómo se superpone el dibujo al video.

### HU12 · Aprobar una versión
**Como** cliente **quiero** aprobar la versión que me gusta **para** que sea la que se publique.
**Estimación**: 2 · **Prioridad**: 740 Must · **Depende de**: HU10 · **Pantalla**: C5, C6, C8

**Slice**: tabla `aprobacion` · `POST /api/versiones/:id/aprobacion` · botón Aprobar y aviso de la C8.

**Pruebas de aceptación**
- Solo un usuario cliente ve el botón Aprobar; con sesión de equipo, el endpoint responde `403`.
- Con correcciones pendientes, muestra "Esta versión tiene N correcciones sin resolver. ¿Aprobar igual?" y aprueba solo si confirma.
- Si ya había otra versión aprobada, esa queda como reemplazada y la nueva pasa a ser la aprobada; hay una sola por pieza.
- El árbol y la tabla de piezas muestran la versión aprobada.
- Las publicaciones de la pieza que esperaban aprobación pasan a PROGRAMADA, y las que no salieron toman la nueva versión aprobada.

**TDD**: una sola versión aprobada por pieza (regla 2) y aviso por correcciones pendientes (regla 3).

**Fuera de esta historia**: programar en un servicio de publicación (con el adaptador manual no hay nada que enviar; HU20 y HU21).

### HU13 · Crear una publicación
**Como** administrador, persona del equipo o cliente **quiero** crear una publicación eligiendo pieza, cuenta, formato, fecha y hora **para** planificar cuándo sale cada video.
**Estimación**: 3 · **Prioridad**: 720 Must · **Depende de**: HU04, HU12 · **Pantalla**: 09, C3

**Slice**: tabla `publicacion` · `POST /api/publicaciones`, `GET /api/publicaciones/formatos?pieza=&cuenta=` · formulario de nueva publicación.

**Pruebas de aceptación**
- Solo se ofrecen piezas con al menos una versión y cuentas del mismo cliente que la pieza.
- Un cliente solo ve sus piezas y sus cuentas.
- Los formatos ofrecidos dependen de la red y del video: en Instagram se elige "Reel en el feed y en Reels" o "Reel solo en Reels"; en YouTube la app informa Short o video normal; en TikTok y X hay uno solo.
- Un video de 3:30 no ofrece una cuenta de X sin duración ampliada; un video de 20 min no ofrece una cuenta de YouTube sin verificar.
- La fecha y hora se guardan en UTC y se muestran en la zona horaria del usuario.
- Sin versión aprobada, se guarda como ESPERANDO_APROBACION con el aviso de la pantalla 09.

**TDD**: formatos posibles (regla 9), con los límites de duración y `duracionAmpliada`; estado calculado de la publicación.

**Fuera de esta historia**: verla en el calendario (HU14), moverla (HU16) y publicarla (HU15).

### HU14 · Calendario semanal y mensual
**Como** persona del equipo o cliente **quiero** ver las publicaciones en un calendario **para** saber qué sale cada día.
**Estimación**: 4 · **Prioridad**: 690 Must · **Depende de**: HU13 · **Pantalla**: 01, 02, C2

**Slice**: `GET /api/publicaciones?desde=&hasta=` · vista semanal por hora con miniaturas, mini calendario y vista mensual.

**Pruebas de aceptación**
- La vista semanal ubica cada publicación en su día y hora local, con la miniatura de la pieza, la red y el estado.
- El mini calendario de la esquina lleva a la vista mensual, y desde ahí se vuelve a una semana.
- Cada usuario ve solo las publicaciones de lo que puede ver (cliente: las suyas; equipo: las de sus proyectos asignados).
- Las publicaciones canceladas no aparecen.

**TDD**: no aplica; el estado ya se probó en HU13. Test de integración del filtro por fechas y por permisos.

**Fuera de esta historia**: mover publicaciones (HU16) y el calendario de un solo cliente (HU18).

**Plan**: antes de programar, publicar en el issue cómo se arma la grilla semanal y el manejo de zonas horarias.

### HU15 · Publicar a mano y marcar como publicada
**Como** persona del equipo **quiero** que la app me avise cuándo publicar y poder marcar la publicación como hecha **para** no olvidarme de ninguna mientras no haya publicación automática.
**Estimación**: 2 · **Prioridad**: 680 Must · **Depende de**: HU14 · **Pantalla**: 01

**Slice**: `POST /api/publicaciones/:id/publicada` · aviso "Publicá esto" en el calendario, con descarga de la versión aprobada y el texto para copiar.

**Pruebas de aceptación**
- Pasada su fecha y hora, una publicación con versión aprobada aparece como POR_PUBLICAR con el aviso "Publicá esto".
- El aviso permite descargar la versión aprobada y copiar el texto.
- "Marcar como publicada" guarda la fecha y la versión que salió; después no cambia aunque cambie la aprobación.
- El módulo `publicacion` usa el puerto `programar / reprogramar / cancelar` con un adaptador manual.

**TDD**: no aplica (el estado ya se probó en HU13); test de integración del endpoint y del adaptador manual.

**Fuera de esta historia**: avisos por email (requieren dominio propio) y publicación automática (HU20 y HU21).

### HU16 · Mover una publicación en el calendario
**Como** persona del equipo o cliente **quiero** cambiar el día y la hora de una publicación desde el calendario **para** reacomodar la planificación rápido.
**Estimación**: 1 · **Prioridad**: 600 Should · **Depende de**: HU14 · **Pantalla**: 01

**Slice**: `PATCH /api/publicaciones/:id` · arrastrar en la vista semanal o editar fecha y hora.

**Pruebas de aceptación**
- Al mover una publicación programada, se reprograma con el adaptador (en el MVP, solo cambia la fecha).
- Una publicación ya publicada no se puede mover.
- Un cliente solo puede mover publicaciones de sus piezas.

**TDD**: no aplica; test de integración del endpoint.

**Fuera de esta historia**: reprogramar en un servicio externo (HU20 y HU21).

### HU17 · Inicio del cliente
**Como** cliente **quiero** ver al entrar mis lanzamientos y lo que tengo para revisar **para** saber qué me toca hacer.
**Estimación**: 2 · **Prioridad**: 560 Should · **Depende de**: HU12 · **Pantalla**: C1

**Slice**: `GET /api/inicio` · pantalla de inicio del cliente.

**Pruebas de aceptación**
- Muestra sus proyectos con la cantidad de piezas esperando su aprobación.
- Muestra las próximas publicaciones de la semana.
- No muestra nada de otros clientes.

**TDD**: no aplica; test de integración del endpoint.

**Fuera de esta historia**: notificaciones por email.

### HU18 · Calendario de un cliente
**Como** persona del equipo **quiero** ver el calendario de un solo cliente desde su ficha **para** planificar sus lanzamientos sin el ruido de los demás.
**Estimación**: 1 · **Prioridad**: 540 Should · **Depende de**: HU14 · **Pantalla**: 04b

**Slice**: `GET /api/publicaciones?cliente=` · pestañas Proyectos | Calendario en la pantalla del cliente.

**Pruebas de aceptación**
- Solo aparecen publicaciones de ese cliente, en vista semanal y mensual.
- "+ Publicación" desde ahí ofrece solo piezas de ese cliente.

**TDD**: no aplica; reutiliza el calendario de HU14.

**Fuera de esta historia**: cambios en el calendario general.

### HU19 · Usar una versión como pieza nueva
**Como** persona del equipo **quiero** crear una pieza nueva a partir de una versión existente **para** publicar una variante, por ejemplo en una cuenta espejo, sin volver a subir el archivo.
**Estimación**: 1 · **Prioridad**: 520 Should · **Depende de**: HU08 · **Pantalla**: 06 ("Usar como pieza nueva")

**Slice**: `POST /api/versiones/:id/pieza-nueva` · botón y diálogo con el título de la pieza nueva.

**Pruebas de aceptación**
- Se crea una pieza en el mismo proyecto cuya v1 usa el mismo archivo de R2, sin copiarlo.
- La v1 nueva arranca sin aprobar, aunque la versión de origen esté aprobada.
- La pieza original no cambia.

**TDD**: no aplica; test de integración del endpoint (la aprobación nunca se copia, regla 8).

**Fuera de esta historia**: enlazar las dos piezas entre sí.

### HU20 · Publicar en YouTube con su API
**Como** persona del equipo **quiero** que las publicaciones de YouTube salgan solas a su hora **para** no tener que subirlas a mano.
**Estimación**: 5 · **Prioridad**: 400 Should · **Etapa**: después del MVP · **Depende de**: HU15

**Slice**: `publicacion.titulo`, `cuenta_red.idEnServicio` · adaptador YouTube, conexión OAuth de la cuenta, Vercel Cron Job.

**Pruebas de aceptación**
- Una publicación programada de YouTube se sube sola a su hora como Short o video normal, según la regla 9.
- Al mover o cancelar la publicación, se reprograma o se cancela.
- Si la subida falla, queda FALLIDA con el error que devolvió YouTube.

**TDD**: a definir en el plan.

**Fuera de esta historia**: otras redes (HU21).

**Plan**: antes de programar, publicar en el issue: cuota de la API (100 subidas por día), verificación del proyecto de Google y vencimiento del token mientras la app está en modo prueba (7 días).

### HU21 · Publicar con Metricool
**Como** persona del equipo **quiero** que las publicaciones de todas las redes salgan solas por Metricool **para** publicar en Instagram, TikTok y X sin hacerlo a mano.
**Estimación**: 5 · **Prioridad**: 300 Could · **Etapa**: con el primer cliente que pague · **Depende de**: HU15

**Slice**: `cuenta_red.idEnServicio` · adaptador Metricool, "Enviar link de conexión" en la ficha del cliente.

**Pruebas de aceptación**
- El administrador envía el link de conexión y la cuenta pasa a "Conectada".
- Una publicación programada se crea en Metricool con el formato correcto y `autoPublish`.
- Al mover o cancelar la publicación, se actualiza en Metricool.

**TDD**: a definir en el plan.

**Fuera de esta historia**: métricas de las publicaciones.

**Plan**: antes de programar, publicar en el issue cómo darle a Metricool una URL de video que no venza (choca con las URLs firmadas de R2) y el costo del complemento para X.

### HU22 · Árbol de versiones con nodos arrastrables
**Como** persona del equipo **quiero** acomodar a mano los nodos del árbol de versiones **para** ordenarlo a mi gusto cuando tiene muchas ramas.
**Estimación**: 2 · **Prioridad**: 200 Could · **Etapa**: después del MVP · **Depende de**: HU08 · **Pantalla**: 06

**Slice**: `version.posicionX`, `version.posicionY` · árbol con React Flow.

**Pruebas de aceptación**
- Al soltar un nodo, su posición se guarda y se mantiene al volver.
- Las versiones sin posición guardada se ubican solas, como en HU08.

**TDD**: no aplica.

**Fuera de esta historia**: cambiar el padre de una versión arrastrándola.
