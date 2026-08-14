# PROMPT PARA CLAUDE CODE — Construir a SmartFarme
> **Como usar:** salve este arquivo na raiz do seu projeto como `PROJETO.md`.
> No Claude Code, execute os blocos da seção "ORDEM DE EXECUÇÃO" **um de cada vez**, na ordem.
> Não peça tudo de uma vez — o resultado fica pior e mais difícil de corrigir.
---
## 1. CONTEXTO DO PROJETO
Você vai construir a **SmartFarme**, uma plataforma web de gestão rural para pequenos e médios produtores rurais brasileiros.
**Quem somos:** Caio Henrique e Pedro Henrique, dois fundadores em Matão, interior de São Paulo. Nenhum de nós programa. Você é nosso desenvolvedor. Explique suas decisões em português simples e evite jargão desnecessário.
**O problema que resolvemos:** o produtor rural brasileiro controla as finanças da fazenda no caderno e só faz manutenção de máquina quando ela quebra. Ele não sabe quanto custa produzir uma saca de soja, não consegue apresentar histórico financeiro ao banco para conseguir crédito, e perde dinheiro com colheitadeira parada no meio da safra.
**Nossa solução:** um site que reúne, em um lugar só, o controle financeiro da safra e o controle preventivo do maquinário. Simples o suficiente para quem nunca usou software de gestão.
**IMPORTANTE — mudança de rumo:** o projeto era um aplicativo de celular. **Agora é um site.** Um site responsivo que funciona muito bem no celular (a maioria dos nossos usuários vai acessar pelo telefone no meio da lavoura), mas que também funciona no computador do escritório da fazenda. Não construa aplicativo nativo. Não use React Native. É web.
---
## 2. ESCOPO DO QUE CONSTRUIR
Um site com duas partes:
### Parte A — Site institucional (público, sem login)
Página de apresentação que explica o problema, a solução, os planos e captura o e-mail de interessados na lista de espera.
### Parte B — Sistema de gestão (privado, com login)
A ferramenta em si, onde o produtor cadastra sua fazenda e usa os dois módulos.
**Módulo 1 — Financeiro:** registro de receitas e despesas, cálculo de custo por hectare e por saca, relatório de fechamento de safra.
**Módulo 2 — Manutenção:** cadastro de máquinas, controle de horímetro, calendário de revisões e alertas de manutenção vencida.
---
## 3. STACK TÉCNICA OBRIGATÓRIA
Use exatamente isto. Foi escolhido porque é gratuito no início e não exige que a gente saiba programar para manter.
| Camada | Tecnologia | Por quê |
|---|---|---|
| Framework | **Next.js 14+ (App Router)** | Front e back no mesmo projeto |
| Linguagem | **TypeScript** | Pega erro antes de virar bug |
| Estilo | **Tailwind CSS** | Rápido de ajustar |
| Banco de dados | **Supabase (PostgreSQL)** | Tem plano gratuito generoso |
| Autenticação | **Supabase Auth** | Login por e-mail e senha |
| Hospedagem | **Vercel** | Deploy gratuito e automático |
| Gráficos | **Recharts** | Leve e funciona bem no mobile |
**Não use:** Firebase, MongoDB, Prisma, Redux, nenhuma biblioteca de componentes pesada (Material UI, Ant Design, Chakra). Mantenha o número de dependências o menor possível.
---
## 4. MODELO DE DADOS
Crie estas tabelas no Supabase, com Row Level Security ativado em todas — cada usuário só enxerga os próprios dados.

```sql
-- Perfil do produtor
profiles
  id                uuid  (referência ao auth.users)
  nome_completo     text
  telefone          text
  cidade            text
  estado            text
  criado_em         timestamp
-- Propriedade rural
propriedades
  id                uuid
  user_id           uuid  (dono)
  nome              text
  municipio         text
  estado            text
  area_total_ha     numeric
  criado_em         timestamp
-- Safra (um ciclo produtivo)
safras
  id                uuid
  propriedade_id    uuid
  nome              text        -- ex: "Soja 2024/25"
  cultura           text        -- soja, milho, cana, laranja, pecuária, outro
  area_plantada_ha  numeric
  producao_total    numeric     -- em sacas, arrobas ou toneladas
  unidade_producao  text        -- 'saca', 'arroba', 'tonelada'
  data_inicio       date
  data_fim          date
  status            text        -- 'em_andamento' | 'encerrada'
  criado_em         timestamp
-- Lançamento financeiro
lancamentos
  id                uuid
  safra_id          uuid
  tipo              text        -- 'receita' | 'despesa'
  categoria         text
  descricao         text
  valor             numeric
  data              date
  criado_em         timestamp
-- Máquina do produtor
maquinas
  id                uuid
  propriedade_id    uuid
  nome              text
  tipo              text        -- trator, colheitadeira, pulverizador, caminhão, implemento
  marca             text
  modelo            text
  ano               integer
  horimetro_atual   numeric
  horimetro_ultima_revisao  numeric
  intervalo_revisao_horas   numeric   -- padrão 250
  criado_em         timestamp
-- Registro de manutenção realizada
manutencoes
  id                uuid
  maquina_id        uuid
  data              date
  tipo_servico      text
  descricao         text
  horimetro_na_data numeric
  custo_pecas       numeric
  custo_mao_obra    numeric
  responsavel       text
  criado_em         timestamp
-- Lista de espera do site institucional
lista_espera
  id                uuid
  nome              text
  email             text
  telefone          text
  cidade            text
  tamanho_fazenda   text
  criado_em         timestamp
```

**Categorias de lançamento** (use exatamente estas):
Sementes · Fertilizantes · Defensivos · Combustível · Mão de obra · Manutenção de máquinas · Colheita · Transporte · Arrendamento · Energia · Impostos e taxas · Venda de produção · Outras receitas · Outras despesas
---
## 5. REGRAS DE NEGÓCIO — CÁLCULOS
Estes cálculos são o coração do produto. Implemente exatamente assim.
### Financeiro

```
receita_total    = soma de lancamentos onde tipo = 'receita'
despesa_total    = soma de lancamentos onde tipo = 'despesa'
resultado        = receita_total − despesa_total
custo_por_hectare = despesa_total ÷ area_plantada_ha
custo_por_unidade = despesa_total ÷ producao_total
margem_percentual = (resultado ÷ receita_total) × 100
preco_equilibrio  = custo_por_unidade
  // é o preço mínimo de venda por saca para não ter prejuízo
```

**Tratamento de divisão por zero:** se área ou produção for zero, mostre um traço (—) e não o erro. Nunca exiba `NaN` ou `Infinity`.
### Manutenção

```
horas_desde_revisao = horimetro_atual − horimetro_ultima_revisao
horas_restantes     = intervalo_revisao_horas − horas_desde_revisao
se horas_restantes >= 50   → status = "Em dia"      (verde)
se horas_restantes entre 0 e 49 → status = "Atenção"  (amarelo)
se horas_restantes < 0     → status = "Atrasada"    (vermelho)
custo_total_manutencao = custo_pecas + custo_mao_obra
```

**Integração entre os módulos:** toda manutenção registrada deve gerar automaticamente um lançamento de despesa na categoria "Manutenção de máquinas", vinculado à safra em andamento. Isso é essencial — é o que diferencia a SmartFarme dos concorrentes.
---
## 6. TELAS DO SISTEMA
### Site institucional (público)
**`/` — Página inicial**
Seções na ordem: apresentação com a pergunta "Sua fazenda deu lucro esse ano?" · o problema (gestão no caderno e máquina que quebra) · como funciona (os dois módulos) · demonstração interativa · planos e preços · formulário de lista de espera · rodapé.
**`/demo` — Demonstração sem cadastro**
Uma versão do sistema com dados de exemplo, salvos apenas no navegador via `localStorage`. Serve para o visitante testar antes de criar conta. Deve ter um aviso claro: "Isto é uma demonstração. Crie uma conta para salvar seus dados de verdade."
**`/entrar` e `/criar-conta`** — Autenticação simples por e-mail e senha.
### Sistema (privado, exige login)
**`/painel` — Visão geral**
Cartões grandes com: receita da safra, despesas, resultado, custo por hectare, custo por saca e margem. Abaixo, o resumo da frota (quantas máquinas em dia, em atenção e atrasadas). Se houver máquina atrasada, mostre um alerta em destaque no topo.
**`/financeiro`**
Formulário de lançamento rápido no topo (tipo, categoria, descrição, valor, data) e lista de lançamentos abaixo, com filtro por tipo e categoria. Cada linha tem botão de excluir com confirmação.
**`/financeiro/relatorio`**
Relatório de fechamento de safra: receita total, despesas agrupadas por categoria com percentual, custo por hectare, custo por saca, margem e resultado. Botão para exportar em PDF.
**`/maquinas`**
Lista de máquinas com o status colorido de cada uma e quantas horas faltam para a próxima revisão. Botão para atualizar o horímetro direto na linha — esta é a ação mais frequente do usuário, precisa ser rápida.
**`/maquinas/[id]`**
Detalhe da máquina com histórico completo de manutenções e custo acumulado.
**`/propriedade`**
Cadastro e edição dos dados da fazenda e das safras.
---
## 7. DESIGN
**Princípio central:** o usuário é um produtor rural que talvez nunca tenha usado um sistema de gestão. Se ele precisar de manual, o design falhou.
### Paleta de cores

```css
--verde-escuro:  #1B2E1F   /* textos e cabeçalhos */
--verde:         #2F5D3A   /* elementos principais */
--folha:         #8FA83F   /* destaques e sucesso */
--terra:         #C4531A   /* alertas e acentos */
--laranja:       #E8A317   /* atenção */
--vermelho:      #A82D14   /* erro e atraso */
--osso:          #F0EDE4   /* fundo */
--papel:         #FBFAF6   /* cartões */
--linha:         #D6D1C2   /* bordas */
```

### Tipografia
Títulos em **Archivo Black**. Texto em **Archivo**. Números e valores em **JetBrains Mono** — números em fonte monoespaçada alinham em colunas e ficam muito mais fáceis de comparar.
### Regras de interface
- **Mobile primeiro.** Projete para a tela do celular e depois adapte para o computador, não o contrário.
- **Alvos de toque grandes.** Botões com no mínimo 44 pixels de altura. O produtor pode estar com a mão suja ou dentro do trator.
- **Valores em destaque.** Números importantes em fonte grande e negrito. O produtor precisa bater o olho e entender.
- **Sem jargão.** Escreva "quanto entrou" em vez de "receita bruta". Escreva "quanto custou cada saca" em vez de "custo unitário de produção".
- **Confirmação em ações destrutivas.** Nunca exclua nada sem perguntar.
- **Estados vazios úteis.** Tela sem dados deve explicar o que fazer, não apenas dizer "nenhum registro encontrado".
- **Contraste real.** Texto escuro sobre fundo claro. A tela vai ser usada sob sol forte.
---
## 8. REQUISITOS NÃO-FUNCIONAIS
**Funcionamento com internet ruim:** transforme o site em PWA (Progressive Web App). Configure um service worker que permita consultar dados já carregados mesmo sem conexão, e que enfileire lançamentos feitos offline para enviar quando a conexão voltar. Isso é diferencial competitivo, não enfeite.
**Instalável:** configure o manifesto para que o produtor possa adicionar o site à tela inicial do celular e ele abra como se fosse aplicativo.
**Desempenho:** a página inicial deve carregar em menos de 3 segundos em conexão 3G. Otimize imagens. Não carregue biblioteca que não vai usar.
**Proteção de dados (LGPD):** dados financeiros de produtor são sensíveis. Row Level Security em todas as tabelas. Política de privacidade acessível. Consentimento explícito no cadastro. O usuário deve poder exportar e excluir os próprios dados.
**Acessibilidade:** navegação por teclado funcionando, rótulos em todos os campos de formulário, contraste conforme WCAG AA.
---
## 9. ORDEM DE EXECUÇÃO
Execute uma etapa por vez. Ao terminar cada uma, pare e me mostre o resultado antes de seguir.
**Etapa 1 — Fundação**
Crie o projeto Next.js com TypeScript e Tailwind. Configure a paleta de cores e as fontes no Tailwind. Crie a estrutura de pastas. Faça o primeiro deploy na Vercel para confirmar que a esteira funciona.
**Etapa 2 — Site institucional**
Construa a página inicial completa com todas as seções e o formulário de lista de espera funcionando, gravando no Supabase.
**Etapa 3 — Demonstração**
Construa a página `/demo` com os dois módulos funcionando com dados de exemplo salvos no navegador. Sem login. Esta é a página que vamos mostrar aos produtores.
**Etapa 4 — Banco e autenticação**
Configure o Supabase, crie todas as tabelas com as políticas de segurança e implemente cadastro, login e recuperação de senha.
**Etapa 5 — Módulo financeiro**
Cadastro de propriedade e safra, lançamentos, cálculos e listagem.
**Etapa 6 — Módulo de manutenção**
Cadastro de máquinas, atualização de horímetro, cálculo de status, histórico e integração automática com o financeiro.
**Etapa 7 — Painel e relatório**
Visão geral com os indicadores e relatório de safra exportável em PDF.
**Etapa 8 — PWA e refinamento**
Service worker, manifesto, sincronização offline, testes em celular real e ajustes de acessibilidade.
---
## 10. CRITÉRIOS DE ACEITE
O projeto está pronto quando um produtor rural consegue, sozinho e sem instrução:
1. Entrar no site pelo celular e entender em trinta segundos o que a ferramenta faz
2. Testar a demonstração sem criar conta
3. Criar uma conta e cadastrar a fazenda em menos de dois minutos
4. Lançar uma despesa em menos de dez segundos
5. Ver o custo por saca calculado automaticamente
6. Cadastrar um trator e saber quantas horas faltam para a revisão
7. Registrar uma manutenção e ver o custo aparecer sozinho no financeiro
8. Gerar o relatório de safra em PDF para levar ao banco
9. Usar o sistema com internet instável sem perder dados
10. Instalar o site na tela inicial do celular
---
## 11. COMO TRABALHAR COMIGO
- **Explique em português simples.** Se precisar usar termo técnico, explique o que significa na primeira vez.
- **Comente o código em português.** Vamos precisar entender depois.
- **Não invente funcionalidade.** Se algo não está neste documento, pergunte antes de construir.
- **Avise sobre custo.** Se alguma decisão puder gerar cobrança em algum serviço, avise antes.
- **Prefira o simples.** Entre duas soluções que funcionam, escolha a que a gente conseguiria manter sozinho.
- **Teste antes de entregar.** Rode o projeto e confirme que funciona antes de dizer que terminou.
- **Commits pequenos e frequentes**, com mensagem em português descrevendo o que mudou.
---
## 12. O QUE NÃO CONSTRUIR AGORA
Deixe para depois, mesmo que pareça fácil:
- Integração com WhatsApp
- Inteligência artificial ou recomendações automáticas
- Cobrança e assinatura paga
- Painel para cooperativas
- Sensores ou integração com maquinário
- Múltiplos usuários na mesma fazenda
- Aplicativo nativo
O objetivo desta primeira versão é ter algo funcionando que possamos colocar na frente de dez produtores rurais e perguntar se eles pagariam por isso.
---
*SmartFarme — Gestão Rural Inteligente*
*Caio Henrique e Pedro Henrique — Matão, São Paulo*
