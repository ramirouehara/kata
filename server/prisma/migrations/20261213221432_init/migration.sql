-- CreateEnum
CREATE TYPE "Servicio" AS ENUM ('FOUNDERS', 'FILMMAKING');

-- CreateEnum
CREATE TYPE "Rol" AS ENUM ('ADMINISTRADOR', 'EQUIPO', 'CLIENTE');

-- CreateEnum
CREATE TYPE "Red" AS ENUM ('YOUTUBE', 'INSTAGRAM', 'TIKTOK', 'X');

-- CreateEnum
CREATE TYPE "FormatoInstagram" AS ENUM ('REEL_FEED_Y_REELS', 'REEL_SOLO_REELS');

-- CreateTable
CREATE TABLE "Cliente" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "servicio" "Servicio" NOT NULL,
    "fechaAlta" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaBaja" TIMESTAMPTZ(3),

    CONSTRAINT "Cliente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Usuario" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "contrasenaHash" TEXT NOT NULL,
    "rol" "Rol" NOT NULL,
    "fechaBaja" TIMESTAMPTZ(3),
    "clienteId" TEXT,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CuentaRed" (
    "id" TEXT NOT NULL,
    "red" "Red" NOT NULL,
    "nombre" TEXT NOT NULL,
    "esEspejo" BOOLEAN NOT NULL DEFAULT false,
    "duracionAmpliada" BOOLEAN NOT NULL DEFAULT false,
    "idEnServicio" TEXT,
    "fechaBaja" TIMESTAMPTZ(3),
    "clienteId" TEXT NOT NULL,

    CONSTRAINT "CuentaRed_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Proyecto" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "fechaAlta" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaBaja" TIMESTAMPTZ(3),
    "clienteId" TEXT NOT NULL,

    CONSTRAINT "Proyecto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AsignacionProyecto" (
    "id" TEXT NOT NULL,
    "fechaAlta" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaBaja" TIMESTAMPTZ(3),
    "usuarioId" TEXT NOT NULL,
    "proyectoId" TEXT NOT NULL,

    CONSTRAINT "AsignacionProyecto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pieza" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "fechaAlta" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaBaja" TIMESTAMPTZ(3),
    "proyectoId" TEXT NOT NULL,
    "versionVigenteId" TEXT,

    CONSTRAINT "Pieza_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Version" (
    "id" TEXT NOT NULL,
    "nombre" TEXT,
    "claveArchivo" TEXT NOT NULL,
    "claveMiniatura" TEXT NOT NULL,
    "nombreArchivo" TEXT NOT NULL,
    "tamanoBytes" BIGINT NOT NULL,
    "anchoPx" INTEGER NOT NULL,
    "altoPx" INTEGER NOT NULL,
    "duracionMs" INTEGER NOT NULL,
    "fechaSubida" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "piezaId" TEXT NOT NULL,
    "versionPadreId" TEXT,
    "subidaPorId" TEXT NOT NULL,

    CONSTRAINT "Version_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Aprobacion" (
    "id" TEXT NOT NULL,
    "fecha" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "correccionesPendientes" INTEGER NOT NULL,
    "fechaReemplazo" TIMESTAMPTZ(3),
    "versionId" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,

    CONSTRAINT "Aprobacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Correccion" (
    "id" TEXT NOT NULL,
    "tiempoInicioMs" INTEGER NOT NULL,
    "tiempoFinMs" INTEGER NOT NULL,
    "texto" TEXT NOT NULL,
    "dibujo" JSONB,
    "fechaAlta" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaResolucion" TIMESTAMPTZ(3),
    "versionId" TEXT NOT NULL,
    "autorId" TEXT NOT NULL,
    "resueltaPorId" TEXT,

    CONSTRAINT "Correccion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Publicacion" (
    "id" TEXT NOT NULL,
    "fechaHora" TIMESTAMPTZ(3) NOT NULL,
    "formato" "FormatoInstagram",
    "texto" TEXT,
    "fechaPublicacion" TIMESTAMPTZ(3),
    "idEnServicio" TEXT,
    "errorServicio" TEXT,
    "fechaBaja" TIMESTAMPTZ(3),
    "piezaId" TEXT NOT NULL,
    "cuentaId" TEXT NOT NULL,
    "versionPublicadaId" TEXT,

    CONSTRAINT "Publicacion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- CreateIndex
CREATE INDEX "Usuario_clienteId_idx" ON "Usuario"("clienteId");

-- CreateIndex
CREATE INDEX "CuentaRed_clienteId_idx" ON "CuentaRed"("clienteId");

-- CreateIndex
CREATE INDEX "Proyecto_clienteId_idx" ON "Proyecto"("clienteId");

-- CreateIndex
CREATE INDEX "AsignacionProyecto_usuarioId_idx" ON "AsignacionProyecto"("usuarioId");

-- CreateIndex
CREATE INDEX "AsignacionProyecto_proyectoId_idx" ON "AsignacionProyecto"("proyectoId");

-- CreateIndex
CREATE UNIQUE INDEX "Pieza_versionVigenteId_key" ON "Pieza"("versionVigenteId");

-- CreateIndex
CREATE INDEX "Pieza_proyectoId_idx" ON "Pieza"("proyectoId");

-- CreateIndex
CREATE INDEX "Version_piezaId_idx" ON "Version"("piezaId");

-- CreateIndex
CREATE INDEX "Version_versionPadreId_idx" ON "Version"("versionPadreId");

-- CreateIndex
CREATE INDEX "Aprobacion_versionId_idx" ON "Aprobacion"("versionId");

-- CreateIndex
CREATE INDEX "Correccion_versionId_idx" ON "Correccion"("versionId");

-- CreateIndex
CREATE INDEX "Publicacion_piezaId_idx" ON "Publicacion"("piezaId");

-- CreateIndex
CREATE INDEX "Publicacion_cuentaId_idx" ON "Publicacion"("cuentaId");

-- AddForeignKey
ALTER TABLE "Usuario" ADD CONSTRAINT "Usuario_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CuentaRed" ADD CONSTRAINT "CuentaRed_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Proyecto" ADD CONSTRAINT "Proyecto_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AsignacionProyecto" ADD CONSTRAINT "AsignacionProyecto_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AsignacionProyecto" ADD CONSTRAINT "AsignacionProyecto_proyectoId_fkey" FOREIGN KEY ("proyectoId") REFERENCES "Proyecto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pieza" ADD CONSTRAINT "Pieza_proyectoId_fkey" FOREIGN KEY ("proyectoId") REFERENCES "Proyecto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pieza" ADD CONSTRAINT "Pieza_versionVigenteId_fkey" FOREIGN KEY ("versionVigenteId") REFERENCES "Version"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Version" ADD CONSTRAINT "Version_piezaId_fkey" FOREIGN KEY ("piezaId") REFERENCES "Pieza"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Version" ADD CONSTRAINT "Version_versionPadreId_fkey" FOREIGN KEY ("versionPadreId") REFERENCES "Version"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Version" ADD CONSTRAINT "Version_subidaPorId_fkey" FOREIGN KEY ("subidaPorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Aprobacion" ADD CONSTRAINT "Aprobacion_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "Version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Aprobacion" ADD CONSTRAINT "Aprobacion_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Correccion" ADD CONSTRAINT "Correccion_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "Version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Correccion" ADD CONSTRAINT "Correccion_autorId_fkey" FOREIGN KEY ("autorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Correccion" ADD CONSTRAINT "Correccion_resueltaPorId_fkey" FOREIGN KEY ("resueltaPorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Publicacion" ADD CONSTRAINT "Publicacion_piezaId_fkey" FOREIGN KEY ("piezaId") REFERENCES "Pieza"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Publicacion" ADD CONSTRAINT "Publicacion_cuentaId_fkey" FOREIGN KEY ("cuentaId") REFERENCES "CuentaRed"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Publicacion" ADD CONSTRAINT "Publicacion_versionPublicadaId_fkey" FOREIGN KEY ("versionPublicadaId") REFERENCES "Version"("id") ON DELETE SET NULL ON UPDATE CASCADE;
