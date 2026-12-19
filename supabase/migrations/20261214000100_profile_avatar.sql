-- Profile photo for admin users ("Mi cuenta"): a small WebP data URL
-- (256 px, a few KB) written by the server with the service role.
alter table public.profiles
  add column if not exists avatar_url text
  check (avatar_url is null or (avatar_url like 'data:image/webp;base64,%' and length(avatar_url) < 200000));
