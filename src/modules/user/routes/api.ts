import { Router } from "express";
import { authenticate } from "@/middlewares/auth.js";
import {
	destroy,
	index,
	show,
	store,
	update,
} from "@/modules/user/controllers/user.controller.js";

const router = Router();

router.get("/", authenticate, index);
router.get("/:id", authenticate, show);
router.post("/", authenticate, store);
router.put("/:id", authenticate, update);
router.delete("/:id", authenticate, destroy);

export default router;
