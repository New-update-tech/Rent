import Refund from "../models/refundModel.js";
import Sendoff from "../models/sendoffModel.js";

export const createRefund = async (req, res) => {
  try {
    const { sendoffId } = req.body;

    // get sendoff data
    const sendoff = await Sendoff.findById(sendoffId)
      .populate("tenantId")
      .populate("houseId");

    if (!sendoff) {
      return res.status(404).json({ message: "Sendoff not found" });
    }

    const advance = sendoff.advanceAmount || 0;
    const pendingRent = sendoff.pendingRent || 0;
    const maintenance = sendoff.maintenanceCost || 0;
    const damage = sendoff.damageCost || 0;

    const totalDeduction = pendingRent + maintenance + damage;
    const refundAmount = advance - totalDeduction;

    const refund = await Refund.create({
      tenantId: sendoff.tenantId._id,
      houseId: sendoff.houseId._id,
      advanceAmount: advance,
      pendingRent,
      maintenanceCost: maintenance,
      damageCost: damage,
      totalDeduction,
      refundAmount,
    });

    res.json({ success: true, data: refund });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
