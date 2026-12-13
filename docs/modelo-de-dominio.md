# Modelo de dominio — Kata

> Versión 1 (13/12/2026), acordada con el usuario. Basada en `docs/contexto.md`, el canvas de wireframes y las decisiones tomadas con el usuario entre el 08/12 y el 13/12/2026.

## 1. Diagrama de clases

```mermaid
classDiagram
    direction LR

    class Cliente {
        nombre
        servicio
        fechaAlta
        fechaBaja
    }

    class Usuario {
        nombre
        email
        contrasenaHash
        rol
        fechaBaja
    }

    class AsignacionProyecto {
        fechaAlta
        fechaBaja
    }

    class CuentaRed {
        red
        nombre
        esEspejo
        duracionAmpliada
        idEnServicio
        fechaBaja
    }

    class Proyecto {
        nombre
        fechaAlta
        fechaBaja
    }

    class Pieza {
        titulo
        fechaAlta
        fechaBaja
    }

    class Version {
        nombre
        claveArchivo
        claveMiniatura
        nombreArchivo
        tamanoBytes
        anchoPx
        altoPx
        duracionMs
        fechaSubida
    }

    class Aprobacion {
        fecha
        correccionesPendientes
        fechaReemplazo
    }

    class Correccion {
        tiempoInicioMs
        tiempoFinMs
        texto
        dibujo
        fechaAlta
        fechaResolucion
    }

    class Publicacion {
        fechaHora
        formato
        texto
        fechaPublicacion
        idEnServicio
        errorServicio
        fechaBaja
    }

    Cliente "1" -- "0..*" Usuario : tiene usuarios CLIENTE
    Cliente "1" -- "0..*" Proyecto : tiene
    Cliente "1" -- "0..*" CuentaRed : tiene
    Usuario "1" -- "0..*" AsignacionProyecto : EQUIPO asignado
    Proyecto "1" -- "0..*" AsignacionProyecto
    Proyecto "1" -- "0..*" Pieza : tiene
    Pieza "1" -- "0..*" Version : tiene
    Version "0..1" -- "0..*" Version : versionPadre
    Pieza "0..1" -- "0..1" Version : versionVigente
    Version "1" -- "0..*" Aprobacion : recibe
    Usuario "1" -- "0..*" Aprobacion : aprueba
    Version "1" -- "0..*" Correccion : tiene
    Usuario "1" -- "0..*" Correccion : escribe / resuelve
    Usuario "1" -- "0..*" Version : sube
    Pieza "1" -- "0..*" Publicacion : sale en
    CuentaRed "1" -- "0..*" Publicacion : se publica en
    Version "0..1" -- "0..*" Publicacion : versionPublicada
```

## 2. Entidades

### Clientes y acceso

| Entidad | Qué representa | Notas |
|---|---|---|
| **Cliente** | Founder o empresa para la que se produce. | `servicio`: FOUNDERS (servicio de dirección creativa) o FILMMAKING. |
| **Usuario** | Persona que entra a la app. | `rol`: ADMINISTRADOR (ve todo), EQUIPO (editor, filmmaker) o CLIENTE. Un usuario CLIENTE está atado a un único Cliente; un cliente puede tener varios usuarios (por ejemplo, el founder y su asistente). Entra con `email` y contraseña; se guarda solo el hash (`contrasenaHash`), nunca la contraseña. Solo pueden entrar los usuarios que creó el administrador: les da una contraseña provisoria que cambian al entrar, y si la olvidan, el administrador la resetea. |
| **AsignacionProyecto** | Qué usuario de EQUIPO trabaja en qué proyecto. | La crea solo el administrador. Sin asignación, el equipo no ve el proyecto. Se guarda con fechas porque el equipo cambia de proyecto a proyecto. |
| **CuentaRed** | Una cuenta de un cliente en una red. | `red`: YOUTUBE, INSTAGRAM, TIKTOK o X. `nombre`: por ejemplo "@founder". `esEspejo`: cuenta secundaria del mismo founder que publica variantes. `duracionAmpliada`: si la cuenta puede subir videos más largos que el límite común de su red; en X significa que tiene Premium y en YouTube que está verificada con el teléfono. No se usa en Instagram ni en TikTok (regla 9). `idEnServicio`: identificador de la cuenta en el servicio de publicación; vacío en el MVP, que publica a mano. |

### Producción

| Entidad | Qué representa | Notas |
|---|---|---|
| **Proyecto** | Unidad de trabajo de un cliente. | En el servicio para founders, un lanzamiento. |
| **Pieza** | Un video dentro de un proyecto. | Tiene un `titulo` (por ejemplo "V01 · Gancho del día a día"). Su tipo se calcula (ver sección 3). Guarda cuál es su `versionVigente`, que se marca a mano. Se puede editar y dar de baja; las bajas se ven en "Ver borradas" y se pueden recuperar. |
| **Version** | Cada archivo subido de una pieza. | Forma un **árbol**: `versionPadre` apunta a la versión de la que sale; la v1 no tiene padre. Una rama es otra opción de edición. `nombre`: opcional, lo pone quien sube la versión (por ejemplo "Corte con música nueva"); la app la identifica igual por su etiqueta calculada. `claveArchivo` y `claveMiniatura` son las claves en R2. Ancho, alto y duración se leen del video al subirlo. |
| **Aprobacion** | El cliente aprueba una versión concreta. | Una pieza tiene **una sola** aprobación vigente: la que no tiene `fechaReemplazo`. Al aprobar otra versión, la anterior recibe `fechaReemplazo` y queda como historial. `correccionesPendientes` guarda cuántas había sin resolver al aprobar (el aviso previo). |
| **Correccion** | Marca sobre un **rango** de una versión. | `tiempoInicioMs` y `tiempoFinMs` en milisegundos enteros, como el rango de render de DaVinci; un solo cuadro es entrada igual a salida. El comentario y el dibujo valen para todo el rango. `dibujo`: un solo dibujo opcional por corrección, guardado como trazos con coordenadas relativas al cuadro (0 a 1), para que se vea igual a cualquier tamaño del reproductor. |

### Publicación

| Entidad | Qué representa | Notas |
|---|---|---|
| **Publicacion** | Salida de una pieza en una cuenta, en una fecha y hora. | `fechaHora` en UTC. `formato`: ver regla 9. `texto`: el texto que acompaña al video. `versionPublicada` y `fechaPublicacion` se llenan cuando sale, y quedan como historia. `idEnServicio` y `errorServicio` los devuelve el servicio de publicación (vacíos en el MVP). Se cancela con baja lógica. |

### Adaptador de publicación

El módulo `publicacion` no habla directamente con ninguna red. Usa un **puerto** con tres operaciones: `programar(publicacion)`, `reprogramar(publicacion)` y `cancelar(publicacion)`. Cada etapa del producto enchufa un adaptador distinto, sin tocar el resto:

| Etapa | Adaptador | Qué hace |
|---|---|---|
| MVP | **Manual** | A la fecha y hora, la app muestra el aviso "publicá esto" en el calendario y en el inicio (sin email en el MVP), y el equipo la marca como publicada a mano. Costo cero. |
| Después del MVP | **YouTube** | Sube con la API de YouTube. Suma a Publicacion un `titulo` (obligatorio en YouTube). |
| Con el primer cliente que pague | **Metricool** | Publica en todas las redes con el plan Advanced. Requiere una URL de video que no venza (ver contexto.md). |

Las publicaciones que llegan a su hora se detectan con un Vercel Cron Job.

## 3. Datos calculados (no se guardan)

Estos valores **se calculan** a partir de otros datos. Si se guardaran, quedarían desactualizados.

- **Tipo de pieza** (regla 6): sale de la v1 (la versión sin padre). Sin versiones, la pieza no tiene tipo.
- **Etiqueta de la versión** (v1, v2, v3.1, v3.2, v4.1): sale de la posición en el árbol (regla 5). Se muestra junto al `nombre`, si lo tiene: "v3.2 · Corte con música nueva".
- **Versión aprobada** de la pieza: la de la Aprobacion sin `fechaReemplazo`.
- **Estado de una corrección**: PENDIENTE si no tiene `fechaResolucion`; RESUELTA si la tiene.
- **Correcciones pendientes** de una versión o de una pieza.
- **Estado de una publicación**:
  - CANCELADA: tiene `fechaBaja`.
  - PUBLICADA: tiene `fechaPublicacion`.
  - FALLIDA: tiene `errorServicio`.
  - ESPERANDO_APROBACION: la pieza no tiene versión aprobada.
  - POR_PUBLICAR: tiene versión aprobada, ya pasó su `fechaHora` y nadie la marcó (adaptador manual).
  - PROGRAMADA: tiene versión aprobada y su `fechaHora` es futura.
- **Cuenta conectada** al servicio de publicación: tiene `idEnServicio`.
- **Formatos posibles** de una publicación (regla 9).

**Diferencia con `CLAUDE.md`**: la **versión vigente** NO es un dato calculado. En un árbol no hay una sola "última versión", así que se marca a mano (`Pieza.versionVigente`). Hay que actualizar la convención de `CLAUDE.md`, que hoy la lista entre los datos calculados.

## 4. Reglas de negocio

Las marcadas con **TDD** van como funciones puras en `<modulo>.rules.js`, con su test primero.

1. **Permisos por rol** (**TDD**):

   | Acción | Cliente | Equipo | Administrador |
   |---|---|---|---|
   | Ver proyectos, piezas, árbol y correcciones | Solo los suyos | Solo los asignados | Todo |
   | Descargar versiones | Sí | Sí | Sí |
   | Comentar y dibujar correcciones | Sí | Sí | Sí |
   | Marcar una corrección como resuelta | No | Sí | Sí |
   | Aprobar una versión | **Sí (solo él)** | No | No |
   | Crear publicaciones y moverlas en el calendario | De sus piezas | Sí | Sí |
   | Subir versiones y marcar la vigente | No | Sí | Sí |
   | Crear, editar o dar de baja piezas y proyectos | No | Sí | Sí |
   | Clientes, cuentas de redes, usuarios y asignaciones | No | No | Sí |

2. **Una sola versión aprobada por pieza**. Si el cliente aprueba la v4.1 y la v3.2 ya estaba aprobada, la aprobación pasa a la v4.1.
3. **Aprobar con correcciones pendientes** se permite, con un aviso previo: "Esta versión tiene N correcciones sin resolver. ¿Aprobar igual?".
4. **Al aprobar** (o al cambiar la aprobación), las publicaciones de esa pieza que todavía no salieron toman la nueva versión aprobada y se programan, o se reprograman, solas. Las ya publicadas no cambian.
5. **Etiqueta de versión** (**TDD**). Además del `nombre` libre que le pone el usuario, la app numera cada versión sola: el número es la profundidad en el árbol (v1, v2, v3…). Mientras no haya ramas, no lleva sufijo. Cuando una versión tiene más de una hija, cada rama recibe un número por orden de creación (.1, .2) y sus descendientes lo heredan: v3.1 → v4.1.
6. **Tipo de pieza** (**TDD**), a partir de la v1:
   - VERTICAL: más alta que ancha.
   - Si no es vertical (16:9, 4:3, cuadrada): HORIZONTAL_CORTO si dura menos de 180000 ms; HORIZONTAL_LARGO si dura 180000 ms o más.
   - Sin video: sin tipo. No se edita a mano.
7. **Versión vigente**: una por pieza. Al subir una versión nueva, pasa a ser la vigente sola; después se puede cambiar a mano con "Marcar como vigente".
8. **Usar como pieza nueva**: crea otra Pieza en el mismo proyecto cuya v1 apunta al mismo archivo de R2 (no se duplica). La aprobación nunca se copia: la v1 nueva arranca sin aprobar.
9. **Formatos posibles** (**TDD**), según la red y el video (ancho, alto y duración):
   - YouTube: no se elige. Short si es vertical o cuadrado y dura hasta 180000 ms; si no, video normal. Se recalcula si cambia la versión aprobada. Sin `duracionAmpliada` (cuenta sin verificar), hasta 900000 ms (15 min); con ella, hasta 12 horas.
   - Instagram: siempre Reel. Se elige si aparece también en el feed del perfil o solo en la pestaña Reels.
   - TikTok: un único formato.
   - X: un único formato. Sin `duracionAmpliada` (sin Premium), hasta 140000 ms; con ella, sin límite práctico para nuestras piezas (X permite horas).
   - Si el video supera el límite de la cuenta, esa cuenta no se ofrece al crear la publicación.
10. **Corrección por rango** (**TDD**): `tiempoInicioMs` y `tiempoFinMs` son enteros, `0 ≤ inicio ≤ fin ≤ duracionMs` de la versión.
11. Una publicación se crea solo si la pieza tiene al menos una versión, y la cuenta debe ser del mismo cliente que la pieza.
12. Programar una publicación exige versión aprobada. Sin ella queda en el calendario como ESPERANDO_APROBACION.
13. Mover una publicación ya programada la reprograma en el servicio de publicación.
14. **Nada se borra**: clientes, usuarios, cuentas, proyectos, piezas y publicaciones se dan de baja con fecha. Un archivo de R2 puede estar en varias versiones (regla 8); solo se borra con una tarea explícita.
15. Fechas y horas se guardan en UTC y se muestran en la zona horaria del usuario.

## 5. Cambios respecto del borrador de `contexto.md`

| Antes | Ahora | Por qué |
|---|---|---|
| Usuario con rol "equipo o cliente" | Tres roles + **AsignacionProyecto** | El administrador ve todo; el equipo cambia de proyecto a proyecto y ve solo los asignados. |
| Red y cuenta como texto dentro de Publicación | Entidad **CuentaRed** | Un cliente tiene varias cuentas por red (principal y espejo), y el servicio de publicación necesita su identificador. |
| Pieza "largo o vertical" | Tipo **calculado**: VERTICAL, HORIZONTAL_CORTO o HORIZONTAL_LARGO | Se detecta del video; cargarlo a mano lo volvería inconsistente. |
| Versiones en fila; "la última es la vigente" | **Árbol** con `versionPadre`; vigente marcada a mano | Una rama es otra opción de edición; en un árbol no hay una sola última. |
| Sin aprobación | Entidad **Aprobacion**, una vigente por pieza | Solo se publica la versión que aprobó el cliente, y se guarda el historial. |
| Corrección en "el segundo del video" | **Rango** en milisegundos, dibujo opcional, estado calculado | Una corrección suele abarcar un tramo, no un instante. |
| Variantes para cuentas espejo (pieza con "origen") | Acción **Usar como pieza nueva** | Más simple: cada variante es una pieza con su propia aprobación, sin duplicar archivos. |
| Publicación con estado guardado | Estado **calculado**; `versionPublicada` guardada | El estado cambia con la aprobación y la hora; lo que salió es historia. |
| Publicación con un servicio de terceros | **Adaptador** de publicación por etapas | El MVP publica a mano; YouTube y Metricool se suman sin tocar el resto. |

## 6. Puntos cerrados (08/12 al 13/12/2026)

1. Cada variante para una cuenta es una pieza aparte, creada con "Usar como pieza nueva". La aprobación nunca se copia.
2. El cliente aprueba una versión concreta, una sola por pieza; solo se publica la aprobada.
3. Se puede aprobar con correcciones pendientes, con aviso previo.
4. Al aprobar, las publicaciones que esperaban se programan solas; al cambiar la aprobación, las que no salieron pasan a la nueva versión.
5. El cliente usa las mismas pantallas que el equipo, limitadas a lo suyo y con los botones según sus permisos.
6. El calendario por cliente es un filtro, no una entidad.
7. El árbol de versiones con nodos arrastrables (React Flow, posición guardada por versión) queda para después del MVP; el MVP ordena el árbol solo.
8. La conexión de cuentas con el servicio de publicación la ve solo el administrador.
