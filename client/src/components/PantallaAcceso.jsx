import './PantallaAcceso.css';

// Fondo compartido por las pantallas para entrar y para elegir la contraseña.
export function PantallaAcceso({ titulo, bajada, children }) {
  return (
    <main className="acceso">
      <div className="acceso__carta" aria-hidden="true" />
      <section className="acceso__panel">
        <img className="acceso__isotipo" src="/isotipo.svg" alt="" />
        <h1 className="acceso__titulo">{titulo}</h1>
        <p className="acceso__bajada">{bajada}</p>
        {children}
      </section>
    </main>
  );
}
