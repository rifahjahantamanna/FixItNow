import { Router } from "express";
import * as serviceController from "./service.controller";
import { validateQuery } from "../../middlewares/validateQuery";
import { getServicesQuerySchema, getTechniciansQuerySchema } from "../../validators/service.validator";

const router = Router();

// All public — no `protect` middleware needed
router.get("/services", validateQuery(getServicesQuerySchema), serviceController.getServices);
router.get("/technicians", validateQuery(getTechniciansQuerySchema), serviceController.getTechnicians);
router.get("/technicians/:id", serviceController.getTechnicianById);
router.get("/categories", serviceController.getCategories);

export default router;