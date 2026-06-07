/**
 * Repository for users data access
 */

import { getDatabase, DatabaseConnection } from '../db/sqlite';
import { User, UserResponse, toUserResponse } from '../models/user';
import { handleDatabaseError, NotFoundError } from '../utils/errors';
import {
  buildInsertSQL,
  buildUpdateSQL,
  objectToCamelCase,
  mapDatabaseRows,
  DatabaseRow,
} from '../utils/sql';

export class UsersRepository {
  private db: DatabaseConnection;

  constructor(db: DatabaseConnection) {
    this.db = db;
  }

  /**
   * Get all users
   */
  async findAll(): Promise<User[]> {
    try {
      const rows = await this.db.all<DatabaseRow>('SELECT * FROM users ORDER BY user_id');
      return mapDatabaseRows<User>(rows);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  /**
   * Get user by ID
   */
  async findById(id: number): Promise<User | null> {
    try {
      const row = await this.db.get<DatabaseRow>('SELECT * FROM users WHERE user_id = ?', [id]);
      return row ? objectToCamelCase<User>(row) : null;
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  /**
   * Find user by email (for login)
   */
  async findByEmail(email: string): Promise<User | null> {
    try {
      const row = await this.db.get<DatabaseRow>('SELECT * FROM users WHERE email = ?', [email]);
      return row ? objectToCamelCase<User>(row) : null;
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  /**
   * Create a new user
   */
  async create(userData: {
    email: string;
    passwordHash: string;
    name?: string;
    bio?: string;
  }): Promise<User> {
    try {
      const insertData: Record<string, string> = {
        email: userData.email,
        password_hash: userData.passwordHash,
      };

      if (userData.name) {
        insertData.name = userData.name;
      }

      if (userData.bio) {
        insertData.bio = userData.bio;
      }

      const { sql, values } = buildInsertSQL('users', insertData);
      const result = await this.db.run(sql, values);

      const createdUser = await this.findById(result.lastID || 0);
      if (!createdUser) {
        throw new Error('Failed to retrieve created user');
      }

      return createdUser;
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  /**
   * Update user profile (name, bio, etc.)
   */
  async updateProfile(
    id: number,
    updates: { name?: string; email?: string; bio?: string }
  ): Promise<User> {
    try {
      const dbUpdates: Record<string, string> = {};

      if (updates.name !== undefined) {
        dbUpdates.name = updates.name;
      }

      if (updates.email !== undefined) {
        dbUpdates.email = updates.email;
      }

      if (updates.bio !== undefined) {
        dbUpdates.bio = updates.bio;
      }

      // Always update the updated_at timestamp
      dbUpdates.updated_at = new Date().toISOString();

      const { sql, values } = buildUpdateSQL(
        'users',
        dbUpdates,
        'user_id = ?'
      );
      const result = await this.db.run(sql, [...values, id]);

      if (result.changes === 0) {
        throw new NotFoundError('User', id);
      }

      const updatedUser = await this.findById(id);
      if (!updatedUser) {
        throw new Error('Failed to retrieve updated user');
      }

      return updatedUser;
    } catch (error) {
      handleDatabaseError(error, 'User', id);
    }
  }

  /**
   * Update user profile picture
   */
  async updateProfilePicture(id: number, profilePicture: string): Promise<User> {
    try {
      const sql = `
        UPDATE users 
        SET profile_picture = ?, updated_at = CURRENT_TIMESTAMP 
        WHERE user_id = ?
      `;
      const result = await this.db.run(sql, [profilePicture, id]);

      if (result.changes === 0) {
        throw new NotFoundError('User', id);
      }

      const updatedUser = await this.findById(id);
      if (!updatedUser) {
        throw new Error('Failed to retrieve updated user');
      }

      return updatedUser;
    } catch (error) {
      handleDatabaseError(error, 'User', id);
    }
  }

  /**
   * Delete user by ID
   */
  async delete(id: number): Promise<void> {
    try {
      const result = await this.db.run('DELETE FROM users WHERE user_id = ?', [id]);

      if (result.changes === 0) {
        throw new NotFoundError('User', id);
      }
    } catch (error) {
      handleDatabaseError(error, 'User', id);
    }
  }

  /**
   * Get user as public response (without password)
   */
  async findPublicById(id: number): Promise<UserResponse | null> {
    const user = await this.findById(id);
    return user ? toUserResponse(user) : null;
  }
}

// Factory function to create repository instance
export async function createUsersRepository(
  isTest: boolean = false,
): Promise<UsersRepository> {
  const db = await getDatabase(isTest);
  return new UsersRepository(db);
}

// Singleton instance for default usage
let usersRepo: UsersRepository | null = null;

export async function getUsersRepository(isTest: boolean = false): Promise<UsersRepository> {
  const isTestEnv = isTest || process.env.NODE_ENV === 'test' || process.env.VITEST === 'true';
  if (isTestEnv) {
    return createUsersRepository(true);
  }
  if (!usersRepo) {
    usersRepo = await createUsersRepository(false);
  }
  return usersRepo;
}
