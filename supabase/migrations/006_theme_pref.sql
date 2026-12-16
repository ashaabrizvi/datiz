-- Theme preference per user: auto follows the device, light is Sunrise, dark is Dusk.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS theme_pref TEXT NOT NULL DEFAULT 'auto'
  CHECK (theme_pref IN ('auto', 'light', 'dark'));

-- Users may change their own theme. The existing "update own profile" policy
-- limits the row; this grant limits the column.
GRANT UPDATE (theme_pref) ON public.profiles TO authenticated;
