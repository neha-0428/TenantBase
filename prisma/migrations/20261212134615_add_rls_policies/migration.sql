-- This is an empty migration.

-- 1. Creates a non-priviledged role that cannot bypass RLS (solves Neon DB owner BYPASSRLS)

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'tenantbase_app') THEN
        CREATE ROLE tenantbase_app NOLOGIN NOBYPASSRLS;
    END IF;
END;
$$;

GRANT USAGE ON SCHEMA public TO tenantbase_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO tenantbase_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO tenantbase_app;


-- Allow the current Neon connection role (neondb_owner) to switch to tenantbase_app per transaction
DO $$
BEGIN
    EXECUTE format('GRANT tenantbase_app TO %I', current_user);
END;
$$;

-- 2. Enable & force RLS on Document
ALTER TABLE "Document" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Document" FORCE ROW LEVEL SECURITY;

CREATE POLICY document_tenant_isolation ON "Document"
FOR ALL
USING ("tenantId" = current_setting('app.current_tenantId', true))
WITH CHECK ("tenantId" = current_setting('app.current_tenantId', true));

ALTER TABLE "Blueprint" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Blueprint" FORCE ROW LEVEL SECURITY;

CREATE POLICY blueprint_tenant_isolation ON "Blueprint"
FOR ALL
USING ("tenantId" = current_setting('app.current_tenantId', true))
WITH CHECK ("tenantId" = current_setting('app.current_tenantId', true));