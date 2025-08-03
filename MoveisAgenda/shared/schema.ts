import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const clients = pgTable("clients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const services = pgTable("services", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").references(() => clients.id).notNull(),
  furnitureType: text("furniture_type").notNull(),
  date: text("date").notNull(), // YYYY-MM-DD format
  startTime: text("start_time").notNull(), // HH:MM format
  estimatedDuration: integer("estimated_duration").notNull(), // minutes
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  difficulty: text("difficulty").notNull(), // facil, medio, dificil
  paymentMethod: text("payment_method").notNull(),
  notes: text("notes"),
  isNewClient: boolean("is_new_client").default(false),
  hasElevator: boolean("has_elevator").default(false),
  isUrgent: boolean("is_urgent").default(false),
  status: text("status").default("agendado"), // agendado, concluido, cancelado
  // Address fields
  cep: text("cep").notNull(),
  street: text("street").notNull(),
  neighborhood: text("neighborhood"),
  complement: text("complement"),
  city: text("city").default("São Paulo"),
  state: text("state").default("SP"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertClientSchema = createInsertSchema(clients).omit({
  id: true,
  createdAt: true,
});

export const insertServiceSchema = createInsertSchema(services).omit({
  id: true,
  createdAt: true,
});

export type InsertClient = z.infer<typeof insertClientSchema>;
export type Client = typeof clients.$inferSelect;
export type InsertService = z.infer<typeof insertServiceSchema>;
export type Service = typeof services.$inferSelect;

// Combined type for service with client data
export type ServiceWithClient = Service & {
  client: Client;
};
