/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication endpoints (register, login, get current user)
 */

import { Router, Request, Response } from 'express';
import { getUsersRepository } from '../repositories/usersRepo';
import {
  generateToken,
  hashPassword,
  comparePassword,
  validatePassword,
  validateEmail,
} from '../utils/auth';
import { authenticateToken } from '../middleware/auth';
import { toUserResponse } from '../models/user';

const router = Router();

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *     responses:
 *       201:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       400:
 *         description: Validation error
 *       409:
 *         description: Email already registered
 */
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;

    // Validate email
    const emailError = validateEmail(email);
    if (emailError) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: emailError,
        },
      });
      return;
    }

    // Validate password
    const passwordError = validatePassword(password);
    if (passwordError) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: passwordError,
        },
      });
      return;
    }

    // Validate name
    if (!name || name.trim().length < 2) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Name must be at least 2 characters long',
        },
      });
      return;
    }

    const usersRepo = await getUsersRepository();

    // Check if email already exists
    const existingUser = await usersRepo.findByEmail(email);
    if (existingUser) {
      res.status(409).json({
        error: {
          code: 'CONFLICT',
          message: 'Email already registered',
        },
      });
      return;
    }

    // Hash password and create user
    const passwordHash = await hashPassword(password);
    const user = await usersRepo.create({
      email,
      passwordHash,
      name: name.trim(),
    });

    // Generate token
    const token = generateToken(user.userId, user.email);

    res.status(201).json({
      token,
      user: toUserResponse(user),
    });
  } catch (error) {
    console.error('Error registering user:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to register user',
      },
    });
  }
});

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login with email and password
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       401:
 *         description: Invalid credentials
 */
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Email and password are required',
        },
      });
      return;
    }

    const usersRepo = await getUsersRepository();

    // Find user by email
    const user = await usersRepo.findByEmail(email);
    if (!user) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Invalid email or password',
        },
      });
      return;
    }

    // Verify password
    const isValidPassword = await comparePassword(password, user.passwordHash);
    if (!isValidPassword) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Invalid email or password',
        },
      });
      return;
    }

    // Generate token
    const token = generateToken(user.userId, user.email);

    res.json({
      token,
      user: toUserResponse(user),
    });
  } catch (error) {
    console.error('Error logging in:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to login',
      },
    });
  }
});

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Get current authenticated user
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current user information
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserResponse'
 *       401:
 *         description: Not authenticated
 */
router.get('/me', authenticateToken, async (req: Request, res: Response) => {
  try {
    const usersRepo = await getUsersRepository();
    const user = await usersRepo.findById(req.user!.userId);

    if (!user) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'User not found',
        },
      });
      return;
    }

    res.json(toUserResponse(user));
  } catch (error) {
    console.error('Error getting current user:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to get user information',
      },
    });
  }
});

export default router;
