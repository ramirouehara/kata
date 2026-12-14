// Datos de demostración de Kata (HT03). Se corre con `npm run seed --workspace server`.
//
// Se puede correr las veces que haga falta sin duplicar datos: cada registro tiene un id fijo
// y se guarda con upsert (si existe, se actualiza; si no, se crea).
//
// Las versiones apuntan a claves de ejemplo en R2: los archivos de video no se suben.
//
// Es solo para bases de desarrollo y de preview. Crea un administrador con la contraseña
// compartida SEED_CONTRASENA, así que nunca debe correr contra datos reales. Antes de escribir
// se niega si VERCEL_ENV es production o si la base tiene usuarios que el seed no creó.
// Esa revisión no protege una base de producción todavía vacía: revisá el DATABASE_URL antes.

import { hashearContrasena } from '../src/auth/contrasena.js';
import { prisma } from '../src/db/prisma.js';
import { usuariosAjenosAlSeed } from './seed.rules.js';

// Ids fijos, con formato UUID como los que genera la base.
const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

const IDS = {
  admin: id(1),
  editora: id(2),
  filmmaker: id(3),
  clienteFounder: id(11),
  clienteProductora: id(12),
  usuarioFounder: id(21),
  usuarioAsistente: id(22),
  usuarioProductora: id(23),
  cuentaYoutube: id(31),
  cuentaInstagram: id(32),
  cuentaInstagramEspejo: id(33),
  cuentaX: id(34),
  cuentaYoutubeProductora: id(35),
  proyectoLanzamiento: id(41),
  asignacionEditora: id(51),
  asignacionFilmmaker: id(52),
  piezaGancho: id(61),
  piezaLargo: id(62),
  piezaCierre: id(63),
  v1: id(71),
  v2: id(72),
  v3_1: id(73),
  v3_2: id(74),
  v4_1: id(75),
  largoV1: id(76),
};

// Usuarios: un administrador, dos de equipo y los usuarios de cada cliente.
// Es la única lista de usuarios del seed: de acá salen también los ids que revisa la protección.
const USUARIOS = [
  [IDS.admin, 'Administración Kata', 'admin@kata.test', 'ADMINISTRADOR', null],
  [IDS.editora, 'Editora Demo', 'editora@kata.test', 'EQUIPO', null],
  [IDS.filmmaker, 'Filmmaker Demo', 'filmmaker@kata.test', 'EQUIPO', null],
  [IDS.usuarioFounder, 'Founder Demo', 'founder@kata.test', 'CLIENTE', IDS.clienteFounder],
  [IDS.usuarioAsistente, 'Asistente del Founder', 'asistente@kata.test', 'CLIENTE', IDS.clienteFounder],
  [IDS.usuarioProductora, 'Contacto Productora', 'productora@kata.test', 'CLIENTE', IDS.clienteProductora],
];

// La asistente entra con la contraseña provisoria, para probar el cambio obligatorio (HU01).
// Los demás ya la cambiaron. Correr el seed otra vez la vuelve provisoria.
const CON_CONTRASENA_PROVISORIA = [IDS.usuarioAsistente];

// Fechas fijas en UTC, para que el seed dé siempre el mismo resultado.
const fecha = (dia, hora = 13) => new Date(Date.UTC(2026, 11, dia, hora, 0, 0));

// Crea el registro si no existe; si existe, lo deja igual a estos datos.
function guardar(modelo, idRegistro, datos) {
  return prisma[modelo].upsert({
    where: { id: idRegistro },
    update: datos,
    create: { id: idRegistro, ...datos },
  });
}

async function sembrar() {
  if (process.env.VERCEL_ENV === 'production') {
    throw new Error('El seed no se corre en producción.');
  }

  // La contraseña de demostración no se sube al repositorio: en desarrollo se lee del .env
  // y en los previews, de las variables de entorno de Vercel.
  const contrasena = process.env.SEED_CONTRASENA;
  if (!contrasena) {
    throw new Error(
      'Falta SEED_CONTRASENA, la contraseña de los usuarios de demostración. ' +
        'En desarrollo va en el .env; en los previews, en las variables de entorno de Vercel (entorno Preview).',
    );
  }

  // Si la base tiene usuarios que el seed no creó, tiene datos reales: no se toca.
  const idsDelSeed = USUARIOS.map(([idUsuario]) => idUsuario);
  const idsEnBase = (await prisma.usuario.findMany({ select: { id: true } })).map((usuario) => usuario.id);
  const ajenos = usuariosAjenosAlSeed(idsEnBase, idsDelSeed);
  if (ajenos.length > 0) {
    throw new Error(
      `El seed no se corre en esta base: tiene ${ajenos.length} usuario(s) que no son de demostración. Revisá el DATABASE_URL.`,
    );
  }

  // Clientes
  await guardar('cliente', IDS.clienteFounder, {
    nombre: 'Founder Demo',
    servicio: 'FOUNDERS',
    fechaAlta: fecha(1),
  });
  await guardar('cliente', IDS.clienteProductora, {
    nombre: 'Productora Demo',
    servicio: 'FILMMAKING',
    fechaAlta: fecha(1),
  });

  // Usuarios
  for (const [idUsuario, nombre, email, rol, clienteId] of USUARIOS) {
    // Un hash por usuario: cada uno con su propia sal, aunque la contraseña sea la misma.
    const contrasenaHash = await hashearContrasena(contrasena);
    const debeCambiarContrasena = CON_CONTRASENA_PROVISORIA.includes(idUsuario);
    await guardar('usuario', idUsuario, { nombre, email, contrasenaHash, debeCambiarContrasena, rol, clienteId });
  }

  // Cuentas de redes
  const cuentas = [
    [IDS.cuentaYoutube, IDS.clienteFounder, 'YOUTUBE', '@founderdemo', { duracionAmpliada: true }],
    [IDS.cuentaInstagram, IDS.clienteFounder, 'INSTAGRAM', '@founderdemo', {}],
    [IDS.cuentaInstagramEspejo, IDS.clienteFounder, 'INSTAGRAM', '@founderdemo.clips', { esEspejo: true }],
    [IDS.cuentaX, IDS.clienteFounder, 'X', '@founderdemo', {}],
    [IDS.cuentaYoutubeProductora, IDS.clienteProductora, 'YOUTUBE', '@productorademo', {}],
  ];
  for (const [idCuenta, clienteId, red, nombre, extra] of cuentas) {
    await guardar('cuentaRed', idCuenta, {
      clienteId,
      red,
      nombre,
      esEspejo: false,
      duracionAmpliada: false,
      ...extra,
    });
  }

  // Un lanzamiento del founder, con las dos personas de equipo asignadas.
  await guardar('proyecto', IDS.proyectoLanzamiento, {
    nombre: 'Lanzamiento del curso',
    clienteId: IDS.clienteFounder,
    fechaAlta: fecha(2),
  });
  await guardar('asignacionProyecto', IDS.asignacionEditora, {
    usuarioId: IDS.editora,
    proyectoId: IDS.proyectoLanzamiento,
    fechaAlta: fecha(2),
  });
  await guardar('asignacionProyecto', IDS.asignacionFilmmaker, {
    usuarioId: IDS.filmmaker,
    proyectoId: IDS.proyectoLanzamiento,
    fechaAlta: fecha(2),
  });

  // Piezas. La versión vigente se marca después, cuando las versiones ya existen.
  const piezas = [
    [IDS.piezaGancho, 'V01 · Gancho del día a día'],
    [IDS.piezaLargo, 'V02 · Video largo del lanzamiento'],
    // Sin versiones: todavía no tiene tipo.
    [IDS.piezaCierre, 'V03 · Cierre de inscripciones'],
  ];
  for (const [idPieza, titulo] of piezas) {
    await guardar('pieza', idPieza, { titulo, proyectoId: IDS.proyectoLanzamiento, fechaAlta: fecha(3) });
  }

  // Árbol de versiones del canvas: v1 → v2 → v3.1 → v4.1 y v2 → v3.2.
  // El orden de fechaSubida define qué rama es .1 y cuál es .2 (regla 5).
  const vertical = { anchoPx: 1080, altoPx: 1920, duracionMs: 32_000, tamanoBytes: 45_000_000n };
  const versiones = [
    [IDS.v1, IDS.piezaGancho, null, null, 'v1', fecha(4)],
    [IDS.v2, IDS.piezaGancho, IDS.v1, null, 'v2', fecha(5)],
    [IDS.v3_1, IDS.piezaGancho, IDS.v2, null, 'v3-1', fecha(6)],
    [IDS.v3_2, IDS.piezaGancho, IDS.v2, 'Corte con música nueva', 'v3-2', fecha(7)],
    [IDS.v4_1, IDS.piezaGancho, IDS.v3_1, null, 'v4-1', fecha(8)],
  ];
  for (const [idVersion, piezaId, versionPadreId, nombre, archivo, fechaSubida] of versiones) {
    await guardar('version', idVersion, {
      piezaId,
      versionPadreId,
      nombre,
      claveArchivo: `seed/v01/${archivo}.mp4`,
      claveMiniatura: `seed/v01/${archivo}.jpg`,
      nombreArchivo: `v01-gancho-${archivo}.mp4`,
      subidaPorId: IDS.editora,
      fechaSubida,
      ...vertical,
    });
  }

  // Un video horizontal de 12:30: HORIZONTAL_LARGO.
  await guardar('version', IDS.largoV1, {
    piezaId: IDS.piezaLargo,
    versionPadreId: null,
    nombre: null,
    claveArchivo: 'seed/v02/v1.mp4',
    claveMiniatura: 'seed/v02/v1.jpg',
    nombreArchivo: 'v02-largo-v1.mp4',
    anchoPx: 1920,
    altoPx: 1080,
    duracionMs: 750_000,
    tamanoBytes: 2_400_000_000n,
    subidaPorId: IDS.filmmaker,
    fechaSubida: fecha(6),
  });

  // Versión vigente, marcada a mano (regla 7).
  await prisma.pieza.update({ where: { id: IDS.piezaGancho }, data: { versionVigenteId: IDS.v4_1 } });
  await prisma.pieza.update({ where: { id: IDS.piezaLargo }, data: { versionVigenteId: IDS.largoV1 } });
}

try {
  await sembrar();
  console.log('Seed listo.');
} finally {
  await prisma.$disconnect();
}
