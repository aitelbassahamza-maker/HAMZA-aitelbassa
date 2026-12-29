export type SignUpInput = {
  email: string; password: string; locale: string;
  full_name: string; business_name: string; category: string; city: string; phone: string;
};
export type AuthCode = 'ok' | 'confirm_email' | 'email_taken' | 'bad_credentials' | 'too_many' | 'expired' | 'failed';

export interface AuthProvider {
  /** Id of the signed-in user, verified on the server. */
  currentUserId(): Promise<string | null>;
  signUp(input: SignUpInput): Promise<AuthCode>;
  signIn(email: string, password: string): Promise<AuthCode>;
  signOut(): Promise<void>;
  requestReset(email: string, locale: string): Promise<AuthCode>;
  /** Exchanges the token of an email link for a session. */
  verifyLink(token: string, type: 'recovery' | 'signup'): Promise<AuthCode>;
  updatePassword(password: string): Promise<AuthCode>;
  /** Administrator actions */
  createUser(input: SignUpInput): Promise<{ code: AuthCode; id?: string }>;
  updateEmail(userId: string, email: string): Promise<AuthCode>;
}
