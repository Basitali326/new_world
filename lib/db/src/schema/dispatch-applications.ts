import { createInsertSchema } from "drizzle-zod";
import {
  index,
  integer,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";
import { z } from "zod/v4";

export const dispatchApplicationsTable = sqliteTable(
  "dispatch_applications",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    clerkUserId: text("clerk_user_id").notNull(),
    email: text("email").notNull(),
    businessName: text("business_name").notNull(),
    contactName: text("contact_name").notNull(),
    phone: text("phone").notNull(),
    operatingState: text("operating_state").notNull(),
    dotNumber: text("dot_number"),
    mcNumber: text("mc_number"),
    equipmentType: text("equipment_type").notNull(),
    preferredLanes: text("preferred_lanes").notNull(),
    serviceNeeds: text("service_needs").notNull(),
    status: text("status").notNull().default("submitted"),
    applicationConsentAt: integer("application_consent_at", { mode: "timestamp_ms" }).notNull(),
    applicationConsentVersion: text("application_consent_version").notNull(),
    safetyAcknowledgedAt: integer("safety_acknowledged_at", { mode: "timestamp_ms" }).notNull(),
    safetyAcknowledgmentVersion: text(
      "safety_acknowledgment_version",
    ).notNull(),
    staffNote: text("staff_note"),
    reviewedByUserId: text("reviewed_by_user_id"),
    reviewedAt: integer("reviewed_at", { mode: "timestamp_ms" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date())
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("dispatch_applications_user_created_idx").on(
      table.clerkUserId,
      table.createdAt,
    ),
    index("dispatch_applications_status_created_idx").on(
      table.status,
      table.createdAt,
    ),
  ],
);

export const insertDispatchApplicationSchema = createInsertSchema(
  dispatchApplicationsTable,
)
  .omit({
    id: true,
    clerkUserId: true,
    email: true,
    status: true,
    applicationConsentAt: true,
    applicationConsentVersion: true,
    safetyAcknowledgedAt: true,
    safetyAcknowledgmentVersion: true,
    staffNote: true,
    reviewedByUserId: true,
    reviewedAt: true,
    createdAt: true,
    updatedAt: true,
  })
  .extend({
    applicationConsent: z.literal(true),
    smsConsent: z.boolean(),
    safetyAcknowledged: z.literal(true),
  });

export type InsertDispatchApplication = z.infer<
  typeof insertDispatchApplicationSchema
>;
export type DispatchApplication = typeof dispatchApplicationsTable.$inferSelect;
