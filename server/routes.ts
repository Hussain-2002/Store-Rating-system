import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { authenticate, authorize, generateToken, type AuthenticatedRequest } from "./auth";
import { 
  insertUserSchema, 
  insertStoreSchema, 
  insertRatingSchema, 
  loginSchema, 
  updatePasswordSchema 
} from "@shared/schema";
import { fromZodError } from "zod-validation-error";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await storage.verifyPassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = generateToken(user);
      const { password: _, ...userWithoutPassword } = user;
      
      res.json({ 
        token, 
        user: userWithoutPassword 
      });
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(409).json({ message: "Email already registered" });
      }

      const user = await storage.createUser(userData);
      const token = generateToken(user);
      const { password: _, ...userWithoutPassword } = user;
      
      res.status(201).json({ 
        token, 
        user: userWithoutPassword 
      });
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      console.error("Registration error:", error);
      res.status(500).json({ message: "Registration failed" });
    }
  });

  app.get("/api/auth/me", authenticate, async (req: AuthenticatedRequest, res) => {
    const { password: _, ...userWithoutPassword } = req.user!;
    res.json(userWithoutPassword);
  });

  app.put("/api/auth/password", authenticate, async (req: AuthenticatedRequest, res) => {
    try {
      const { currentPassword, newPassword } = updatePasswordSchema.parse(req.body);
      
      const isValidPassword = await storage.verifyPassword(currentPassword, req.user!.password);
      if (!isValidPassword) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }

      const hashedPassword = await storage.hashPassword(newPassword);
      await storage.updateUserPassword(req.user!.id, hashedPassword);
      
      res.json({ message: "Password updated successfully" });
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      console.error("Password update error:", error);
      res.status(500).json({ message: "Password update failed" });
    }
  });

  // Dashboard routes
  app.get("/api/dashboard/stats", authenticate, authorize("admin"), async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Dashboard stats error:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // User management routes (Admin only)
  app.get("/api/users", authenticate, authorize("admin"), async (req, res) => {
    try {
      const { name, email, address, role } = req.query;
      const filters = {
        name: name as string,
        email: email as string,
        address: address as string,
        role: role as string,
      };
      
      const users = await storage.getAllUsers(filters);
      const usersWithoutPasswords = users.map(({ password, ...user }) => user);
      res.json(usersWithoutPasswords);
    } catch (error) {
      console.error("Get users error:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.post("/api/users", authenticate, authorize("admin"), async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(409).json({ message: "Email already registered" });
      }

      const user = await storage.createUser(userData);
      const { password: _, ...userWithoutPassword } = user;
      res.status(201).json(userWithoutPassword);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      console.error("Create user error:", error);
      res.status(500).json({ message: "Failed to create user" });
    }
  });

  // Store management routes
  app.get("/api/stores", authenticate, async (req: AuthenticatedRequest, res) => {
    try {
      const { name, email, address } = req.query;
      const filters = {
        name: name as string,
        email: email as string,
        address: address as string,
      };
      
      let stores;
      if (req.user!.role === "store_owner") {
        stores = await storage.getStoresByOwner(req.user!.id);
      } else {
        stores = await storage.getAllStores(filters);
      }

      // For normal users, add their rating for each store
      if (req.user!.role === "user") {
        const storesWithUserRatings = await Promise.all(
          stores.map(async (store) => {
            const userRating = await storage.getRating(req.user!.id, store.id);
            return {
              ...store,
              userRating: userRating?.rating || null,
            };
          })
        );
        res.json(storesWithUserRatings);
      } else {
        res.json(stores);
      }
    } catch (error) {
      console.error("Get stores error:", error);
      res.status(500).json({ message: "Failed to fetch stores" });
    }
  });

  app.post("/api/stores", authenticate, authorize("admin"), async (req, res) => {
    try {
      const storeData = insertStoreSchema.parse(req.body);
      
      const existingStore = await storage.getStoreByEmail(storeData.email);
      if (existingStore) {
        return res.status(409).json({ message: "Email already registered" });
      }

      const store = await storage.createStore(storeData);
      const { password: _, ...storeWithoutPassword } = store;
      res.status(201).json(storeWithoutPassword);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      console.error("Create store error:", error);
      res.status(500).json({ message: "Failed to create store" });
    }
  });

  app.delete("/api/stores/:id", authenticate, authorize("admin"), async (req, res) => {
    try {
      await storage.deleteStore(req.params.id);
      res.json({ message: "Store deleted successfully" });
    } catch (error) {
      console.error("Delete store error:", error);
      res.status(500).json({ message: "Failed to delete store" });
    }
  });

  // Rating routes
  app.get("/api/ratings/store/:storeId", authenticate, async (req, res) => {
    try {
      const ratings = await storage.getRatingsByStore(req.params.storeId);
      res.json(ratings);
    } catch (error) {
      console.error("Get store ratings error:", error);
      res.status(500).json({ message: "Failed to fetch store ratings" });
    }
  });

  app.get("/api/ratings/user", authenticate, async (req: AuthenticatedRequest, res) => {
    try {
      const ratings = await storage.getRatingsByUser(req.user!.id);
      res.json(ratings);
    } catch (error) {
      console.error("Get user ratings error:", error);
      res.status(500).json({ message: "Failed to fetch user ratings" });
    }
  });

  app.post("/api/ratings", authenticate, authorize("user"), async (req: AuthenticatedRequest, res) => {
    try {
      const ratingData = insertRatingSchema.parse({
        ...req.body,
        userId: req.user!.id,
      });

      const existingRating = await storage.getRating(ratingData.userId, ratingData.storeId);
      
      if (existingRating) {
        const updatedRating = await storage.updateRating(
          ratingData.userId, 
          ratingData.storeId, 
          ratingData.rating
        );
        res.json(updatedRating);
      } else {
        const rating = await storage.createRating(ratingData);
        res.status(201).json(rating);
      }
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      console.error("Create/update rating error:", error);
      res.status(500).json({ message: "Failed to submit rating" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
