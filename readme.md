# Cidade360

Plataforma de inteligência municipal com visão  da cidade. Gerencia obras, indicadores, transparência pública, denúncias de cidadãos e notícias municipais.

## Estrutura do Projeto

```
primecidade360/
├── database/          # Scripts SQL e Docker Compose para PostgreSQL
├── backend/           # API REST em Spring Boot 3.2 + Java 21
└── frontend/          # SPA React + Vite + TypeScript + Tailwind CSS
```

## Pré-requisitos

- Docker e Docker Compose (para o banco de dados)
- Java 21 + Maven 3.9+ (para o backend)
- Node.js 20+ + npm (para o frontend)

---

## 1. Banco de Dados

```bash
cd database
docker-compose up -d
```

O PostgreSQL iniciará na porta **5432** com:
- Database: `primecidade360`
- Usuário: `primecidade360`
- Senha: `primecidade360@2024`

Os scripts SQL são executados automaticamente na ordem:
1. `01_schema.sql` — extensões e schema
2. `02_tables.sql` — tabelas
3. `03_indexes.sql` — índices
4. `04_seed_data.sql` — dados de São José do Rio Preto

---

## 2. Backend (Spring Boot)

Na primeira vez, crie o arquivo de configuração e preencha as senhas e a chave JWT:

```bash
cd backend
cp -n .env.example .env
```

Depois, inicie a API a partir da pasta `backend`:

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
| POST | `/api/v1/denuncias` | Registrar denúncia |
| GET | `/api/v1/denuncias/{protocolo}` | Acompanhar denúncia |
| GET | `/api/v1/transparencia/contratos` | Contratos públicos |
| GET | `/api/v1/transparencia/despesas` | Despesas |
| GET | `/api/v1/transparencia/receitas` | Receitas |
| GET | `/api/v1/noticias` | Notícias publicadas |

### Credenciais de teste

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

### Modo offline (mock data)

O frontend funciona **sem o backend** usando dados mock realistas. Basta acessar http://localhost:5173 sem o backend rodando.

### Páginas

| Rota | Página |
|------|--------|
| `/` | Dashboard com KPIs e gráficos |
| `/obras` | Obras públicas com filtros |
| `/indicadores` | Indicadores por categoria |
| `/denuncias` | Registrar/acompanhar denúncia |
| `/transparencia` | Contratos, despesas, receitas |
| `/noticias` | Notícias municipais |
| `/login` | Autenticação |

---

## Município de Demonstração

**São José do Rio Preto - SP**
- Código IBGE: 3549805
- População: ~469.000 habitantes
- ID no sistema: `11111111-0000-0000-0000-000000000001`

## Tecnologias

**Backend:** Java 21, Spring Boot 3.2, Spring Security, JPA/Hibernate, PostgreSQL, JWT, Swagger
**Frontend:** React 18, Vite, TypeScript, Tailwind CSS, Recharts, TanStack Query, React Router
**Database:** PostgreSQL 15, UUID, PostGIS (opcional)
