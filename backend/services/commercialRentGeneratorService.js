import BusinessTenant from "../models/BusinessTenant.js";
import CommercialRentPayment from "../models/CommercialRentPayment.js";
import { createNotification } from "./notificationService.js";
export const generateCommercialMonthlyRent = async () => {
  try {
    const today = new Date();

    const currentMonth = today.getMonth() + 1;
    const currentYear = today.getFullYear();
    const currentDay = today.getDate();

    // Only active leases
    const tenants = await BusinessTenant.find({
      leaseStatus: "Active",
    });

    for (const tenant of tenants) {
      // Generate rent only on the configured due day
      if (tenant.rentDueDay !== currentDay) continue;

      // Prevent duplicate monthly record
      const existing = await CommercialRentPayment.findOne({
        businessTenant: tenant._id,
        month: currentMonth,
        year: currentYear,
      });

      if (existing) continue;

      const dueDate = new Date(
        currentYear,
        currentMonth - 1,
        tenant.rentDueDay,
      );

      await CommercialRentPayment.create({
        businessTenant: tenant._id,
        propertyId: tenant.propertyId,
        companyName: tenant.companyName,

        month: currentMonth,
        year: currentYear,

        dueDate,

        monthlyRent: tenant.monthlyRent,

        paidAmount: 0,
        balanceAmount: tenant.monthlyRent,

        status: "Pending",
      });

      // Create notification
      await { createNotification }({
        title: "Commercial Rent Generated",
        message: `${tenant.companyName} rent generated for ${currentMonth}/${currentYear}`,
        type: "info",
      });
    }

    console.log("Commercial monthly rent generated successfully.");
  } catch (error) {
    console.log(error);
  }
};
