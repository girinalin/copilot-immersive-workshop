/**
 * Authentication utilities for JWT and password hashing
 */

import jwt, { SignOptions } from 'jsonwebtoken';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const bcrypt = require('bcryptjs');

const JWT_SECRET = (process.env.JWT_SECRET || 'development-secret-change-in-production') as string;
// Parse expiration to seconds (default 24h = 86400s)
const JWT_EXPIRATION_SECONDS = 86400; // 24 hours in seconds
const BCRYPT_ROUNDS = 12;

/**
 * Generate a JWT token for a user
 */
export function generateToken(userId: number, email: string): string {
  const options: SignOptions = {
    expiresIn: JWT_EXPIRATION_SECONDS,
  };

  return jwt.sign(
    {
      userId,
      email,
    },
    JWT_SECRET,
    options
  );
}

/**
 * Verify and decode a JWT token
 */
export function verifyToken(token: string): { userId: number; email: string } {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: number; email: string };
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
}

/**
 * Hash a password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

/**
 * Compare a password with a hashed password
 */
export async function comparePassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Validate password strength
 */
export function validatePassword(password: string): string | null {
  if (password.length < 8) {
    return 'Password must be at least 8 characters long';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter';
  }
  if (!/[0-9]/.test(password)) {
    return 'Password must contain at least one number';
  }
  return null;
}

/**
 * Validate email format
 */
export function validateEmail(email: string): string | null {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return 'Invalid email format';
  }
  return null;
}
