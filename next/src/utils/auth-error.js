// The message to show for a failed sign-in, sign-up or password request (2026-12-03). The server's
// messages are English and some are unclear ("The selected email is invalid.", "Too Many
// Attempts."); the pages show the result through t(), so each one returned here has a French text.

const CLEARER = {
  'The selected email is invalid.': 'No account uses this email address. Check it, or create an account.',
  'Too Many Attempts.': 'Too many attempts. Please wait a minute and try again.',
};

export function authErrorMessage(err, fallback) {
  if (err?.httpStatus === 429) return CLEARER['Too Many Attempts.'];
  if (err?.httpStatus >= 500) return 'Something went wrong on our side. Please try again in a few minutes.';

  // Laravel validation: the first field's message, not "… (and 1 more error)"
  const fieldErrors = err?.errors && !Array.isArray(err.errors) ? Object.values(err.errors) : [];
  const first = fieldErrors.length && Array.isArray(fieldErrors[0]) ? fieldErrors[0][0] : null;
  const message =
    first ||
    (typeof err?.message === 'string' && err.message) ||
    err?.errors?.[0]?.detail ||
    (typeof err === 'string' && err) ||
    fallback;

  return CLEARER[message] || message;
}
