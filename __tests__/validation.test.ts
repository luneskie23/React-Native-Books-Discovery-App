import {
  loginSchema,
  registerSchema,
} from '../src/features/auth/validation';

describe('Auth validation schemas', () => {
  it('accepts valid login credentials', () => {
    const result = loginSchema.safeParse({
      username: 'emilys',
      password: 'emilyspass',
    });
    expect(result.success).toBe(true);
  });

  it('rejects short username and password on login', () => {
    const result = loginSchema.safeParse({
      username: 'ab',
      password: '123',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map(issue => issue.message);
      expect(messages).toContain('Username must be at least 3 characters');
      expect(messages).toContain('Password must be at least 6 characters');
    }
  });

  it('rejects mismatched passwords and invalid email on registration', () => {
    const result = registerSchema.safeParse({
      firstName: 'Alex',
      lastName: 'Reader',
      username: 'alex_reader',
      email: 'not-an-email',
      password: 'password123',
      confirmPassword: 'differentPassword',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map(issue => issue.path[0]);
      expect(fields).toContain('email');
      expect(fields).toContain('confirmPassword');
    }
  });
});
