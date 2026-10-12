import { supabaseServer, isDbConfigured } from "@/lib/supabase/server";
import { User, CustomerWithStats } from "@/types/user";
import { hashPassword, verifyPassword } from "@/lib/auth-crypto";
import { orderService } from "./order-service";

interface DbUserRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  password_hash: string;
  role?: string;
  status?: string;
  default_address?: string;
  created_at?: string;
  updated_at?: string;
}

// In-memory fallback user database with default seed accounts
const initialSeedUsers: DbUserRow[] = [
  {
    id: "f0000000-0000-0000-0000-000000000000",
    name: "Store Administrator",
    email: "admin@simplegrove.com",
    phone: "01700000000",
    password_hash: hashPassword("admin123456"),
    role: "admin",
    status: "active",
    default_address: "SimpleGrove HQ, Dhaka",
    created_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "f0000000-0000-0000-0000-000000000001",
    name: "Tanvir Hasan",
    email: "tanvir.hasan@gmail.com",
    phone: "01712345678",
    password_hash: hashPassword("tanvir123"),
    role: "customer",
    status: "active",
    default_address: "House #12, Road #4, Dhanmondi, Dhaka",
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "f0000000-0000-0000-0000-000000000002",
    name: "Sadia Islam",
    email: "sadia.islam@yahoo.com",
    phone: "01812345678",
    password_hash: hashPassword("sadia123"),
    role: "customer",
    status: "active",
    default_address: "Flat 4B, Banasree Block C, Rampura, Dhaka",
    created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "f0000000-0000-0000-0000-000000000003",
    name: "Mahmudur Rahman",
    email: "mahmud.bd@gmail.com",
    phone: "01912345678",
    password_hash: hashPassword("mahmud123"),
    role: "customer",
    status: "active",
    default_address: "GEC Circle, Nasirabad, Chattogram",
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

let inMemoryUsers: DbUserRow[] = [...initialSeedUsers];

// Normalize BD phone number for strict 1-to-1 matching (e.g. +8801712345678 -> 01712345678)
export function normalizePhone(rawPhone: string): string {
  let cleaned = rawPhone.trim().replace(/[\s\-()]/g, "");
  if (cleaned.startsWith("+880")) {
    cleaned = "0" + cleaned.slice(4);
  } else if (cleaned.startsWith("880")) {
    cleaned = "0" + cleaned.slice(3);
  }
  return cleaned;
}

export function normalizeEmail(rawEmail?: string | null): string {
  if (!rawEmail) return "";
  return rawEmail.trim().toLowerCase();
}

function mapRowToUser(row: DbUserRow): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email || "",
    phone: row.phone,
    role: (row.role as "customer" | "admin") || "customer",
    status: (row.status as "active" | "suspended") || "active",
    defaultAddress: row.default_address,
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}

// Fast in-memory cache for customer stats to eliminate slow page loads
let cachedUsersWithStats: CustomerWithStats[] | null = null;
let lastUsersWithStatsTime = 0;
const USERS_STATS_TTL_MS = 30000; // 30 seconds fresh cache

// Safe timeout wrapper for DB operations
async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  let timer: NodeJS.Timeout;
  const timeoutPromise = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), ms);
  });
  try {
    return await Promise.race([
      promise.then((res) => {
        clearTimeout(timer);
        return res;
      }),
      timeoutPromise,
    ]);
  } catch {
    return null;
  }
}

export function invalidateUsersStatsCache() {
  cachedUsersWithStats = null;
  lastUsersWithStatsTime = 0;
}

export const userService = {
  /**
   * Find user by unique ID with 0ms in-memory cache
   */
  async getUserById(id: string): Promise<User | null> {
    const foundInMemory = inMemoryUsers.find((u) => u.id === id);
    if (foundInMemory) {
      return mapRowToUser(foundInMemory);
    }

    if (isDbConfigured()) {
      try {
        const { data, error } = await supabaseServer
          .from("users")
          .select("*")
          .eq("id", id)
          .maybeSingle();

        if (data && !error) {
          const userRow = data as DbUserRow;
          inMemoryUsers.push(userRow);
          return mapRowToUser(userRow);
        }
      } catch (err) {
        console.warn("Supabase getUserById fallback:", err);
      }
    }

    return null;
  },

  /**
   * Find user with password hash by Email or Phone (Supports 1-to-1 login)
   */
  async getUserByIdentifier(identifier: string): Promise<(User & { passwordHash: string }) | null> {
    const raw = identifier.trim();
    const isEmail = raw.includes("@");
    const normalized = isEmail ? normalizeEmail(raw) : normalizePhone(raw);

    const foundInMemory = inMemoryUsers.find((u) => {
      if (isEmail) {
        return u.email && normalizeEmail(u.email) === normalized;
      }
      return normalizePhone(u.phone) === normalized;
    });

    if (foundInMemory) {
      return {
        ...mapRowToUser(foundInMemory),
        passwordHash: foundInMemory.password_hash,
      };
    }

    if (isDbConfigured()) {
      try {
        const query = supabaseServer.from("users").select("*");
        const { data, error } = isEmail
          ? await query.ilike("email", normalized).maybeSingle()
          : await query.eq("phone", normalized).maybeSingle();

        if (data && !error) {
          const row = data as DbUserRow;
          const existingIdx = inMemoryUsers.findIndex((u) => u.id === row.id);
          if (existingIdx >= 0) {
            inMemoryUsers[existingIdx] = row;
          } else {
            inMemoryUsers.push(row);
          }
          return {
            ...mapRowToUser(row),
            passwordHash: row.password_hash,
          };
        }
      } catch (err) {
        console.warn("Supabase getUserByIdentifier fallback:", err);
      }
    }

    const found = inMemoryUsers.find((u) => {
      if (isEmail) {
        return u.email && normalizeEmail(u.email) === normalized;
      }
      return normalizePhone(u.phone) === normalized;
    });

    if (found) {
      return {
        ...mapRowToUser(found),
        passwordHash: found.password_hash,
      };
    }

    return null;
  },

  /**
   * Check if email or phone is already registered (Strict 1-to-1 validation)
   */
  async checkConflict(email: string, phone: string, excludeUserId?: string): Promise<{ emailConflict: boolean; phoneConflict: boolean }> {
    const normEmail = email ? normalizeEmail(email) : "";
    const normPhone = phone ? normalizePhone(phone) : "";

    if (isDbConfigured()) {
      try {
        const filters: string[] = [];
        if (normEmail) filters.push(`email.ilike.${normEmail}`);
        if (normPhone) filters.push(`phone.eq.${normPhone}`);

        if (filters.length > 0) {
          const { data } = await supabaseServer
            .from("users")
            .select("id, email, phone")
            .or(filters.join(","));

          if (data && data.length > 0) {
            const filtered = excludeUserId ? data.filter((u: { id: string }) => u.id !== excludeUserId) : data;
            const emailConflict = normEmail ? filtered.some((u: { email: string }) => u.email && normalizeEmail(u.email) === normEmail) : false;
            const phoneConflict = normPhone ? filtered.some((u: { phone: string }) => u.phone && normalizePhone(u.phone) === normPhone) : false;
            return { emailConflict, phoneConflict };
          }
        }
      } catch (err) {
        console.warn("Supabase checkConflict fallback:", err);
      }
    }

    const filtered = excludeUserId ? inMemoryUsers.filter((u) => u.id !== excludeUserId) : inMemoryUsers;
    const emailConflict = normEmail ? filtered.some((u) => u.email && normalizeEmail(u.email) === normEmail) : false;
    const phoneConflict = normPhone ? filtered.some((u) => u.phone && normalizePhone(u.phone) === normPhone) : false;
    return { emailConflict, phoneConflict };
  },

  /**
   * Create a new user with guaranteed 1-to-1 email and phone mapping
   */
  async createUser(data: {
    name: string;
    email: string;
    phone: string;
    password?: string;
    defaultAddress?: string;
    role?: "customer" | "admin";
  }): Promise<{ user: User | null; error?: string }> {
    const normEmail = data.email ? normalizeEmail(data.email) : "";
    const normPhone = normalizePhone(data.phone);

    // Validate 1-to-1 unique mapping
    const conflict = await this.checkConflict(normEmail, normPhone);
    if (conflict.emailConflict) {
      return { user: null, error: "This email address is already registered. Please log in instead." };
    }
    if (conflict.phoneConflict) {
      return { user: null, error: "This phone number is already registered. Please log in instead." };
    }

    const plainPassword = data.password && data.password.trim() ? data.password.trim() : normPhone;
    const passwordHash = hashPassword(plainPassword);
    const id = `u${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const now = new Date().toISOString();

    // STRICT SECURITY: All accounts created via system/API are assigned "customer".
    // Admin role can strictly ONLY be granted via direct SQL database update.
    const newRow: DbUserRow = {
      id,
      name: data.name.trim(),
      email: normEmail,
      phone: normPhone,
      password_hash: passwordHash,
      role: "customer",
      status: "active",
      default_address: data.defaultAddress?.trim() || "",
      created_at: now,
      updated_at: now,
    };

    if (isDbConfigured()) {
      try {
        const { error } = await supabaseServer.from("users").insert({
          id: newRow.id,
          name: newRow.name,
          email: newRow.email,
          phone: newRow.phone,
          password_hash: newRow.password_hash,
          role: newRow.role,
          status: newRow.status,
          default_address: newRow.default_address,
          created_at: newRow.created_at,
          updated_at: newRow.updated_at,
        });

        if (error) {
          console.warn("Supabase createUser insert error:", error);
        }
      } catch (err) {
        console.warn("Supabase createUser fallback:", err);
      }
    }

    inMemoryUsers.unshift(newRow);
    invalidateUsersStatsCache();
    return { user: mapRowToUser(newRow) };
  },

  /**
   * Auto find-or-create user during order checkout
   */
  async findOrCreateFromCheckout(data: {
    fullName: string;
    phone: string;
    email?: string;
    fullAddress: string;
  }): Promise<User> {
    const normPhone = normalizePhone(data.phone);
    const existing = await this.getUserByIdentifier(normPhone);

    if (existing) {
      // If user exists, update their address or email if not present
      const updates: Partial<{ defaultAddress: string; email: string }> = {};
      if (!existing.defaultAddress && data.fullAddress) {
        updates.defaultAddress = data.fullAddress;
      }
      if (!existing.email && data.email && data.email.trim()) {
        updates.email = normalizeEmail(data.email);
      }
      if (Object.keys(updates).length > 0) {
        await this.updateUser(existing.id, updates);
      }
      return existing;
    }

    // If email is not provided during checkout, leave it blank ("")
    const email = data.email && data.email.trim() ? normalizeEmail(data.email) : "";

    const res = await this.createUser({
      name: data.fullName,
      email,
      phone: normPhone,
      password: normPhone, // Default password is their mobile number
      defaultAddress: data.fullAddress,
      role: "customer",
    });

    if (res.user) {
      return res.user;
    }

    return {
      id: `u-${normPhone}`,
      name: data.fullName,
      email: email,
      phone: normPhone,
      role: "customer",
      status: "active",
      defaultAddress: data.fullAddress,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  },

  /**
   * Get all registered users with their order statistics for Admin Panel
   */
  async getAllUsersWithStats(forceRefresh = false): Promise<CustomerWithStats[]> {
    // 1. Return fresh in-memory cache instantly (0ms latency)
    if (!forceRefresh && cachedUsersWithStats && (Date.now() - lastUsersWithStatsTime < USERS_STATS_TTL_MS)) {
      return cachedUsersWithStats;
    }

    let usersList: DbUserRow[] = [];

    if (isDbConfigured()) {
      try {
        const queryPromise = Promise.resolve(
          supabaseServer
            .from("users")
            .select("*")
            .order("created_at", { ascending: false })
        );

        const result: any = await withTimeout(queryPromise, 600);

        if (result && !result.error && result.data && result.data.length > 0) {
          usersList = result.data as DbUserRow[];
        }
      } catch (err) {
        console.warn("Supabase getAllUsersWithStats fallback:", err);
      }
    }

    if (usersList.length === 0) {
      usersList = [...inMemoryUsers];
    }

    // Fetch all orders to compute stats
    const allOrders = await orderService.getAllOrders();

    // Build O(1) lookup maps for orders to avoid O(N*M) loop slowdowns
    const ordersByUserId = new Map<string, typeof allOrders>();
    const ordersByPhone = new Map<string, typeof allOrders>();
    const ordersByEmail = new Map<string, typeof allOrders>();

    for (const o of allOrders) {
      if (o.userId) {
        const list = ordersByUserId.get(o.userId) || [];
        list.push(o);
        ordersByUserId.set(o.userId, list);
      }
      const phone = o.customer?.phone ? normalizePhone(o.customer.phone) : "";
      if (phone) {
        const list = ordersByPhone.get(phone) || [];
        list.push(o);
        ordersByPhone.set(phone, list);
      }
      const email = o.customer?.email ? normalizeEmail(o.customer.email) : "";
      if (email) {
        const list = ordersByEmail.get(email) || [];
        list.push(o);
        ordersByEmail.set(email, list);
      }
    }

    const registeredUsersMap = new Set<string>();
    const results: CustomerWithStats[] = [];

    // Helper to merge and deduplicate orders for a customer
    const getCustomerOrders = (userId?: string, phone?: string, email?: string) => {
      const orderSet = new Map<string, (typeof allOrders)[0]>();
      if (userId && ordersByUserId.has(userId)) {
        for (const ord of ordersByUserId.get(userId)!) orderSet.set(ord.id, ord);
      }
      if (phone && ordersByPhone.has(phone)) {
        for (const ord of ordersByPhone.get(phone)!) orderSet.set(ord.id, ord);
      }
      if (email && ordersByEmail.has(email)) {
        for (const ord of ordersByEmail.get(email)!) orderSet.set(ord.id, ord);
      }
      return Array.from(orderSet.values()).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    };

    // 1. Process registered accounts
    for (const row of usersList) {
      const user = mapRowToUser(row);
      const userPhone = normalizePhone(user.phone);
      const userEmail = normalizeEmail(user.email);
      if (userPhone) registeredUsersMap.add(userPhone);
      if (userEmail) registeredUsersMap.add(userEmail);

      const userOrders = getCustomerOrders(user.id, userPhone, userEmail);
      const totalSpend = userOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
      const lastOrder = userOrders.length > 0 ? userOrders[0] : undefined;

      results.push({
        ...user,
        totalOrders: userOrders.length,
        totalSpend,
        lastOrderDate: lastOrder?.createdAt,
        recentOrders: userOrders,
      });
    }

    // 2. Extract unique customer checkouts from orders who don't have dedicated user accounts
    const seenOrderPhones = new Set<string>();
    for (const order of allOrders) {
      if (!order.customer || !order.customer.phone) continue;
      const orderPhone = normalizePhone(order.customer.phone);
      const orderEmail = order.customer.email ? normalizeEmail(order.customer.email) : "";

      if (registeredUsersMap.has(orderPhone) || (orderEmail && registeredUsersMap.has(orderEmail))) {
        continue;
      }
      if (seenOrderPhones.has(orderPhone)) {
        continue;
      }
      seenOrderPhones.add(orderPhone);

      const customerOrders = getCustomerOrders(undefined, orderPhone, orderEmail);
      const totalSpend = customerOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
      const lastOrder = customerOrders.length > 0 ? customerOrders[0] : undefined;

      results.push({
        id: `cust-${orderPhone}`,
        name: order.customer.fullName || "Store Customer",
        email: order.customer.email || "",
        phone: order.customer.phone,
        role: "customer",
        status: "active",
        defaultAddress: order.customer.fullAddress || `${order.customer.city || ""}, ${order.customer.district || ""}`.trim(),
        totalOrders: customerOrders.length,
        totalSpend,
        lastOrderDate: lastOrder?.createdAt,
        recentOrders: customerOrders,
        createdAt: customerOrders[customerOrders.length - 1]?.createdAt || new Date().toISOString(),
        updatedAt: lastOrder?.createdAt || new Date().toISOString(),
      });
    }

    // Sort by latest order date or spend
    results.sort((a, b) => {
      const dateA = a.lastOrderDate ? new Date(a.lastOrderDate).getTime() : 0;
      const dateB = b.lastOrderDate ? new Date(b.lastOrderDate).getTime() : 0;
      return dateB - dateA;
    });

    // Save to memory cache
    cachedUsersWithStats = results;
    lastUsersWithStatsTime = Date.now();

    return results;
  },

  /**
   * Get full details for a single customer including their orders
   */
  async getUserDetails(id: string): Promise<CustomerWithStats | null> {
    const user = await this.getUserById(id);
    if (!user) return null;

    const allOrders = await orderService.getAllOrders();
    const userPhone = normalizePhone(user.phone);
    const userEmail = normalizeEmail(user.email);

    const userOrders = allOrders.filter(
      (o) =>
        o.userId === user.id ||
        normalizePhone(o.customer.phone) === userPhone ||
        (o.customer.email && normalizeEmail(o.customer.email) === userEmail)
    );

    const totalSpend = userOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const lastOrder = userOrders.length > 0 ? userOrders[0] : undefined;

    return {
      ...user,
      totalOrders: userOrders.length,
      totalSpend,
      lastOrderDate: lastOrder?.createdAt,
      recentOrders: userOrders,
    };
  },

  /**
   * Update user profile fields
   */
  async updateUser(
    id: string,
    updates: Partial<{ name: string; email: string; phone: string; defaultAddress: string; status: "active" | "suspended" }>
  ): Promise<User | null> {
    if (isDbConfigured()) {
      try {
        const payload: Record<string, unknown> = {
          updated_at: new Date().toISOString(),
        };
        if (updates.name !== undefined) payload.name = updates.name.trim();
        if (updates.email !== undefined) payload.email = normalizeEmail(updates.email);
        if (updates.phone !== undefined) payload.phone = normalizePhone(updates.phone);
        if (updates.defaultAddress !== undefined) payload.default_address = updates.defaultAddress.trim();
        if (updates.status !== undefined) payload.status = updates.status;

        const { data, error } = await supabaseServer
          .from("users")
          .update(payload)
          .eq("id", id)
          .select()
          .maybeSingle();

        if (data && !error) {
          return mapRowToUser(data as DbUserRow);
        }
      } catch (err) {
        console.warn("Supabase updateUser fallback:", err);
      }
    }

    const idx = inMemoryUsers.findIndex((u) => u.id === id);
    if (idx !== -1) {
      if (updates.name !== undefined) inMemoryUsers[idx].name = updates.name;
      if (updates.email !== undefined) inMemoryUsers[idx].email = normalizeEmail(updates.email);
      if (updates.phone !== undefined) inMemoryUsers[idx].phone = normalizePhone(updates.phone);
      if (updates.defaultAddress !== undefined) inMemoryUsers[idx].default_address = updates.defaultAddress;
      if (updates.status !== undefined) inMemoryUsers[idx].status = updates.status;
      inMemoryUsers[idx].updated_at = new Date().toISOString();
      invalidateUsersStatsCache();
      return mapRowToUser(inMemoryUsers[idx]);
    }

    return null;
  },

  /**
   * Verify a user's current password
   */
  async verifyUserPassword(id: string, plainPassword: string): Promise<boolean> {
    let passwordHash = "";
    if (isDbConfigured()) {
      try {
        const { data } = await supabaseServer
          .from("users")
          .select("password_hash")
          .eq("id", id)
          .maybeSingle();
        if (data?.password_hash) {
          passwordHash = data.password_hash;
        }
      } catch (err) {
        console.warn("Supabase verifyUserPassword fallback:", err);
      }
    }

    if (!passwordHash) {
      const found = inMemoryUsers.find((u) => u.id === id);
      if (found) {
        passwordHash = found.password_hash;
      }
    }

    if (!passwordHash) return false;
    return verifyPassword(plainPassword, passwordHash);
  },

  /**
   * Update user password
   */
  async updatePassword(id: string, newPlainPassword: string): Promise<boolean> {
    const passwordHash = hashPassword(newPlainPassword);

    if (isDbConfigured()) {
      try {
        await supabaseServer
          .from("users")
          .update({ password_hash: passwordHash, updated_at: new Date().toISOString() })
          .eq("id", id);
      } catch (err) {
        console.warn("Supabase updatePassword fallback:", err);
      }
    }

    const idx = inMemoryUsers.findIndex((u) => u.id === id);
    if (idx !== -1) {
      inMemoryUsers[idx].password_hash = passwordHash;
      inMemoryUsers[idx].updated_at = new Date().toISOString();
      invalidateUsersStatsCache();
      return true;
    }

    return false;
  },
};
