type EmConstrucaoProps = {
  titulo: string;
  etapa: string;
};

// Página provisória: será substituída quando a etapa indicada for construída
export function EmConstrucao({ titulo, etapa }: EmConstrucaoProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-24 text-center">
      <h1 className="font-display text-2xl text-verde-escuro">{titulo}</h1>
      <p className="max-w-md text-verde-escuro/70">
        Esta tela ainda vai ser construída ({etapa}).
      </p>
    </div>
  );
}
