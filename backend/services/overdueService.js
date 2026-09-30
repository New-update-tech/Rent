import Allocation from "../models/Allocation.js";
import RentPayment from "../models/RentPayment.js";

export const runOverdueChecker = async () => {
  console.log("🔔 Running Overdue Checker...");

  try {
    const today = new Date().getDate();
    const month = new Date().getMonth() + 1;
    const year = new Date().getFullYear();

    console.log(`📅 Today: ${today}`);

    const allocations = await Allocation.find({
      status: "Active",
    });

    console.log(`🏠 Active Allocations: ${allocations.length}`);

    for (const allocation of allocations) {
      console.log(
        `Checking ${allocation.tenantName} (Due Day: ${allocation.rentDueDay})`,
      );

      // Skip if due date has not passed yet
      if (today <= allocation.rentDueDay) {
        console.log("⏩ Not overdue yet");
        continue;
      }

      const payment = await RentPayment.findOne({
        allocationId: allocation._id,
        month,
        year,
      });

      if (!payment) {
        console.log("❌ No payment record");
        continue;
      }

      if (payment.status === "Pending" || payment.status === "Partial") {
        payment.status = "Overdue";

        await payment.save();

        console.log(`🔴 ${allocation.tenantName} marked as Overdue`);
      } else {
        console.log(`✅ ${allocation.tenantName} already Paid`);
      }
    }

    console.log("🎉 Overdue Check Completed");
  } catch (error) {
    console.log("❌ Overdue Checker Error:", error.message);
  }
};
