import { 
  users, 
  stores, 
  ratings, 
  type User, 
  type InsertUser, 
  type Store, 
  type InsertStore, 
  type Rating, 
  type InsertRating, 
  type StoreWithRating, 
  type RatingWithDetails, 
  type DashboardStats 
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, like, or, avg, count, and, sql } from "drizzle-orm";
import bcrypt from "bcrypt";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserPassword(id: string, hashedPassword: string): Promise<void>;
  getAllUsers(filters?: { name?: string; email?: string; address?: string; role?: string }): Promise<User[]>;
  
  // Store operations
  getStore(id: string): Promise<Store | undefined>;
  getStoreByEmail(email: string): Promise<Store | undefined>;
  createStore(store: InsertStore, ownerId?: string): Promise<Store>;
  getAllStores(filters?: { name?: string; email?: string; address?: string }): Promise<StoreWithRating[]>;
  getStoresByOwner(ownerId: string): Promise<StoreWithRating[]>;
  updateStore(id: string, updates: Partial<Store>): Promise<Store | undefined>;
  deleteStore(id: string): Promise<void>;
  
  // Rating operations
  getRating(userId: string, storeId: string): Promise<Rating | undefined>;
  createRating(rating: InsertRating): Promise<Rating>;
  updateRating(userId: string, storeId: string, newRating: number): Promise<Rating | undefined>;
  getRatingsByStore(storeId: string): Promise<RatingWithDetails[]>;
  getRatingsByUser(userId: string): Promise<RatingWithDetails[]>;
  
  // Dashboard operations
  getDashboardStats(): Promise<DashboardStats>;
  getStoreAverageRating(storeId: string): Promise<{ averageRating: number | null; totalRatings: number }>;
  
  // Authentication
  verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean>;
  hashPassword(password: string): Promise<string>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const hashedPassword = await this.hashPassword(userData.password);
    const [user] = await db
      .insert(users)
      .values({ ...userData, password: hashedPassword })
      .returning();
    return user;
  }

  async updateUserPassword(id: string, hashedPassword: string): Promise<void> {
    await db
      .update(users)
      .set({ password: hashedPassword, updatedAt: new Date() })
      .where(eq(users.id, id));
  }

  async getAllUsers(filters?: { name?: string; email?: string; address?: string; role?: string }): Promise<User[]> {
    let query = db.select().from(users);
    
    if (filters) {
      const conditions = [];
      if (filters.name) conditions.push(like(users.name, `%${filters.name}%`));
      if (filters.email) conditions.push(like(users.email, `%${filters.email}%`));
      if (filters.address) conditions.push(like(users.address, `%${filters.address}%`));
      if (filters.role) conditions.push(eq(users.role, filters.role as any));
      
      if (conditions.length > 0) {
        query = query.where(and(...conditions)) as any;
      }
    }
    
    return await query.orderBy(asc(users.name));
  }

  // Store operations
  async getStore(id: string): Promise<Store | undefined> {
    const [store] = await db.select().from(stores).where(eq(stores.id, id));
    return store;
  }

  async getStoreByEmail(email: string): Promise<Store | undefined> {
    const [store] = await db.select().from(stores).where(eq(stores.email, email));
    return store;
  }

  async createStore(storeData: InsertStore, ownerId?: string): Promise<Store> {
    const hashedPassword = await this.hashPassword(storeData.password);
    const [store] = await db
      .insert(stores)
      .values({ ...storeData, password: hashedPassword, ownerId })
      .returning();
    return store;
  }

  async getAllStores(filters?: { name?: string; email?: string; address?: string }): Promise<StoreWithRating[]> {
    let baseQuery = db
      .select({
        id: stores.id,
        name: stores.name,
        email: stores.email,
        password: stores.password,
        address: stores.address,
        ownerId: stores.ownerId,
        createdAt: stores.createdAt,
        updatedAt: stores.updatedAt,
        averageRating: avg(ratings.rating),
        totalRatings: count(ratings.id),
      })
      .from(stores)
      .leftJoin(ratings, eq(stores.id, ratings.storeId))
      .groupBy(stores.id);

    if (filters) {
      const conditions = [];
      if (filters.name) conditions.push(like(stores.name, `%${filters.name}%`));
      if (filters.email) conditions.push(like(stores.email, `%${filters.email}%`));
      if (filters.address) conditions.push(like(stores.address, `%${filters.address}%`));
      
      if (conditions.length > 0) {
        baseQuery = baseQuery.where(and(...conditions)) as any;
      }
    }

    const result = await baseQuery.orderBy(asc(stores.name));
    
    return result.map(row => ({
      ...row,
      averageRating: row.averageRating ? Number(row.averageRating) : null,
      totalRatings: Number(row.totalRatings),
    }));
  }

  async getStoresByOwner(ownerId: string): Promise<StoreWithRating[]> {
    const result = await db
      .select({
        id: stores.id,
        name: stores.name,
        email: stores.email,
        password: stores.password,
        address: stores.address,
        ownerId: stores.ownerId,
        createdAt: stores.createdAt,
        updatedAt: stores.updatedAt,
        averageRating: avg(ratings.rating),
        totalRatings: count(ratings.id),
      })
      .from(stores)
      .leftJoin(ratings, eq(stores.id, ratings.storeId))
      .where(eq(stores.ownerId, ownerId))
      .groupBy(stores.id)
      .orderBy(asc(stores.name));

    return result.map(row => ({
      ...row,
      averageRating: row.averageRating ? Number(row.averageRating) : null,
      totalRatings: Number(row.totalRatings),
    }));
  }

  async updateStore(id: string, updates: Partial<Store>): Promise<Store | undefined> {
    const [store] = await db
      .update(stores)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(stores.id, id))
      .returning();
    return store;
  }

  async deleteStore(id: string): Promise<void> {
    await db.delete(stores).where(eq(stores.id, id));
  }

  // Rating operations
  async getRating(userId: string, storeId: string): Promise<Rating | undefined> {
    const [rating] = await db
      .select()
      .from(ratings)
      .where(and(eq(ratings.userId, userId), eq(ratings.storeId, storeId)));
    return rating;
  }

  async createRating(ratingData: InsertRating): Promise<Rating> {
    const [rating] = await db.insert(ratings).values(ratingData).returning();
    return rating;
  }

  async updateRating(userId: string, storeId: string, newRating: number): Promise<Rating | undefined> {
    const [rating] = await db
      .update(ratings)
      .set({ rating: newRating, updatedAt: new Date() })
      .where(and(eq(ratings.userId, userId), eq(ratings.storeId, storeId)))
      .returning();
    return rating;
  }

  async getRatingsByStore(storeId: string): Promise<RatingWithDetails[]> {
    const result = await db
      .select({
        id: ratings.id,
        userId: ratings.userId,
        storeId: ratings.storeId,
        rating: ratings.rating,
        createdAt: ratings.createdAt,
        updatedAt: ratings.updatedAt,
        user: {
          id: users.id,
          name: users.name,
          email: users.email,
        },
        store: {
          id: stores.id,
          name: stores.name,
        },
      })
      .from(ratings)
      .innerJoin(users, eq(ratings.userId, users.id))
      .innerJoin(stores, eq(ratings.storeId, stores.id))
      .where(eq(ratings.storeId, storeId))
      .orderBy(desc(ratings.createdAt));

    return result;
  }

  async getRatingsByUser(userId: string): Promise<RatingWithDetails[]> {
    const result = await db
      .select({
        id: ratings.id,
        userId: ratings.userId,
        storeId: ratings.storeId,
        rating: ratings.rating,
        createdAt: ratings.createdAt,
        updatedAt: ratings.updatedAt,
        user: {
          id: users.id,
          name: users.name,
          email: users.email,
        },
        store: {
          id: stores.id,
          name: stores.name,
        },
      })
      .from(ratings)
      .innerJoin(users, eq(ratings.userId, users.id))
      .innerJoin(stores, eq(ratings.storeId, stores.id))
      .where(eq(ratings.userId, userId))
      .orderBy(desc(ratings.createdAt));

    return result;
  }

  // Dashboard operations
  async getDashboardStats(): Promise<DashboardStats> {
    const [userCount] = await db.select({ count: count() }).from(users);
    const [storeCount] = await db.select({ count: count() }).from(stores);
    const [ratingCount] = await db.select({ count: count() }).from(ratings);

    return {
      totalUsers: Number(userCount.count),
      totalStores: Number(storeCount.count),
      totalRatings: Number(ratingCount.count),
    };
  }

  async getStoreAverageRating(storeId: string): Promise<{ averageRating: number | null; totalRatings: number }> {
    const [result] = await db
      .select({
        averageRating: avg(ratings.rating),
        totalRatings: count(ratings.id),
      })
      .from(ratings)
      .where(eq(ratings.storeId, storeId));

    return {
      averageRating: result.averageRating ? Number(result.averageRating) : null,
      totalRatings: Number(result.totalRatings),
    };
  }

  // Authentication
  async verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  async hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, 10);
  }
}

export const storage = new DatabaseStorage();
