import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const jobs = pgTable("jobs", {
  id: varchar("id").primaryKey(),
  description: text("description").notNull(),
  machine: text("machine").notNull(),
  priority: text("priority").notNull().default("normal"), // low, normal, high, urgent
  status: text("status").notNull().default("queued"), // queued, active, completed
  currentLevel: integer("current_level").notNull().default(1), // 1-4 for machining levels
  totalLevels: integer("total_levels").notNull().default(4),
  estimatedTime: integer("estimated_time").notNull(), // in minutes
  startTime: timestamp("start_time"),
  endTime: timestamp("end_time"),
  actualDuration: integer("actual_duration"), // in minutes
  operatorName: text("operator_name"),
  notes: text("notes"),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const jobLevels = pgTable("job_levels", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull().references(() => jobs.id),
  level: integer("level").notNull(), // 1: roughing, 2: semi-finishing, 3: finishing, 4: inspection
  name: text("name").notNull(),
  status: text("status").notNull().default("pending"), // pending, in_progress, completed
  startTime: timestamp("start_time"),
  endTime: timestamp("end_time"),
  duration: integer("duration"), // in minutes
  notes: text("notes"),
});

export const machines = pgTable("machines", {
  id: varchar("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // CNC, MILL, LATHE, DRILL, ASSEMBLY
  status: text("status").notNull().default("available"), // available, in_use, maintenance
  currentJobId: varchar("current_job_id").references(() => jobs.id),
});

export const insertJobSchema = createInsertSchema(jobs).omit({
  createdAt: true,
  startTime: true,
  endTime: true,
  actualDuration: true,
});

export const insertJobLevelSchema = createInsertSchema(jobLevels).omit({
  id: true,
  startTime: true,
  endTime: true,
  duration: true,
});

export const insertMachineSchema = createInsertSchema(machines);

export type Job = typeof jobs.$inferSelect;
export type InsertJob = z.infer<typeof insertJobSchema>;
export type JobLevel = typeof jobLevels.$inferSelect;
export type InsertJobLevel = z.infer<typeof insertJobLevelSchema>;
export type Machine = typeof machines.$inferSelect;
export type InsertMachine = z.infer<typeof insertMachineSchema>;

export const MACHINING_LEVELS = [
  { level: 1, name: "Roughing" },
  { level: 2, name: "Semi-finishing" },
  { level: 3, name: "Finishing" },
  { level: 4, name: "Inspection" },
];

export const PRIORITY_COLORS = {
  low: "success",
  normal: "primary", 
  high: "warning",
  urgent: "destructive",
} as const;

export const STATUS_COLORS = {
  queued: "secondary",
  active: "primary",
  completed: "success",
} as const;
