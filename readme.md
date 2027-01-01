# Cidade360

Sistema de gestão municipal e site da prefeitura: atendimento ao cidadão, transparência, obras, indicadores, notícias e áreas internas.

Cada prefeitura tem o seu próprio ambiente (servidor, banco, endereço e senhas). Nada é compartilhado entre elas. A demonstração usa Mairiporã - SP, com dados fictícios.

## Estrutura do Projeto

```
primecidade360/
├── database/          # Docker Compose e dados de demonstração
├── backend/           # API REST em Spring Boot 3.2 + Java 21
├── deploy/            # Pacote e instalador para o servidor
└── frontend/          # SPA React + Vite + TypeScript + Tailwind CSS
```

## Pré-requisitos

- Docker e Docker Compose (para o banco de dados)
- Java 21 + Maven 3.9+ (para o backend)
- Node.js 20+ + npm (para o frontend)

---

## 1. Banco de Dados

Crie primeiro o arquivo de configuração e preencha a cidade (`CIDADE_IBGE`), as senhas e a chave JWT:

```bash
cd backend
cp -n .env.example .env
```

Com Docker, suba um PostgreSQL vazio na porta **5432**, com o usuário e a senha do `.env`:

```bash
cd ../database
docker compose --env-file ../backend/.env up -d
```

Sem Docker, crie um banco vazio chamado `primecidade360`.

As tabelas, os dados do IBGE e o catálogo de indicadores são criados pelo backend (Flyway) quando ele inicia. As migrações ficam em `backend/src/main/resources/db/migration`. Para mudar o banco, crie um arquivo novo (`V8__descricao.sql`) e não edite os que já foram aplicados.

### Dados de demonstração (opcional)

Só em ambiente de desenvolvimento, pois criam usuários com senha conhecida. No `backend/.env`, use `CIDADE_IBGE=3528502` e `DEMONSTRACAO=true`, inicie o backend uma vez e rode na pasta `database`:

```bash
for f in demo/*.sql; do psql -h localhost -U postgres -d primecidade360 -v ON_ERROR_STOP=1 -f "$f" || break; done
```

### Banco que já existia antes do Flyway

1. Faça um backup com `pg_dump`.
2. No `backend/.env`, use `FLYWAY_ENABLED=true` e `FLYWAY_BASELINE=true` e inicie o backend. Ele cria a tabela `flyway_schema_history` e marca as migrações até a V3 como aplicadas, sem executá-las.
3. Volte `FLYWAY_BASELINE` para `false`.

A pasta `database/antigo` guarda os scripts anteriores só para consulta.

---

## 2. Backend (Spring Boot)

Com o `backend/.env` preenchido, inicie a API a partir da pasta `backend`:

```bash
mvn spring-boot:run
```

A API estará disponível em: **http://localhost:8080**

Swagger UI: **http://localhost:8080/swagger-ui.html**

### Endpoints principais

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/api/v1/auth/login` | Login |
| POST | `/api/v1/auth/cidadao` | Cadastro do cidadão (a senha é criada com o código do e-mail) |
| POST | `/api/v1/auth/senha/codigo` | Envia por e-mail o código para criar ou trocar a senha |
| POST | `/api/v1/auth/senha` | Cria a senha com o e-mail e o código |
| GET | `/api/v1/cidadao` | Conta do cidadão; `/impostos` e `/imoveis` só com a identidade confirmada |
| GET, POST | `/api/v1/cidadao/chat` | Conversa do cidadão com a prefeitura; a equipe usa `/api/v1/conversas` |
| GET | `/api/v1/contas-cidadao` | Contas de cidadãos, para a prefeitura confirmar ou bloquear |
| POST | `/api/v1/assistente` | Pergunta ao assistente do site |
| GET | `/api/v1/portal` | Cidade deste ambiente e conteúdo do site |
| GET | `/api/v1/dashboard/summary` | KPIs do dashboard |
| GET | `/api/v1/indicadores` | Lista indicadores |
| GET | `/api/v1/indicadores/{id}/valores` | Histórico de valores |
| GET | `/api/v1/obras` | Lista obras |
| POST | `/api/v1/atendimentos` | Abrir protocolo, ouvidoria ou pedido de informação |
| GET | `/api/v1/atendimentos/consulta/{protocolo}` | Acompanhar pedido (código no cabeçalho `X-Codigo-Acesso`) |
| POST | `/api/v1/atendimentos/{id}/andamentos` | Encaminhar, responder, prorrogar, concluir (equipe) |
| GET | `/api/v1/transparencia/contratos` | Contratos públicos |
| GET | `/api/v1/transparencia/despesas` | Despesas |
| GET | `/api/v1/transparencia/receitas` | Receitas |
| GET | `/api/v1/noticias` | Notícias publicadas |

### Credenciais de teste (só com os dados de demonstração)

| Email | Senha | Perfil |
|-------|-------|--------|
| admin@primecidade360.com.br | admin@123 | ADMIN |
| gestor@primecidade360.com.br | admin@123 | GESTOR |
| vereador@primecidade360.com.br | admin@123 | VEREADOR |
| cidadao@primecidade360.com.br | admin@123 | CIDADAO (entra em `/cidadao`) |

---

## 3. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

A aplicação estará em: **http://localhost:5173**

O Vite faz proxy das chamadas `/api` para `http://localhost:8080`.

O frontend precisa do backend e do banco ligados: não há mais modo offline com dados fictícios.

### Páginas

**Site do cidadão** (só a área do cidadão pede login)

| Rota | Página |
|------|--------|
| `/` | Página inicial: serviços, notícias, agenda, publicações, obras, vagas, telefones e perguntas |
| `/atendimento` | Abrir e acompanhar pedidos |
| `/transparencia` | Contratos, despesas, receitas |
| `/obras` | Obras públicas com filtros |
| `/indicadores` | Indicadores por categoria |
| `/noticias` | Notícias municipais |
| `/busca` | Busca em tudo o que o site publica |
| `/mapadoiptu` | Mapa aberto, sem login, com as construções vistas por satélite a busca de endereço e a escolha da cidade. Não mostra nada do cadastro |
| `/cidadao` | Entrar ou se cadastrar; dentro: pedidos, chat com a prefeitura, impostos, imóveis e dados |
| `/privacidade` | Aviso de privacidade (cada prefeitura deve revisar o texto) |

**Administração, só para servidores**

| Rota | Página |
|------|--------|
| `/administracao` | Login |
| `/administracao/esqueci-senha` | Trocar a senha de servidor com código por e-mail |
| `/administracao/painel` | Painel da equipe |
| `/administracao/atendimentos` | Fila de atendimento |
| `/administracao/conversas` | Responder o chat dos cidadãos |
| `/administracao/cidadaos` | Confirmar a identidade de cidadãos ou bloquear contas |
| `/administracao/site` | Administrador: editar o site da cidade |

O site não tem link para a administração: divulgue o endereço `/administracao` aos servidores.

A conta de cidadão é separada da conta de servidor. A mesma pessoa pode ter as duas com o mesmo e-mail, cada uma
com a sua senha. O cidadão consulta, abre pedidos e conversa com a prefeitura; não grava nada na administração.

### Mapa do IPTU

Em `/administracao/mapa-iptu` a prefeitura compara a construção vista na imagem aérea com o cadastro:

1. O mapa destaca construções sem cadastro e com telhado bem maior que a área cadastrada (mais de 15 m² e de 15%).
2. A equipe registra a vistoria, com fotos, inclusive pelo celular.
3. O administrador avisa o proprietário e define o prazo. Quem tem conta confirmada vê o aviso em `/cidadao/imoveis` e recebe um e-mail; os outros precisam ser avisados por outro meio.
4. O proprietário concorda ou contesta. O cadastro só muda depois do prazo, da concordância ou da resposta à contestação.

"Cidade toda" mostra cada construção vista por satélite, sem comparar com o cadastro. Para carregar uma cidade:

```bash
# neste computador, com o bloco da cidade baixado do Google Open Buildings
python3 database/mapa/gerar_construcoes.py 3528502 94d_buildings.csv.gz construcoes_3528502.tsv.gz
# opcional: marca as construções que apareceram entre 2018 e 2022
python3 database/mapa/marcar_novas.py construcoes_3528502.tsv.gz novas/construcoes_3528502.tsv.gz
# na máquina do backend, depois de atualizar o backend
deploy/carregar-construcoes.sh construcoes_3528502.tsv.gz
```

O nome do arquivo diz a cidade. O ambiente de uma prefeitura só aceita a dela; com `DEMONSTRACAO=true`, outras cidades (como Sorocaba, 3552205) entram na escolha de `/mapadoiptu`, só com os contornos públicos. Crie antes a lista de endereços: o mapa abre no bairro Centro dela.

Construção nova é a que não aparecia nas imagens de 2016 e 2017 e aparece nas de 2022 e 2023 ([Open Buildings 2.5D Temporal](https://sites.research.google/gr/open-buildings/temporal/), CC BY 4.0). É indício para vistoria: a base não vê ampliações pequenas, e telhados abaixo de 50 m² ficam sem marca.

Os filtros por tamanho do telhado, época e certeza do contorno valem também para os totais por quadrado.

As outras cidades do Brasil abrem em `/mapadoiptu` sem carga nenhuma: o navegador lê só a parte visível de um [arquivo público com as construções do país](https://source.coop/vida/google-microsoft-osm-open-buildings) (ODbL, agosto de 2024). Elas não têm totais nem construções novas, e dependem de `data.source.coop` e do serviço de malhas do IBGE no ar. Não copie esses contornos para o banco da prefeitura: a licença passaria a valer para a base derivada. A lista de cidades vem de `database/mapa/gerar_municipios.py`.

A busca de endereço usa a lista de ruas e números do Censo 2022 do IBGE e, quando o número existe, escolhe a construção mais próxima do ponto (até 30 metros). Em qualquer cidade, o navegador baixa a lista direto do IBGE e a guarda; acima de 20 MB (seis capitais), só depois de a pessoa aceitar. As cidades preparadas têm a lista no próprio site, que abre mais rápido. Para criar a de outra cidade, baixe o ZIP do município (endereço no começo do script), rode e publique o site de novo:

```bash
python3 database/mapa/gerar_enderecos.py 3528502 3528502_MAIRIPORA.zip   # grava frontend/public/enderecos/3528502.json
```

O valor do IPTU não é recalculado: depende da planta de valores de cada cidade. Os contornos ficam em GeoJSON na tabela `medicoes_imoveis`, sem PostGIS. Ainda não há tela para importar o mapa de uma prefeitura; a demonstração usa `database/demo/30_mapa_iptu.sql`, com contornos do [Google Open Buildings](https://sites.research.google/gr/open-buildings/) (CC BY 4.0) e lotes, proprietários e diferenças fictícios. A seção "A cidade mapeada por satélite" aparece no site quando há medições.

### Assistente do site

O site conversa com o nosso backend, que junta os telefones, serviços, perguntas, agenda, vagas e obras publicados
e envia a pergunta ao IA Cidadão (`ASSISTENTE_URL`). CPF e CNPJ digitados são retirados antes. Vazio desliga.
O IA Cidadão aceita 30 perguntas a cada 10 minutos por endereço, e todos os visitantes de uma prefeitura saem pelo
endereço do servidor dela: aumente esse limite lá antes de publicar.

---

## Publicar a demonstração

Ubuntu ou Debian, sempre como root. Banco, backend e site podem ficar em máquinas diferentes ou na mesma.

**1. Banco** (PostgreSQL 13 ou mais novo, com `postgresql-contrib`):

```bash
sudo -u postgres createuser -P cidade360     # pede para criar a senha
sudo -u postgres createdb -O cidade360 -T template0 -E UTF8 cidade360
```

Se o backend ficar em outra máquina, libere o IP dela no `pg_hba.conf`.

**2. Backend.** Leva o sistema e uma cópia do banco deste computador:

```bash
deploy/empacotar.sh                       # neste computador; mostra o arquivo gerado
scp ARQUIVO.tar.gz usuario@BACKEND:
# na máquina do backend:
tar xzf ARQUIVO.tar.gz && cd cidade360-backend_* && ./instalar-backend.sh endereco.do.site
```

O instalador grava os dados no banco vazio e troca a senha das contas que usavam `admin@123`. O pacote contém dados do banco: não o coloque no git.

Depois da primeira vez não precisa mais de pacote. Para atualizar, com o projeto clonado na máquina do backend:

```bash
deploy/atualizar-backend.sh   # baixa, compila, atualiza o banco e volta para a versão anterior se a nova não iniciar
```

**3. Site**, na máquina do Apache, com Node 20, o projeto clonado e o DNS já apontado:

```bash
deploy/atualizar-frontend.sh endereco.do.site IP_DO_BACKEND:8095   # primeira vez
deploy/atualizar-frontend.sh                                       # atualizar
```

Ele compila, publica e chama o `deploy/configurar-apache.sh`, que cuida do Apache e do certificado HTTPS.

## Ambiente de uma nova prefeitura

1. Crie um banco PostgreSQL vazio só para ela.
2. Copie `backend/.env.example` para `backend/.env` e preencha:
   - `CIDADE_IBGE`: código IBGE de 7 dígitos da cidade. O backend não inicia sem ele.
   - `DEMONSTRACAO=false`: retira o aviso de dados fictícios.
   - `ADMIN_NOME` e `ADMIN_EMAIL`: quem recebe o convite de primeiro administrador.
   - `APP_BASE_URL`: endereço público do site.
   - `DB_*`, `MAIL_PASS` e `JWT_SECRET`: exclusivos deste ambiente. Nunca repita a chave JWT de outra prefeitura.
3. Inicie o backend. Ele cria as tabelas, o cadastro da cidade e envia o convite.
4. Publique o frontend (`npm run build`) no mesmo endereço, repassando `/api` para o backend.
5. O administrador cria a senha pelo link do e-mail e preenche o site em **Site da cidade**.

Não rode os scripts de `database/demo` em um ambiente de prefeitura.

## Tecnologias

**Backend:** Java 21, Spring Boot 3.2, Spring Security, JPA/Hibernate, PostgreSQL, JWT, Swagger
**Frontend:** React 18, Vite, TypeScript, Tailwind CSS, Recharts, TanStack Query, React Router
**Database:** PostgreSQL 15, UUID, PostGIS (opcional)
