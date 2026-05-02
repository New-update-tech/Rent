import express from "express";
import {
  addHouse,
  getAllHouses,
  getHouseById,
  updateHouse,
  deleteHouse,
} from "../controllers/houseController.js";

const router = express.Router();
router.post("/add", addHouse);
router.get("/list", getAllHouses);
router.get("/:id", getHouseById);
router.put("/update/:id", updateHouse);
router.delete("/delete/:id", deleteHouse);
export default router;
