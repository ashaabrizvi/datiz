// Switches for parts that are built but not ready for the public. See docs/DECISIONS.md.

/** Practice (/challenge). Off until its question bank is reviewed: some answer keys are wrong. */
export const PRACTICE_LIVE: boolean = false

/** Email sign up, email sign in and password reset. Turn on after docs/DOMAIN_SWITCH.md 3.3 works. */
export const EMAIL_AUTH_LIVE: boolean = false

/** The daily email: the opt in, and the hourly job that sends it. Turn on after docs/DOMAIN_SWITCH.md 3.5. */
export const DAILY_REMINDER_LIVE: boolean = false
