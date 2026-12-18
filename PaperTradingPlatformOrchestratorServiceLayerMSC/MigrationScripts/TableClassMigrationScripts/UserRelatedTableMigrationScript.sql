CREATE TABLE IF NOT EXISTS "PTP_UserEntryTBL" (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username   VARCHAR(64) UNIQUE NOT NULL,
    password   TEXT NOT NULL,
    banned     BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_users_updated_at ON "PTP_UserEntryTBL";
CREATE TRIGGER trg_users_updated_at
BEFORE UPDATE ON "PTP_UserEntryTBL"
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();
