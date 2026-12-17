import { desc } from "drizzle-orm";
import { Router, type IRouter } from "express";
import {
  db,
  insertSmsConsentSchema,
  smsConsentsTable,
} from "@workspace/db";
import {
  CreateSmsConsentBody,
  CreateSmsConsentResponse,
  ListStaffSmsConsentsResponse,
} from "@workspace/api-zod";
import { requireStaff } from "../middlewares/auth";
import {
  SMS_CONSENT_PURPOSE,
  SMS_CONSENT_TEXT,
  SMS_CONSENT_VERSION,
} from "../lib/sms-consent";

const router: IRouter = Router();

router.post("/sms-consents", async (req, res): Promise<void> => {
  const parsed = CreateSmsConsentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Check the SMS consent details and try again." });
    return;
  }

  const data = insertSmsConsentSchema.parse({
    name: parsed.data.name.trim(),
    email: parsed.data.email.trim().toLowerCase(),
    phone: parsed.data.phone.trim(),
    source: "inquiry",
    purpose: SMS_CONSENT_PURPOSE,
    consentVersion: SMS_CONSENT_VERSION,
    consentText: SMS_CONSENT_TEXT,
    clerkUserId: null,
    applicationId: null,
  });
  const [record] = await db.insert(smsConsentsTable).values(data).returning();

  res.status(201).json(
    CreateSmsConsentResponse.parse({
      id: record.id,
      consentedAt: record.consentedAt,
      consentVersion: record.consentVersion,
    }),
  );
});

router.get("/staff/sms-consents", requireStaff, async (_req, res): Promise<void> => {
  const records = await db
    .select({
      id: smsConsentsTable.id,
      name: smsConsentsTable.name,
      email: smsConsentsTable.email,
      phone: smsConsentsTable.phone,
      source: smsConsentsTable.source,
      purpose: smsConsentsTable.purpose,
      consentVersion: smsConsentsTable.consentVersion,
      consentText: smsConsentsTable.consentText,
      consentedAt: smsConsentsTable.consentedAt,
    })
    .from(smsConsentsTable)
    .orderBy(desc(smsConsentsTable.consentedAt));

  res.json(ListStaffSmsConsentsResponse.parse(records));
});

export default router;
