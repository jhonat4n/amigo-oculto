"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="pt-BR">
      <body>
        <main className="center-page">
          <section className="glass-card narrow-card">
            <p className="eyebrow">Erro inesperado</p>
            <h1>O aplicativo não conseguiu carregar.</h1>
            <p className="muted">Atualize a página ou tente novamente em instantes.</p>
            <button className="primary-button" onClick={() => reset()}>Tentar novamente</button>
          </section>
        </main>
      </body>
    </html>
  );
}
