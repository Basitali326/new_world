import { Router, type IRouter } from "express";
import applicationsRouter from "./applications";
import healthRouter from "./health";
import smsConsentsRouter from "./sms-consents";
import staffApplicationsRouter from "./staff-applications";

const router: IRouter = Router();

router.use(healthRouter);
router.use(applicationsRouter);
router.use(smsConsentsRouter);
router.use(staffApplicationsRouter);

export default router;
