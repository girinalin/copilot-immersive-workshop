/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User profile endpoints
 */

import { Router, Request, Response } from 'express';
import { getUsersRepository } from '../repositories/usersRepo';
import { authenticateToken } from '../middleware/auth';
import { toUserResponse } from '../models/user';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = Router();

// Configure multer for profile picture uploads
const uploadsDir = path.join(__dirname, '../../uploads/profiles');

// Ensure uploads directory exists
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const userId = req.user!.userId;
    const ext = path.extname(file.originalname);
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `user-${userId}-${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // Accept only image files
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (JPEG, PNG, WebP)'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2MB max
  },
});

/**
 * @swagger
 * /api/users/profile:
 *   get:
 *     summary: Get current user's profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile information
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserResponse'
 *       401:
 *         description: Not authenticated
 */
router.get('/profile', authenticateToken, async (req: Request, res: Response) => {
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
    console.error('Error getting profile:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to get profile',
      },
    });
  }
});

/**
 * @swagger
 * /api/users/profile:
 *   put:
 *     summary: Update current user's profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               bio:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserResponse'
 *       400:
 *         description: Validation error
 *       401:
 *         description: Not authenticated
 *       409:
 *         description: Email already in use
 */
router.put('/profile', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { name, email, bio } = req.body;

    // Validate name if provided
    if (name !== undefined && (typeof name !== 'string' || name.trim().length < 2)) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Name must be at least 2 characters long',
        },
      });
      return;
    }

    // Validate email if provided
    if (email !== undefined) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid email format',
          },
        });
        return;
      }

      // Check if email is already taken by another user
      const usersRepo = await getUsersRepository();
      const existingUser = await usersRepo.findByEmail(email);
      if (existingUser && existingUser.userId !== req.user!.userId) {
        res.status(409).json({
          error: {
            code: 'CONFLICT',
            message: 'Email already in use',
          },
        });
        return;
      }
    }

    const usersRepo = await getUsersRepository();
    const updates: { name?: string; email?: string; bio?: string } = {};

    if (name !== undefined) updates.name = name.trim();
    if (email !== undefined) updates.email = email.trim();
    if (bio !== undefined) updates.bio = bio;

    const updatedUser = await usersRepo.updateProfile(req.user!.userId, updates);

    res.json(toUserResponse(updatedUser));
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to update profile',
      },
    });
  }
});

/**
 * @swagger
 * /api/users/profile/picture:
 *   post:
 *     summary: Upload profile picture
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               picture:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Profile picture uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserResponse'
 *       400:
 *         description: Invalid file or validation error
 *       401:
 *         description: Not authenticated
 */
router.post('/profile/picture', authenticateToken, upload.single('picture'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'No file uploaded',
        },
      });
      return;
    }

    const usersRepo = await getUsersRepository();

    // Delete old profile picture if exists
    const currentUser = await usersRepo.findById(req.user!.userId);
    if (currentUser?.profilePicture) {
      const oldPicturePath = path.join(uploadsDir, currentUser.profilePicture);
      if (fs.existsSync(oldPicturePath)) {
        fs.unlinkSync(oldPicturePath);
      }
    }

    // Update with new profile picture
    const updatedUser = await usersRepo.updateProfilePicture(
      req.user!.userId,
      req.file.filename
    );

    res.json(toUserResponse(updatedUser));
  } catch (error) {
    console.error('Error uploading profile picture:', error);

    // Handle multer errors
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'File size must be less than 2MB',
          },
        });
        return;
      }
    }

    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to upload profile picture',
      },
    });
  }
});

export default router;
