# SmartFarme

Site de gestão rural para pequenos e médios produtores — controle financeiro
da safra e manutenção preventiva do maquinário, em um lugar só.

Este projeto está sendo construído em etapas (ver `PROJETO.md`). Estamos na
**Etapa 1 — Fundação**.

## Tecnologias

- [Next.js](https://nextjs.org) 14+ (App Router) + TypeScript
- [Tailwind CSS](https://tailwindcss.com) v4 (config feita em `src/app/globals.css`, não existe mais `tailwind.config.js`)
- Banco de dados e login: [Supabase](https://supabase.com) (a partir da Etapa 4)
- Hospedagem: [Vercel](https://vercel.com)

## Como rodar o projeto no seu computador

Pré-requisito: ter o [Node.js](https://nodejs.org) instalado (versão 20 ou
mais recente).

```bash
npm install
npm run dev
```

Depois abra [http://localhost:3000](http://localhost:3000) no navegador.

## Como colocar o site no ar (deploy na Vercel)

Você não precisa saber programar para isso — é só conectar o repositório do
GitHub à Vercel:

1. Crie uma conta gratuita em [vercel.com](https://vercel.com) usando o
   mesmo login do GitHub.
2. Clique em "Add New… → Project".
3. Escolha o repositório `SmartFarme-2`.
4. Deixe as configurações padrão (a Vercel já reconhece projetos Next.js
   automaticamente) e clique em "Deploy".
5. Em alguns minutos você recebe um link (algo como
   `smartfarme-2.vercel.app`) com o site no ar.

A partir daí, toda vez que enviarmos (`push`) uma mudança para a branch
principal do GitHub, a Vercel atualiza o site sozinha. Isso é gratuito no
plano inicial da Vercel, que é o suficiente para esta fase do projeto.

## Estrutura de pastas

```
src/
  app/              cada pasta aqui é uma página do site (App Router do Next.js)
    page.tsx        página inicial "/"
    demo/           demonstração sem login "/demo"
    entrar/         login "/entrar"
    criar-conta/    cadastro "/criar-conta"
    painel/         visão geral do sistema (exige login) "/painel"
    financeiro/     lançamentos financeiros "/financeiro"
    financeiro/relatorio/   relatório de fechamento de safra
    maquinas/       lista de máquinas "/maquinas"
    maquinas/[id]/  detalhe de uma máquina
    propriedade/    cadastro da fazenda e das safras
  components/       pedaços de tela reutilizados em várias páginas
  lib/              funções auxiliares (cálculos, conexão com o banco, etc.)
  types/            tipos do TypeScript compartilhados entre as telas
```

As páginas que ainda não foram construídas mostram um aviso "em construção"
indicando em qual etapa serão feitas.

## Paleta de cores e fontes

Definidas em `src/app/globals.css`, seguindo a identidade visual da
SmartFarme (verde, terra, tons claros para leitura sob sol forte). Títulos
usam a fonte Archivo Black, texto usa Archivo, e números usam JetBrains
Mono (para os valores alinharem em colunas).
