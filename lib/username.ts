/** Same rule as the profiles_username_format check in supabase/migrations/016_private_profiles.sql. */
export const USERNAME_PATTERN = /^[A-Za-z0-9._-]{3,20}$/

export const USERNAME_HINT = 'Use 3 to 20 letters, numbers, dots, dashes or underscores.'
