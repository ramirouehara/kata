# Plataforma de producción: contexto

> Documento de entrada del proyecto. Versión 1 · 08/12/2026.
> Surge del diseño del servicio de dirección creativa para founders (`Marca Personal/servicio-founders.md`).

## Qué es

Una aplicación web para ordenar el flujo de producción de video entre el equipo y cada cliente. Permite planificar en un calendario, entregar archivos, revisar versiones, marcar correcciones sobre el video y programar la publicación en redes.

## Para quién

- **Equipo:** director, filmmaker y editor.
- **Clientes:** founders del servicio de dirección creativa y clientes del negocio de filmmaking.
- **Escala:** pocos clientes a la vez (hasta unos 3 activos por mes). No está pensada para cientos de usuarios.

## Por qué

Hoy el trabajo queda repartido entre varias herramientas: Drive para los archivos, Notion para el calendario, WhatsApp o Slack para hablar, y herramientas aparte para revisar videos y programar publicaciones. La app junta lo que no es conversación en un solo lugar.

Tiene además un segundo objetivo: aprender programación con un proyecto real.

## Funciones del MVP

1. **Calendario:** cada pieza (video largo o vertical) ordenada por fecha de publicación, con su red y su cuenta. Vista de calendario, similar a la de Notion.
2. **Entrega de archivos:** el equipo sube los videos y el cliente los descarga directamente.
3. **Versiones:** cada pieza guarda sus versiones y se puede ver cualquiera de ellas.
4. **Correcciones sobre el video:**
   - comentarios anclados al segundo exacto;
   - dibujo a mano alzada sobre uno o varios cuadros seleccionados.
5. **Publicación programada:** el día y la hora del calendario, la pieza se publica en la red y la cuenta indicadas. En el MVP se publica a través de un servicio de publicación que ya tiene los permisos de cada red (por ejemplo, Metricool o Ayrshare), no con las APIs de cada red.

## Fuera del MVP

- **Comunicación:** se queda en la herramienta que ya usa cada cliente (WhatsApp o Slack). La app no tiene chat.
- **Publicación directa con las APIs de cada red:** requiere revisiones de cada plataforma que llevan semanas (a confirmar antes de encararlo): TikTok publica en modo privado mientras la app no está auditada, YouTube restringe a privado los videos subidos desde proyectos no verificados e Instagram pide revisión de Meta para publicar en cuentas de terceros.
- Métricas y dashboard de resultados.
- Banco de historias y documentos compartidos.
- Facturación y cobros.

## Conceptos del dominio (borrador)

| Concepto | Qué es |
|---|---|
| Cliente | Founder o empresa para la que se produce |
| Usuario | Persona que entra a la app, con rol de equipo o de cliente |
| Proyecto | Unidad de trabajo de un cliente; en el servicio para founders, un lanzamiento |
| Pieza | Un video dentro de un proyecto: largo o vertical |
| Versión | Cada archivo subido de una pieza; la última es la vigente |
| Corrección | Marca sobre una versión: segundo del video, texto, dibujo opcional y estado (pendiente o resuelta) |
| Publicación | Salida programada de una pieza: red, cuenta, fecha, hora y estado |

## Restricciones

- **Archivos pesados:** un video largo de hasta 30 minutos en buena calidad ocupa varios GB. Se guardan en un almacenamiento de objetos, no en la base de datos ni en el disco del servidor.
- **Pocos usuarios:** se prioriza que sea simple de mantener por una sola persona.

## Decisiones tomadas

- La comunicación queda fuera de la app.
- La publicación del MVP pasa por un servicio de terceros.
- Se construye ahora, sin esperar al primer cliente, porque sirve para los dos negocios y para aprender.
- Metodología: Scrum con TDD en las reglas de negocio, la misma del proyecto `Tesis/club-estudiantes`.
- Stack: React + Vite, Express, PostgreSQL con Prisma, Vitest + Supertest, despliegue en Vercel Pro (20 USD por mes). Detalle en `CLAUDE.md`.
- Publicación por etapas, detrás de un adaptador: en el MVP la publicación es manual (la app avisa a la fecha y hora y el equipo la marca como publicada); después, YouTube con su API directa (gratis); con el primer cliente que pague, Metricool plan Advanced para todas las redes, incluida TikTok, cuya API directa no está disponible para herramientas internas de agencia. Metricool no se cobra aparte al cliente.
- Videos en Cloudflare R2 (0,015 USD por GB al mes, descargas sin costo). Se guardan solo versiones y entregas; el material en bruto queda en discos propios.
- PostgreSQL en Neon, conectado desde el Marketplace de Vercel (reemplazo de Vercel Postgres). Trae pooler de conexiones, necesario porque Express corre como función, y ramas de base de datos para los entornos de preview. Se empieza con el plan gratuito; la facturación pasa por Vercel. Los límites del plan gratuito cambiaron varias veces: confirmarlos en el panel al crear la base.
- Ingreso con email y contraseña. El administrador crea cada usuario con una contraseña provisoria y la resetea si se olvida. El MVP no envía emails: el ingreso con enlace por email y los avisos por email quedan para cuando haya un dominio propio.
- Nombre de la app: **Kata**, dentro de la marca Kataribe Studio (nombre de marca todavía tentativo). La interfaz usa el estilo visual de la landing de Kataribe (`Marca Personal/assets/07-web/sitio/index.html`): colores de `04-colores/colores.css` y tipografías de `03-tipografias/`. Logo e ícono: el isotipo de Kataribe (`02-isotipo-e-icono/`).

## Preguntas abiertas

Ninguna por ahora.
