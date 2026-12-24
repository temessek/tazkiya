-- Additive. No import, reassignment or removal of legacy entries.
CREATE TABLE IF NOT EXISTS personal_journal (
  owner TEXT PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
  verifier TEXT NOT NULL, consent INTEGER NOT NULL, revision INTEGER NOT NULL DEFAULT 0,
  cipher TEXT NOT NULL, last_write TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS journal_grant (
  owner TEXT PRIMARY KEY REFERENCES personal_journal(owner) ON DELETE CASCADE,
  session_hash TEXT NOT NULL REFERENCES sessions(hash) ON DELETE CASCADE,
  token_hash TEXT NOT NULL, expires INTEGER NOT NULL
);
CREATE TRIGGER IF NOT EXISTS journal_end_on_role_change
AFTER UPDATE OF edition,gone ON profiles
WHEN NEW.pid='p1' AND (NEW.gone<>0 OR COALESCE(NEW.edition,'')<>'adult')
BEGIN
 DELETE FROM journal_grant WHERE owner=NEW.account_id;
END;

CREATE TABLE IF NOT EXISTS journal_google_session (
  session_hash TEXT PRIMARY KEY REFERENCES sessions(hash) ON DELETE CASCADE
);
