import { pgTable, serial, text, boolean, timestamp } from "drizzle-orm/pg-core";

export const tasks = pgTable("tasks", {
  id: serial().primaryKey(),
  title: text().notNull(),
  description: text().notNull().default(""),
  completed: boolean().notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});
