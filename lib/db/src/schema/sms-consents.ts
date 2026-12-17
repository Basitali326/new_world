import { createInsertSchema } from "drizzle-zod";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { z } from "zod/v4";

export const smsConsentsTable = sqliteTable(
  "sms_consents",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
    source: text("source").notNull(),
    purpose: text("purpose").notNull(),
    consentVersion: text("consent_version").notNull(),
    consentText: text("consent_text").notNull(),
    clerkUserId: text("clerk_user_id"),
    applicationId: integer("application_id"),
    consentedAt: integer("consented_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    index("sms_consents_phone_consented_idx").on(table.phone, table.consentedAt),
    index("sms_consents_application_idx").on(table.applicationId),
  ],
);

export const insertSmsConsentSchema = createInsertSchema(smsConsentsTable)
  .omit({ id: true, consentedAt: true })
  .extend({
    source: z.enum(["inquiry", "application"]),
  });

export type InsertSmsConsent = z.infer<typeof insertSmsConsentSchema>;
export type SmsConsent = typeof smsConsentsTable.$inferSelect;
