import { desc, eq } from "drizzle-orm";
import { Router, type IRouter } from "express";
import { getAuth } from "@clerk/express";
import {
  db,
  dispatchApplicationsTable,
  insertDispatchApplicationSchema,
  smsConsentsTable,
} from "@workspace/db";
import {
  ListMyApplicationsResponse,
  SubmitApplicationBody,
  SubmitApplicationResponse,
} from "@workspace/api-zod";
import {
  getVerifiedPrimaryEmail,
  requireSignedIn,
} from "../middlewares/auth";
import {
  SMS_CONSENT_PURPOSE,
  SMS_CONSENT_TEXT,
  SMS_CONSENT_VERSION,
} from "../lib/sms-consent";

export const SAFETY_ACKNOWLEDGMENT_VERSION = "2026-12-08-v1";
export const APPLICATION_CONSENT_VERSION = "2026-12-08-v1";

const router: IRouter = Router();

router.get("/applications/me", requireSignedIn, async (req, res): Promise<void> => {
  const userId = getAuth(req).userId;
  if (!userId) {
    res.status(401).json({ error: "Sign in to continue." });
    return;
  }

  const applications = await db
    .select()
    .from(dispatchApplicationsTable)
    .where(eq(dispatchApplicationsTable.clerkUserId, userId))
    .orderBy(desc(dispatchApplicationsTable.createdAt));

  res.json(ListMyApplicationsResponse.parse(applications));
});

router.post("/applications", requireSignedIn, async (req, res): Promise<void> => {
  const parsed = SubmitApplicationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Check the required fields and try again." });
    return;
  }

  const userId = getAuth(req).userId;
  if (!userId) {
    res.status(401).json({ error: "Sign in to continue." });
    return;
  }

  let email: string;
  try {
    email = await getVerifiedPrimaryEmail(userId);
  } catch {
    res.status(403).json({
      error: "Verify your account email before submitting an application.",
    });
    return;
  }

  const data = insertDispatchApplicationSchema.parse(parsed.data);
  const application = await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(dispatchApplicationsTable)
      .values({
        clerkUserId: userId,
        email,
        businessName: data.businessName.trim(),
        contactName: data.contactName.trim(),
        phone: data.phone.trim(),
        operatingState: data.operatingState.trim(),
        dotNumber: data.dotNumber?.trim() || null,
        mcNumber: data.mcNumber?.trim() || null,
        equipmentType: data.equipmentType,
        preferredLanes: data.preferredLanes.trim(),
        serviceNeeds: data.serviceNeeds.trim(),
        status: "submitted",
        applicationConsentAt: new Date(),
        applicationConsentVersion: APPLICATION_CONSENT_VERSION,
        safetyAcknowledgedAt: new Date(),
        safetyAcknowledgmentVersion: SAFETY_ACKNOWLEDGMENT_VERSION,
      })
      .returning();

    if (data.smsConsent) {
      await tx.insert(smsConsentsTable).values({
        name: data.contactName.trim(),
        email,
        phone: data.phone.trim(),
        source: "application",
        purpose: SMS_CONSENT_PURPOSE,
        consentVersion: SMS_CONSENT_VERSION,
        consentText: SMS_CONSENT_TEXT,
        clerkUserId: userId,
        applicationId: created.id,
      });
    }

    return created;
  });

  res.status(201).json(SubmitApplicationResponse.parse(application));
});

export default router;
