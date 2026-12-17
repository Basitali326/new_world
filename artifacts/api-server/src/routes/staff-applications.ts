import { desc, eq } from "drizzle-orm";
import { Router, type IRouter } from "express";
import { getAuth } from "@clerk/express";
import {
  db,
  dispatchApplicationsTable,
} from "@workspace/db";
import {
  ListStaffApplicationsResponse,
  UpdateStaffApplicationBody,
  UpdateStaffApplicationParams,
  UpdateStaffApplicationResponse,
} from "@workspace/api-zod";
import { requireStaff } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/staff/applications", requireStaff, async (_req, res): Promise<void> => {
  const applications = await db
    .select()
    .from(dispatchApplicationsTable)
    .orderBy(desc(dispatchApplicationsTable.createdAt));

  res.json(ListStaffApplicationsResponse.parse(applications));
});

router.patch("/staff/applications/:id", requireStaff, async (req, res): Promise<void> => {
  const params = UpdateStaffApplicationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "The application ID is invalid." });
    return;
  }

  const parsed = UpdateStaffApplicationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Check the review status and note." });
    return;
  }

  const [existing] = await db
    .select()
    .from(dispatchApplicationsTable)
    .where(eq(dispatchApplicationsTable.id, params.data.id))
    .limit(1);

  if (!existing) {
    res.status(404).json({ error: "Application not found." });
    return;
  }

  const staffUserId = getAuth(req).userId;
  if (!staffUserId) {
    res.status(401).json({ error: "Sign in to continue." });
    return;
  }

  const [application] = await db
    .update(dispatchApplicationsTable)
    .set({
      status: parsed.data.status,
      staffNote:
        parsed.data.staffNote === undefined
          ? existing.staffNote
          : parsed.data.staffNote?.trim() || null,
      reviewedByUserId: staffUserId,
      reviewedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(dispatchApplicationsTable.id, params.data.id))
    .returning();

  res.json(UpdateStaffApplicationResponse.parse(application));
});

export default router;
