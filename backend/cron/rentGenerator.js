import cron from "node-cron";
import { generateMonthlyRent } from "../services/rentGeneratorService.js";
import { updateLeaseStatus } from "../services/leaseStatusService.js";
import { generateCommercialMonthlyRent } from "../services/commercialRentGeneratorService.js";
import { generateCommercialRent } from "../controllers/commercialRentPaymentController.js";

cron.schedule("0 0 * * *", async () => {
  try {
    console.log("🚀 Running Daily Rental Automation...");

    // Residential Rent
    await generateMonthlyRent();

    // Commercial Rent
    await generateCommercialMonthlyRent();

    await generateMonthlyCommercialRent();

    // Lease Status
    await updateLeaseStatus();

    console.log("✅ Daily Rental Automation Completed");
  } catch (error) {
    console.log(error);
  }
});
