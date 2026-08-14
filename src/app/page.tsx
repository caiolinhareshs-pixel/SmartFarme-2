export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-24 text-center">
      <span className="rounded-full bg-folha/20 px-4 py-1 font-mono text-sm text-verde">
        Etapa 1 concluída
      </span>
      <h1 className="font-display text-4xl leading-tight text-verde-escuro sm:text-5xl">
        SmartFarme
      </h1>
      <p className="max-w-md text-lg text-verde-escuro/80">
        Gestão Rural Inteligente. A página de apresentação completa vem na
        Etapa 2.
      </p>
      <a
        href="/painel"
        className="flex h-11 items-center justify-center rounded-lg bg-verde px-6 font-medium text-papel transition-colors hover:bg-verde-escuro"
      >
        Ver painel (exemplo)
      </a>
    </main>
  );
}
