-- Pixelcoder profile edit (applied 2026-12-02)
-- Username/password change without GoTrue: session id + current password is the gate.

CREATE OR REPLACE FUNCTION public.pixelcoder_update_credentials(
  p_user_id uuid,
  p_current_password text,
  p_new_username text DEFAULT NULL,
  p_new_password text DEFAULT NULL
)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $fn$
DECLARE
  v_row public.pixelcoder_profiles%ROWTYPE;
  v_old_username TEXT;
  v_new_username TEXT := NULLIF(btrim(COALESCE(p_new_username, '')), '');
  v_new_password TEXT := NULLIF(COALESCE(p_new_password, ''), '');
BEGIN
  SELECT * INTO v_row FROM public.pixelcoder_profiles WHERE id = p_user_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Akun tidak ditemukan';
  END IF;

  IF v_row.password_hash IS NULL
     OR v_row.password_hash = ''
     OR v_row.password_hash <> crypt(COALESCE(p_current_password, ''), v_row.password_hash) THEN
    RAISE EXCEPTION 'Password saat ini tidak valid';
  END IF;

  IF v_new_username IS NOT NULL THEN
    IF v_new_username !~ '^[A-Za-z0-9_.-]{3,20}$' THEN
      RAISE EXCEPTION 'Username 3-20 karakter: huruf, angka, titik, garis bawah, strip';
    END IF;
    IF lower(v_new_username) <> lower(v_row.username)
       AND EXISTS (SELECT 1 FROM public.pixelcoder_profiles WHERE lower(username) = lower(v_new_username)) THEN
      RAISE EXCEPTION 'Username sudah terdaftar';
    END IF;
  END IF;

  IF v_new_password IS NOT NULL AND length(v_new_password) < 4 THEN
    RAISE EXCEPTION 'Password minimal 4 karakter';
  END IF;

  v_old_username := v_row.username;

  UPDATE public.pixelcoder_profiles
     SET username = COALESCE(v_new_username, username),
         password_hash = CASE
           WHEN v_new_password IS NULL THEN password_hash
           ELSE crypt(v_new_password, gen_salt('bf'))
         END,
         updated_at = now()
   WHERE id = p_user_id
  RETURNING * INTO v_row;

  IF v_new_username IS NOT NULL AND v_new_username <> v_old_username THEN
    UPDATE public.pixelcoder_pvp_matches
       SET player1_username = v_row.username
     WHERE lower(player1_username) = lower(v_old_username);
    UPDATE public.pixelcoder_pvp_matches
       SET player2_username = v_row.username
     WHERE lower(player2_username) = lower(v_old_username);
  END IF;

  RETURN jsonb_build_object(
    'id', v_row.id,
    'username', v_row.username,
    'email', v_row.email,
    'role', v_row.role
  );
END;
$fn$;

REVOKE ALL ON FUNCTION public.pixelcoder_update_credentials(uuid, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.pixelcoder_update_credentials(uuid, text, text, text) TO anon, authenticated;
