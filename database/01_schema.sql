-- =============================================================
-- PrimeCidade 360 - Schema e Extensões
-- =============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- postgis é opcional; se não estiver disponível, use fallback de lat/lng
DO $$
BEGIN
    CREATE EXTENSION IF NOT EXISTS "postgis";
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'PostGIS não disponível, usando fallback lat/lng';
END;
$$;

-- Schema principal
CREATE SCHEMA IF NOT EXISTS cidade360;
SET search_path TO cidade360, public;
