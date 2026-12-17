import { clerkClient, getAuth } from "@clerk/express";
import type { RequestHandler } from "express";

export const requireSignedIn: RequestHandler = (req, res, next) => {
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ error: "Sign in to continue." });
    return;
  }
  next();
};

const staffEmails = () =>
  new Set(
    (process.env.DISPATCH_ADMIN_EMAILS ?? "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );

export const requireStaff: RequestHandler = async (req, res, next) => {
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ error: "Sign in to continue." });
    return;
  }

  const allowedEmails = staffEmails();
  if (allowedEmails.size === 0) {
    res.status(503).json({ error: "Staff access has not been configured." });
    return;
  }

  try {
    const user = await clerkClient.users.getUser(userId);
    const primaryEmail = user.emailAddresses.find(
      (address) => address.id === user.primaryEmailAddressId,
    );
    const isVerified = primaryEmail?.verification?.status === "verified";

    if (
      !primaryEmail ||
      !isVerified ||
      !allowedEmails.has(primaryEmail.emailAddress.toLowerCase())
    ) {
      res.status(403).json({ error: "Staff access is required." });
      return;
    }

    res.locals.staffUserId = userId;
    next();
  } catch (error) {
    req.log.error({ err: error }, "Unable to verify staff access");
    res.status(503).json({ error: "Staff access could not be verified." });
  }
};

export async function getVerifiedPrimaryEmail(userId: string): Promise<string> {
  const user = await clerkClient.users.getUser(userId);
  const primaryEmail = user.emailAddresses.find(
    (address) => address.id === user.primaryEmailAddressId,
  );
  if (!primaryEmail || primaryEmail.verification?.status !== "verified") {
    throw new Error("A verified primary email is required.");
  }
  return primaryEmail.emailAddress;
}
