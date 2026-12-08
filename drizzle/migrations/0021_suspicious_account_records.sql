CREATE TABLE public.suspicious_account_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  email text NOT NULL,
  account_created_at timestamptz NOT NULL,
  email_confirmed_at timestamptz,
  last_sign_in_at timestamptz,
  reason text NOT NULL,
  evidence jsonb NOT NULL DEFAULT '{}'::jsonb,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, reason)
);
GRANT ALL ON public.suspicious_account_records TO service_role;
ALTER TABLE public.suspicious_account_records ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.suspicious_account_records IS 'Server-only evidence about suspicious accounts, saved before any deletion. No client policies by design.';