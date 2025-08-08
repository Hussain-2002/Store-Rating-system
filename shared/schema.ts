import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, pgEnum, decimal, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const userRoleEnum = pgEnum("user_role", ["admin", "user", "store_owner"]);

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  address: text("address").notNull(),
  role: userRoleEnum("role").notNull().default("user"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Stores table
export const stores = pgTable("stores", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  address: text("address").notNull(),
  ownerId: varchar("owner_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  nameIdx: index("store_name_idx").on(table.name),
  addressIdx: index("store_address_idx").on(table.address),
}));

// Ratings table
export const ratings = pgTable("ratings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  storeId: varchar("store_id").notNull().references(() => stores.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  userStoreIdx: index("user_store_idx").on(table.userId, table.storeId),
  storeIdx: index("store_ratings_idx").on(table.storeId),
}));

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  ratingsGiven: many(ratings),
  storesOwned: many(stores),
}));

export const storesRelations = relations(stores, ({ many, one }) => ({
  ratings: many(ratings),
  owner: one(users, {
    fields: [stores.ownerId],
    references: [users.id],
  }),
}));

export const ratingsRelations = relations(ratings, ({ one }) => ({
  user: one(users, {
    fields: [ratings.userId],
    references: [users.id],
  }),
  store: one(stores, {
    fields: [ratings.storeId],
    references: [stores.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  name: z.string().min(20, "Name must be at least 20 characters").max(60, "Name must be at most 60 characters"),
  email: z.string().email("Invalid email format"),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .max(16, "Password must be at most 16 characters")
    .regex(/^(?=.*[A-Z])(?=.*[!@#$%^&*]).*$/, "Password must contain at least one uppercase letter and one special character"),
  address: z.string().max(400, "Address must be at most 400 characters"),
});

export const insertStoreSchema = createInsertSchema(stores).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  ownerId: true,
}).extend({
  name: z.string().min(20, "Store name must be at least 20 characters").max(60, "Store name must be at most 60 characters"),
  email: z.string().email("Invalid email format"),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .max(16, "Password must be at most 16 characters")
    .regex(/^(?=.*[A-Z])(?=.*[!@#$%^&*]).*$/, "Password must contain at least one uppercase letter and one special character"),
  address: z.string().max(400, "Address must be at most 400 characters"),
});

export const insertRatingSchema = createInsertSchema(ratings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  rating: z.number().min(1, "Rating must be at least 1").max(5, "Rating must be at most 5"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
});

export const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string()
    .min(8, "Password must be at least 8 characters")
    .max(16, "Password must be at most 16 characters")
    .regex(/^(?=.*[A-Z])(?=.*[!@#$%^&*]).*$/, "Password must contain at least one uppercase letter and one special character"),
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Store = typeof stores.$inferSelect;
export type InsertStore = z.infer<typeof insertStoreSchema>;
export type Rating = typeof ratings.$inferSelect;
export type InsertRating = z.infer<typeof insertRatingSchema>;
export type LoginCredentials = z.infer<typeof loginSchema>;
export type UpdatePassword = z.infer<typeof updatePasswordSchema>;

// Extended types for API responses
export type StoreWithRating = Store & {
  averageRating: number | null;
  totalRatings: number;
  userRating?: number | null;
};

export type UserWithRole = User & {
  role: "admin" | "user" | "store_owner";
};

export type RatingWithDetails = Rating & {
  user: Pick<User, "id" | "name" | "email">;
  store: Pick<Store, "id" | "name">;
};

export type DashboardStats = {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
};
