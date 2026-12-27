-- PrimeCidade 360 - estrutura completa do banco.
-- Depois de aplicada, nao edite: crie uma nova migracao (V4, V5...).

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;

CREATE TYPE public.perfil_usuario AS ENUM (
    'ADMIN',
    'GESTOR',
    'CIDADAO',
    'VEREADOR'
);

CREATE TYPE public.periodicidade_indicador AS ENUM (
    'MENSAL',
    'TRIMESTRAL',
    'ANUAL'
);

CREATE TYPE public.prioridade_denuncia AS ENUM (
    'BAIXA',
    'MEDIA',
    'ALTA',
    'URGENTE'
);

CREATE TYPE public.status_denuncia AS ENUM (
    'ABERTA',
    'EM_ANALISE',
    'EM_ANDAMENTO',
    'RESOLVIDA',
    'ARQUIVADA'
);

CREATE TYPE public.status_obra AS ENUM (
    'PLANEJADA',
    'EM_EXECUCAO',
    'CONCLUIDA',
    'PARALISADA',
    'CANCELADA'
);

CREATE TABLE public.aceite_termos (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    usuario_id uuid NOT NULL,
    versao character varying(20) DEFAULT '1.0'::character varying NOT NULL,
    ip character varying(45),
    user_agent text,
    aceito_em timestamp without time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.atualizacoes_denuncia (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    denuncia_id uuid NOT NULL,
    status_anterior public.status_denuncia,
    status_novo public.status_denuncia NOT NULL,
    comentario text,
    usuario_id uuid,
    criado_em timestamp without time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.bairros (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    municipio_id uuid NOT NULL,
    nome character varying(150) NOT NULL,
    populacao integer,
    area_km2 numeric(8,2),
    latitude numeric(10,7),
    longitude numeric(10,7),
    criado_em timestamp without time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.categorias_indicador (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    nome character varying(100) NOT NULL,
    icone character varying(50),
    cor character varying(20),
    descricao text,
    ordem smallint DEFAULT 0 NOT NULL
);

CREATE TABLE public.contratos (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    municipio_id uuid NOT NULL,
    numero character varying(50) NOT NULL,
    objeto text NOT NULL,
    fornecedor_nome character varying(200) NOT NULL,
    fornecedor_cnpj character varying(20),
    valor numeric(15,2) NOT NULL,
    data_assinatura date,
    data_inicio date,
    data_fim date,
    modalidade character varying(100),
    status character varying(50),
    link_documento text,
    criado_em timestamp without time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.denuncias (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    municipio_id uuid NOT NULL,
    bairro_id uuid,
    protocolo character varying(20) NOT NULL,
    titulo character varying(300) NOT NULL,
    descricao text NOT NULL,
    categoria character varying(100),
    status character varying(20) DEFAULT 'ABERTA'::public.status_denuncia NOT NULL,
    prioridade character varying(20) DEFAULT 'MEDIA'::public.prioridade_denuncia NOT NULL,
    foto_url text,
    latitude numeric(10,7),
    longitude numeric(10,7),
    nome_cidadao character varying(150),
    email_cidadao character varying(200),
    criado_em timestamp without time zone DEFAULT now() NOT NULL,
    atualizado_em timestamp without time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.despesas (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    municipio_id uuid NOT NULL,
    descricao text NOT NULL,
    categoria character varying(100),
    valor numeric(15,2) NOT NULL,
    data_despesa date NOT NULL,
    credor character varying(200),
    numero_empenho character varying(50),
    fonte_recurso character varying(100),
    criado_em timestamp without time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.empresas (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    municipio_id uuid NOT NULL,
    municipe_id uuid,
    cnpj character varying(18),
    razao_social character varying(300) NOT NULL,
    nome_fantasia character varying(200),
    atividade character varying(100),
    cnae character varying(10),
    endereco character varying(400),
    bairro character varying(100),
    regime_tributario character varying(30),
    iss_fixo_mensal numeric(10,2),
    situacao character varying(20) DEFAULT 'Ativa'::character varying,
    data_abertura date,
    criado_em timestamp without time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.estados (
    cd_uf character(2) NOT NULL,
    nm_uf character varying(50) NOT NULL,
    sigla_uf character(2) NOT NULL,
    cd_regiao character(1) NOT NULL,
    nm_regiao character varying(50) NOT NULL,
    sigla_rg character(2) NOT NULL,
    area_km2 numeric(15,3)
);

CREATE TABLE public.ibge_populacao_municipio (
    id integer NOT NULL,
    ano smallint NOT NULL,
    sigla_uf character(2) NOT NULL,
    cd_mun character varying(7) NOT NULL,
    populacao integer NOT NULL
);

CREATE SEQUENCE public.ibge_populacao_municipio_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.ibge_populacao_municipio_id_seq OWNED BY public.ibge_populacao_municipio.id;

CREATE TABLE public.ibge_regioes (
    cd_regiao character(1) NOT NULL,
    nm_regiao character varying(50) NOT NULL,
    sigla_rg character(2) NOT NULL,
    area_km2 numeric(15,3)
);

CREATE TABLE public.ibge_rg_imediatas (
    cd_rgi character varying(6) NOT NULL,
    nm_rgi character varying(100) NOT NULL,
    cd_rgint character varying(4) NOT NULL,
    nm_rgint character varying(100) NOT NULL,
    cd_uf character(2) NOT NULL,
    nm_uf character varying(50) NOT NULL,
    sigla_uf character(2) NOT NULL,
    area_km2 numeric(15,3)
);

CREATE TABLE public.ibge_rg_intermediarias (
    cd_rgint character varying(4) NOT NULL,
    nm_rgint character varying(100) NOT NULL,
    cd_uf character(2) NOT NULL,
    nm_uf character varying(50) NOT NULL,
    sigla_uf character(2) NOT NULL,
    area_km2 numeric(15,3)
);

CREATE TABLE public.imoveis (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    municipio_id uuid NOT NULL,
    municipe_id uuid,
    inscricao character varying(30) NOT NULL,
    tipo character varying(30) DEFAULT 'Residencial'::character varying NOT NULL,
    logradouro character varying(300),
    numero character varying(20),
    complemento character varying(100),
    bairro character varying(100),
    area_terreno numeric(10,2),
    area_construida numeric(10,2),
    valor_venal numeric(14,2),
    aliquota_iptu numeric(5,4) DEFAULT 0.005,
    iptu_anual numeric(12,2),
    situacao character varying(20) DEFAULT 'Regular'::character varying,
    criado_em timestamp without time zone DEFAULT now() NOT NULL,
    empresa_id uuid,
    taxa_iluminacao numeric(12,2)
);

CREATE TABLE public.impostos_empresa (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    empresa_id uuid NOT NULL,
    municipio_id uuid NOT NULL,
    tipo character varying(60) NOT NULL,
    descricao character varying(300),
    competencia date NOT NULL,
    vencimento date NOT NULL,
    valor numeric(12,2) NOT NULL,
    status character varying(20) DEFAULT 'PENDENTE'::character varying NOT NULL,
    data_pagamento date,
    valor_pago numeric(12,2),
    observacao text,
    criado_em timestamp without time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.impostos_municipe (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    municipe_id uuid NOT NULL,
    municipio_id uuid NOT NULL,
    tipo character varying(60) NOT NULL,
    descricao character varying(300),
    competencia date NOT NULL,
    vencimento date NOT NULL,
    valor numeric(12,2) NOT NULL,
    status character varying(20) DEFAULT 'PENDENTE'::character varying NOT NULL,
    data_pagamento date,
    valor_pago numeric(12,2),
    observacao text,
    criado_em timestamp without time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.indicadores (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    categoria_id uuid NOT NULL,
    nome character varying(200) NOT NULL,
    descricao text,
    unidade_medida character varying(50),
    meta_valor numeric(15,4),
    meta_ano smallint,
    fonte character varying(200),
    periodicidade public.periodicidade_indicador DEFAULT 'MENSAL'::public.periodicidade_indicador NOT NULL,
    criado_em timestamp without time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.municipes (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    municipio_id uuid NOT NULL,
    nome character varying(200) NOT NULL,
    cpf character varying(14),
    data_nascimento date,
    sexo character varying(20),
    estado_civil character varying(30),
    naturalidade character varying(100),
    nacionalidade character varying(50) DEFAULT 'Brasileiro(a)'::character varying,
    telefone character varying(20),
    celular character varying(20),
    email character varying(200),
    cep character varying(10),
    logradouro character varying(300),
    numero character varying(20),
    complemento character varying(100),
    bairro character varying(100),
    cidade character varying(100),
    uf character(2),
    rg character varying(30),
    rg_orgao_emissor character varying(30),
    rg_data_emissao date,
    titulo_eleitor character varying(20),
    zona_eleitoral character varying(10),
    secao_eleitoral character varying(10),
    pis_pasep character varying(20),
    nis character varying(20),
    cns character varying(20),
    deficiencia character varying(30),
    escolaridade character varying(60),
    renda_familiar numeric(12,2),
    situacao_ocupacional character varying(40),
    observacoes text,
    ativo boolean DEFAULT true NOT NULL,
    criado_em timestamp without time zone DEFAULT now() NOT NULL,
    atualizado_em timestamp without time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.municipios (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    nome character varying(150) NOT NULL,
    estado character(2) NOT NULL,
    codigo_ibge character varying(10),
    populacao integer,
    area_km2 numeric(10,2),
    latitude numeric(10,7),
    longitude numeric(10,7),
    brasao_url text,
    criado_em timestamp without time zone DEFAULT now() NOT NULL,
    atualizado_em timestamp without time zone DEFAULT now() NOT NULL,
    cnpj character varying(18)
);

CREATE TABLE public.municipios_ibge (
    cd_mun character varying(7) NOT NULL,
    nm_mun character varying(150) NOT NULL,
    sigla_uf character(2) NOT NULL,
    cd_uf character(2) NOT NULL,
    cd_rgi character varying(6),
    nm_rgi character varying(100),
    cd_rgint character varying(4),
    nm_rgint character varying(100),
    cd_concurb character varying(10),
    nm_concurb character varying(150),
    area_km2 numeric(15,3),
    populacao integer
);

CREATE TABLE public.noticias (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    municipio_id uuid NOT NULL,
    titulo character varying(300) NOT NULL,
    resumo text,
    conteudo text,
    imagem_url text,
    publicado boolean DEFAULT false NOT NULL,
    data_publicacao timestamp without time zone,
    categoria character varying(100),
    criado_em timestamp without time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.obras (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    municipio_id uuid NOT NULL,
    bairro_id uuid,
    titulo character varying(300) NOT NULL,
    descricao text,
    categoria character varying(100),
    valor_contrato numeric(15,2),
    valor_executado numeric(15,2) DEFAULT 0,
    percentual_execucao numeric(5,2) DEFAULT 0,
    data_inicio date,
    data_prevista_fim date,
    data_conclusao date,
    status character varying(20) DEFAULT 'PLANEJADA'::public.status_obra NOT NULL,
    latitude numeric(10,7),
    longitude numeric(10,7),
    responsavel character varying(200),
    criado_em timestamp without time zone DEFAULT now() NOT NULL,
    atualizado_em timestamp without time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.receitas (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    municipio_id uuid NOT NULL,
    descricao text NOT NULL,
    categoria character varying(100),
    valor numeric(15,2) NOT NULL,
    data_receita date NOT NULL,
    fonte character varying(200),
    criado_em timestamp without time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.registros_modulo (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    municipio_id uuid NOT NULL,
    modulo character varying(50) NOT NULL,
    funcionalidade character varying(100) NOT NULL,
    titulo character varying(500) NOT NULL,
    status character varying(50),
    dados text DEFAULT '{}'::text NOT NULL,
    criado_em timestamp without time zone DEFAULT now() NOT NULL,
    atualizado_em timestamp without time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.usuarios (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    nome character varying(150) NOT NULL,
    email character varying(200) NOT NULL,
    senha_hash character varying(255) NOT NULL,
    perfil character varying(20) DEFAULT 'CIDADAO'::public.perfil_usuario NOT NULL,
    municipio_id uuid,
    ativo boolean DEFAULT true NOT NULL,
    criado_em timestamp without time zone DEFAULT now() NOT NULL,
    atualizado_em timestamp without time zone DEFAULT now() NOT NULL,
    token_ativacao character varying(100),
    token_ativacao_expiracao timestamp without time zone
);

CREATE TABLE public.valores_indicador (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    indicador_id uuid NOT NULL,
    bairro_id uuid,
    valor numeric(15,4) NOT NULL,
    data_referencia date NOT NULL,
    observacao text,
    criado_em timestamp without time zone DEFAULT now() NOT NULL,
    municipio_id uuid NOT NULL
);

ALTER TABLE ONLY public.ibge_populacao_municipio ALTER COLUMN id SET DEFAULT nextval('public.ibge_populacao_municipio_id_seq'::regclass);

ALTER TABLE ONLY public.aceite_termos
    ADD CONSTRAINT aceite_termos_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.atualizacoes_denuncia
    ADD CONSTRAINT atualizacoes_denuncia_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.bairros
    ADD CONSTRAINT bairros_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.categorias_indicador
    ADD CONSTRAINT categorias_indicador_nome_key UNIQUE (nome);

ALTER TABLE ONLY public.categorias_indicador
    ADD CONSTRAINT categorias_indicador_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.contratos
    ADD CONSTRAINT contratos_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.denuncias
    ADD CONSTRAINT denuncias_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.denuncias
    ADD CONSTRAINT denuncias_protocolo_key UNIQUE (protocolo);

ALTER TABLE ONLY public.despesas
    ADD CONSTRAINT despesas_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.empresas
    ADD CONSTRAINT empresas_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.estados
    ADD CONSTRAINT estados_pkey PRIMARY KEY (cd_uf);

ALTER TABLE ONLY public.estados
    ADD CONSTRAINT estados_sigla_uf_key UNIQUE (sigla_uf);

ALTER TABLE ONLY public.ibge_populacao_municipio
    ADD CONSTRAINT ibge_populacao_municipio_ano_cd_mun_key UNIQUE (ano, cd_mun);

ALTER TABLE ONLY public.ibge_populacao_municipio
    ADD CONSTRAINT ibge_populacao_municipio_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.ibge_regioes
    ADD CONSTRAINT ibge_regioes_pkey PRIMARY KEY (cd_regiao);

ALTER TABLE ONLY public.ibge_rg_imediatas
    ADD CONSTRAINT ibge_rg_imediatas_pkey PRIMARY KEY (cd_rgi);

ALTER TABLE ONLY public.ibge_rg_intermediarias
    ADD CONSTRAINT ibge_rg_intermediarias_pkey PRIMARY KEY (cd_rgint);

ALTER TABLE ONLY public.imoveis
    ADD CONSTRAINT imoveis_inscricao_key UNIQUE (inscricao);

ALTER TABLE ONLY public.imoveis
    ADD CONSTRAINT imoveis_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.impostos_empresa
    ADD CONSTRAINT impostos_empresa_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.impostos_municipe
    ADD CONSTRAINT impostos_municipe_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.indicadores
    ADD CONSTRAINT indicadores_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.municipes
    ADD CONSTRAINT municipes_municipio_id_cpf_key UNIQUE (municipio_id, cpf);

ALTER TABLE ONLY public.municipes
    ADD CONSTRAINT municipes_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.municipios
    ADD CONSTRAINT municipios_codigo_ibge_key UNIQUE (codigo_ibge);

ALTER TABLE ONLY public.municipios_ibge
    ADD CONSTRAINT municipios_ibge_pkey PRIMARY KEY (cd_mun);

ALTER TABLE ONLY public.municipios
    ADD CONSTRAINT municipios_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.noticias
    ADD CONSTRAINT noticias_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.obras
    ADD CONSTRAINT obras_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.receitas
    ADD CONSTRAINT receitas_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.registros_modulo
    ADD CONSTRAINT registros_modulo_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_email_key UNIQUE (email);

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_token_ativacao_key UNIQUE (token_ativacao);

ALTER TABLE ONLY public.valores_indicador
    ADD CONSTRAINT valores_indicador_pkey PRIMARY KEY (id);

CREATE INDEX idx_aceite_termos_usuario ON public.aceite_termos USING btree (usuario_id);

CREATE INDEX idx_atu_denuncia ON public.atualizacoes_denuncia USING btree (denuncia_id);

CREATE INDEX idx_atu_usuario ON public.atualizacoes_denuncia USING btree (usuario_id);

CREATE INDEX idx_bairros_municipio ON public.bairros USING btree (municipio_id);

CREATE INDEX idx_bairros_nome ON public.bairros USING btree (nome);

CREATE INDEX idx_contratos_data ON public.contratos USING btree (data_assinatura DESC);

CREATE INDEX idx_contratos_fornecedor ON public.contratos USING btree (fornecedor_cnpj);

CREATE INDEX idx_contratos_municipio ON public.contratos USING btree (municipio_id);

CREATE INDEX idx_contratos_numero ON public.contratos USING btree (numero);

CREATE INDEX idx_contratos_status ON public.contratos USING btree (status);

CREATE INDEX idx_denuncias_bairro ON public.denuncias USING btree (bairro_id);

CREATE INDEX idx_denuncias_criado_em ON public.denuncias USING btree (criado_em DESC);

CREATE INDEX idx_denuncias_email ON public.denuncias USING btree (email_cidadao);

CREATE INDEX idx_denuncias_municipio ON public.denuncias USING btree (municipio_id);

CREATE INDEX idx_denuncias_prioridade ON public.denuncias USING btree (prioridade);

CREATE INDEX idx_denuncias_protocolo ON public.denuncias USING btree (protocolo);

CREATE INDEX idx_denuncias_status ON public.denuncias USING btree (status);

CREATE INDEX idx_despesas_categoria ON public.despesas USING btree (categoria);

CREATE INDEX idx_despesas_data ON public.despesas USING btree (data_despesa DESC);

CREATE INDEX idx_despesas_empenho ON public.despesas USING btree (numero_empenho);

CREATE INDEX idx_despesas_municipio ON public.despesas USING btree (municipio_id);

CREATE INDEX idx_empresas_municipe ON public.empresas USING btree (municipe_id);

CREATE INDEX idx_empresas_municipio ON public.empresas USING btree (municipio_id);

CREATE INDEX idx_imoveis_empresa ON public.imoveis USING btree (empresa_id);

CREATE INDEX idx_imoveis_municipe ON public.imoveis USING btree (municipe_id);

CREATE INDEX idx_imoveis_municipio ON public.imoveis USING btree (municipio_id);

CREATE INDEX idx_impostos_empresa_empresa ON public.impostos_empresa USING btree (empresa_id);

CREATE INDEX idx_impostos_empresa_municipio ON public.impostos_empresa USING btree (municipio_id);

CREATE INDEX idx_impostos_empresa_status ON public.impostos_empresa USING btree (status);

CREATE INDEX idx_impostos_municipe_municipe ON public.impostos_municipe USING btree (municipe_id);

CREATE INDEX idx_impostos_municipe_municipio ON public.impostos_municipe USING btree (municipio_id);

CREATE INDEX idx_impostos_municipe_status ON public.impostos_municipe USING btree (status);

CREATE INDEX idx_indicadores_categoria ON public.indicadores USING btree (categoria_id);

CREATE INDEX idx_indicadores_nome ON public.indicadores USING btree (nome);

CREATE INDEX idx_municipes_cpf ON public.municipes USING btree (cpf);

CREATE INDEX idx_municipes_municipio ON public.municipes USING btree (municipio_id);

CREATE INDEX idx_municipes_nome ON public.municipes USING btree (municipio_id, nome);

CREATE INDEX idx_municipios_ibge_cd_uf ON public.municipios_ibge USING btree (cd_uf);

CREATE INDEX idx_municipios_ibge_nome ON public.municipios_ibge USING btree (nm_mun);

CREATE INDEX idx_municipios_ibge_uf ON public.municipios_ibge USING btree (sigla_uf);

CREATE INDEX idx_noticias_categoria ON public.noticias USING btree (categoria);

CREATE INDEX idx_noticias_data_pub ON public.noticias USING btree (data_publicacao DESC);

CREATE INDEX idx_noticias_municipio ON public.noticias USING btree (municipio_id);

CREATE INDEX idx_noticias_publicado ON public.noticias USING btree (publicado);

CREATE INDEX idx_obras_bairro ON public.obras USING btree (bairro_id);

CREATE INDEX idx_obras_categoria ON public.obras USING btree (categoria);

CREATE INDEX idx_obras_data_inicio ON public.obras USING btree (data_inicio);

CREATE INDEX idx_obras_municipio ON public.obras USING btree (municipio_id);

CREATE INDEX idx_obras_status ON public.obras USING btree (status);

CREATE INDEX idx_pop_mun_ano ON public.ibge_populacao_municipio USING btree (ano);

CREATE INDEX idx_pop_mun_cd_mun ON public.ibge_populacao_municipio USING btree (cd_mun);

CREATE INDEX idx_pop_mun_uf_ano ON public.ibge_populacao_municipio USING btree (sigla_uf, ano);

CREATE INDEX idx_receitas_categoria ON public.receitas USING btree (categoria);

CREATE INDEX idx_receitas_data ON public.receitas USING btree (data_receita DESC);

CREATE INDEX idx_receitas_municipio ON public.receitas USING btree (municipio_id);

CREATE INDEX idx_reg_modulo_lookup ON public.registros_modulo USING btree (municipio_id, modulo, funcionalidade);

CREATE INDEX idx_reg_modulo_municipio ON public.registros_modulo USING btree (municipio_id);

CREATE INDEX idx_reg_modulo_stats ON public.registros_modulo USING btree (municipio_id, modulo);

CREATE INDEX idx_usuarios_ativo ON public.usuarios USING btree (ativo);

CREATE INDEX idx_usuarios_email ON public.usuarios USING btree (email);

CREATE INDEX idx_usuarios_municipio ON public.usuarios USING btree (municipio_id);

CREATE INDEX idx_usuarios_perfil ON public.usuarios USING btree (perfil);

CREATE INDEX idx_valores_bairro ON public.valores_indicador USING btree (bairro_id);

CREATE INDEX idx_valores_data ON public.valores_indicador USING btree (data_referencia DESC);

CREATE INDEX idx_valores_ind_data ON public.valores_indicador USING btree (indicador_id, data_referencia DESC);

CREATE INDEX idx_valores_indicador ON public.valores_indicador USING btree (indicador_id);

CREATE INDEX idx_valores_mun_ind_data ON public.valores_indicador USING btree (municipio_id, indicador_id, data_referencia DESC);

CREATE INDEX idx_valores_municipio ON public.valores_indicador USING btree (municipio_id);

ALTER TABLE ONLY public.aceite_termos
    ADD CONSTRAINT aceite_termos_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.atualizacoes_denuncia
    ADD CONSTRAINT atualizacoes_denuncia_denuncia_id_fkey FOREIGN KEY (denuncia_id) REFERENCES public.denuncias(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.atualizacoes_denuncia
    ADD CONSTRAINT atualizacoes_denuncia_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.bairros
    ADD CONSTRAINT bairros_municipio_id_fkey FOREIGN KEY (municipio_id) REFERENCES public.municipios(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.contratos
    ADD CONSTRAINT contratos_municipio_id_fkey FOREIGN KEY (municipio_id) REFERENCES public.municipios(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.denuncias
    ADD CONSTRAINT denuncias_bairro_id_fkey FOREIGN KEY (bairro_id) REFERENCES public.bairros(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.denuncias
    ADD CONSTRAINT denuncias_municipio_id_fkey FOREIGN KEY (municipio_id) REFERENCES public.municipios(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.despesas
    ADD CONSTRAINT despesas_municipio_id_fkey FOREIGN KEY (municipio_id) REFERENCES public.municipios(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.empresas
    ADD CONSTRAINT empresas_municipe_id_fkey FOREIGN KEY (municipe_id) REFERENCES public.municipes(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.empresas
    ADD CONSTRAINT empresas_municipio_id_fkey FOREIGN KEY (municipio_id) REFERENCES public.municipios(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.estados
    ADD CONSTRAINT estados_cd_regiao_fkey FOREIGN KEY (cd_regiao) REFERENCES public.ibge_regioes(cd_regiao);

ALTER TABLE ONLY public.ibge_populacao_municipio
    ADD CONSTRAINT ibge_populacao_municipio_cd_mun_fkey FOREIGN KEY (cd_mun) REFERENCES public.municipios_ibge(cd_mun) ON DELETE CASCADE;

ALTER TABLE ONLY public.ibge_rg_imediatas
    ADD CONSTRAINT ibge_rg_imediatas_cd_rgint_fkey FOREIGN KEY (cd_rgint) REFERENCES public.ibge_rg_intermediarias(cd_rgint);

ALTER TABLE ONLY public.ibge_rg_imediatas
    ADD CONSTRAINT ibge_rg_imediatas_cd_uf_fkey FOREIGN KEY (cd_uf) REFERENCES public.estados(cd_uf);

ALTER TABLE ONLY public.ibge_rg_intermediarias
    ADD CONSTRAINT ibge_rg_intermediarias_cd_uf_fkey FOREIGN KEY (cd_uf) REFERENCES public.estados(cd_uf);

ALTER TABLE ONLY public.imoveis
    ADD CONSTRAINT imoveis_empresa_id_fkey FOREIGN KEY (empresa_id) REFERENCES public.empresas(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.imoveis
    ADD CONSTRAINT imoveis_municipe_id_fkey FOREIGN KEY (municipe_id) REFERENCES public.municipes(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.imoveis
    ADD CONSTRAINT imoveis_municipio_id_fkey FOREIGN KEY (municipio_id) REFERENCES public.municipios(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.impostos_empresa
    ADD CONSTRAINT impostos_empresa_empresa_id_fkey FOREIGN KEY (empresa_id) REFERENCES public.empresas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.impostos_empresa
    ADD CONSTRAINT impostos_empresa_municipio_id_fkey FOREIGN KEY (municipio_id) REFERENCES public.municipios(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.impostos_municipe
    ADD CONSTRAINT impostos_municipe_municipe_id_fkey FOREIGN KEY (municipe_id) REFERENCES public.municipes(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.impostos_municipe
    ADD CONSTRAINT impostos_municipe_municipio_id_fkey FOREIGN KEY (municipio_id) REFERENCES public.municipios(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.indicadores
    ADD CONSTRAINT indicadores_categoria_id_fkey FOREIGN KEY (categoria_id) REFERENCES public.categorias_indicador(id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.municipes
    ADD CONSTRAINT municipes_municipio_id_fkey FOREIGN KEY (municipio_id) REFERENCES public.municipios(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.municipios_ibge
    ADD CONSTRAINT municipios_ibge_cd_uf_fkey FOREIGN KEY (cd_uf) REFERENCES public.estados(cd_uf);

ALTER TABLE ONLY public.noticias
    ADD CONSTRAINT noticias_municipio_id_fkey FOREIGN KEY (municipio_id) REFERENCES public.municipios(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.obras
    ADD CONSTRAINT obras_bairro_id_fkey FOREIGN KEY (bairro_id) REFERENCES public.bairros(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.obras
    ADD CONSTRAINT obras_municipio_id_fkey FOREIGN KEY (municipio_id) REFERENCES public.municipios(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.receitas
    ADD CONSTRAINT receitas_municipio_id_fkey FOREIGN KEY (municipio_id) REFERENCES public.municipios(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.registros_modulo
    ADD CONSTRAINT registros_modulo_municipio_id_fkey FOREIGN KEY (municipio_id) REFERENCES public.municipios(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_municipio_id_fkey FOREIGN KEY (municipio_id) REFERENCES public.municipios(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.valores_indicador
    ADD CONSTRAINT valores_indicador_bairro_id_fkey FOREIGN KEY (bairro_id) REFERENCES public.bairros(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.valores_indicador
    ADD CONSTRAINT valores_indicador_indicador_id_fkey FOREIGN KEY (indicador_id) REFERENCES public.indicadores(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.valores_indicador
    ADD CONSTRAINT valores_indicador_municipio_id_fkey FOREIGN KEY (municipio_id) REFERENCES public.municipios(id) ON DELETE CASCADE;
