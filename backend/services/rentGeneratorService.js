import Allocation from "../models/Allocation.js";
import RentPayment from "../models/RentPayment.js";
import { createNotification } from "./notificationService.js";

export const generateMonthlyRent = async () => {
  console.log("📅 Running Daily Rent Generator...");

  try {
    const month = new Date().getMonth() + 1;
    const year = new Date().getFullYear();
    const today = new Date().getDate();

    const allocations = await Allocation.find({
      status: "Active",
      rentDueDay: today,
    });

    console.log(`📅 Today: ${today}`);
    console.log(`🏠 Due Today: ${allocations.length}`);

    let generatedCount = 0;

    for (const allocation of allocations) {
      const alreadyExists = await RentPayment.findOne({
        allocationId: allocation._id,
        month,
        year,
      });

      if (alreadyExists) {
        console.log(`⏩ Already generated for ${allocation.tenantName}`);
        continue;
      }

      await RentPayment.create({
        tenantId: allocation.tenantId,
        allocationId: allocation._id,
        month,
        year,
        rentAmount: allocation.rentAmount,
        paidAmount: 0,
        dueAmount: allocation.rentAmount,
        status: "Pending",
      });

      generatedCount++;
      console.log(`✅ Rent generated for ${allocation.tenantName}`);
    }

    // 🔔 Create notification only if new rent records were generated
    if (generatedCount > 0) {
      const monthName = new Date().toLocaleString("default", {
        month: "long",
      });

      await { createNotification }({
        title: "Monthly Rent Generated",
        message: `${generatedCount} rent record(s) generated for ${monthName}.`,
        type: "Rent",
      });
    }

    console.log("🎉 Daily Rent Generation Completed");
  } catch (error) {
    console.log("❌ Rent Generator Error:", error.message);
  }
};
