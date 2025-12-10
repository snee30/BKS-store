import express from "express";
import { sendPurchaseCampaign } from "../controllers/promotionalEmailController.js";
const router = express.Router();

router.post("/", sendPurchaseCampaign);

export default router;
