import { insforge } from './insforge';

// ── Sign Up ────────────────────────────────────────────────────────────────
export async function signUp({ email, password, fullName }) {
  const { data, error } = await insforge.auth.signUp({
    email,
    password,
    name: fullName,
    redirectTo: `${window.location.origin}/account`,
  });
  if (error) throw new Error(error.message);
  return data;
}

// ── Sign In ────────────────────────────────────────────────────────────────
export async function signIn({ email, password }) {
  const { data, error } = await insforge.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  return data;
}

// ── Sign Out ───────────────────────────────────────────────────────────────
export async function signOut() {
  const { error } = await insforge.auth.signOut();
  if (error) throw new Error(error.message);
}

// ── Get current user (refreshes session automatically) ────────────────────
export async function getCurrentUser() {
  const { data, error } = await insforge.auth.getCurrentUser();
  if (error) return null;
  return data?.user ?? null;
}

// ── Send password reset email ──────────────────────────────────────────────
export async function sendResetPasswordEmail(email) {
  const { data, error } = await insforge.auth.sendResetPasswordEmail({
    email,
    redirectTo: `${window.location.origin}/account?reset=1`,
  });
  if (error) throw new Error(error.message);
  return data;
}

// ── Verify email OTP code ─────────────────────────────────────────────────
export async function verifyEmail({ email, otp }) {
  const { data, error } = await insforge.auth.verifyEmail({ email, otp });
  if (error) throw new Error(error.message);
  return data;
}

// ── Resend verification email ─────────────────────────────────────────────
export async function resendVerificationEmail(email) {
  const { data, error } = await insforge.auth.resendVerificationEmail({ email });
  if (error) throw new Error(error.message);
  return data;
}

// ── Get / Set profile ─────────────────────────────────────────────────────
export async function getProfile(userId) {
  const { data, error } = await insforge.auth.getProfile(userId);
  if (error) throw new Error(error.message);
  return data;
}

export async function setProfile(fields) {
  const { data, error } = await insforge.auth.setProfile(fields);
  if (error) throw new Error(error.message);
  return data;
}
