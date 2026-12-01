"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="center-page">
      <section className="glass-card narrow-card">
        <p className="eyebrow">Algo saiu do esperado</p>
        <h1>Não foi possível carregar esta tela.</h1>
        <p className="muted">Tente novamente. Se o problema continuar, avise o organizador do sorteio.</p>
        <button className="primary-button" onClick={() => reset()}>Tentar novamente</button>
      </section>
    </main>
  );
}
