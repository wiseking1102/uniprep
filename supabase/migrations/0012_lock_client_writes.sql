-- Attempts are written only by the server (secret key). Without this a signed-in
-- user could edit expires_at or status on their own attempt through the REST API.
drop policy if exists attempts_insert_own on public.attempts;
drop policy if exists attempts_update_own on public.attempts;
revoke insert, update, delete on public.attempts from authenticated;
-- Visitors never write directly to any table.
revoke insert, update, delete on all tables in schema public from anon;
