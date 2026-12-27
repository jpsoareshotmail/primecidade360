# Cidade360

Plataforma de inteligência municipal com visão  da cidade. Gerencia obras, indicadores, transparência pública, denúncias de cidadãos e notícias municipais.

## Estrutura do Projeto

```
primecidade360/
├── database/          # Docker Compose e dados de demonstração
├── backend/           # API REST em Spring Boot 3.2 + Java 21
└── frontend/          # SPA React + Vite + TypeScript + Tailwind CSS
```

## Pré-requisitos

- Docker e Docker Compose (para o banco de dados)
- Java 21 + Maven 3.9+ (para o backend)
- Node.js 20+ + npm (para o frontend)

---

## 1. Banco de Dados

Crie primeiro o arquivo de configuração e preencha as senhas e a chave JWT:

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

As tabelas, os dados do IBGE e o catálogo de indicadores são criados pelo backend (Flyway) quando ele inicia. As migrações ficam em `backend/src/main/resources/db/migration`. Para mudar o banco, crie um arquivo novo (`V6__descricao.sql`) e não edite os que já foram aplicados.

### Dados de demonstração (opcional)

Só em ambiente de desenvolvimento, pois criam usuários com senha conhecida. Depois de iniciar o backend uma vez, na pasta `database`:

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
| gestor@sjrp.sp.gov.br | admin@123 | GESTOR |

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

| Rota | Página |
|------|--------|
| `/` | Dashboard com KPIs e gráficos |
| `/obras` | Obras públicas com filtros |
| `/indicadores` | Indicadores por categoria |
| `/app/atendimento` | Cidadão: abrir e acompanhar pedidos |
| `/app/atendimentos` | Equipe: fila de atendimento |
| `/transparencia` | Contratos, despesas, receitas |
| `/noticias` | Notícias municipais |
| `/login` | Autenticação |

---

## Município de Demonstração

**Primavera do Planalto - SP** (fictício)
- ID no sistema: `11111111-0000-0000-0000-000000000001`

## Tecnologias

**Backend:** Java 21, Spring Boot 3.2, Spring Security, JPA/Hibernate, PostgreSQL, JWT, Swagger
**Frontend:** React 18, Vite, TypeScript, Tailwind CSS, Recharts, TanStack Query, React Router
**Database:** PostgreSQL 15, UUID, PostGIS (opcional)
