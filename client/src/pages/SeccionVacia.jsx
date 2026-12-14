// Lugar de cada sección hasta que su historia la complete.
export function SeccionVacia({ seccion }) {
  return (
    <section className="seccion">
      <h1 className="seccion__titulo">{seccion.nombre}</h1>
      <p className="seccion__vacia">{seccion.descripcion}</p>
    </section>
  );
}
