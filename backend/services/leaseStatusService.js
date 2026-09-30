import BusinessTenant from "../models/BusinessTenant.js";
import { createNotification } from "./notificationService.js";

export const updateLeaseStatus = async () => {
  try {
    const today = new Date();

    const tenants = await BusinessTenant.find();

    for (const tenant of tenants) {
      if (!tenant.leaseEndDate) continue;

      const endDate = new Date(tenant.leaseEndDate);

      const diffDays = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));

      // Lease already expired
      if (diffDays < 0) {
        if (tenant.leaseStatus !== "Expired") {
          tenant.leaseStatus = "Expired";

          await tenant.save();

          await { createNotification }({
            title: "Lease Expired",
            message: `${tenant.companyName}'s lease has expired.`,
            type: "warning",
          });
        }

        continue;
      }

      // Expires within 30 days
      if (diffDays <= 30) {
        if (tenant.leaseStatus !== "Expiring Soon") {
          tenant.leaseStatus = "Expiring Soon";

          await tenant.save();

          await { createNotification }({
            title: "Lease Expiring Soon",
            message: `${tenant.companyName}'s lease expires in ${diffDays} day(s).`,
            type: "info",
          });
        }

        continue;
      }

      // Still active
      if (tenant.leaseStatus !== "Active") {
        tenant.leaseStatus = "Active";

        await tenant.save();
      }
    }

    console.log("Lease status updated.");
  } catch (error) {
    console.log(error);
  }
};
