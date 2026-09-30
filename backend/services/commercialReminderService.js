import CommercialRentPayment from "../models/CommercialRentPayment.js";
import { createNotification } from "./notificationService.js";
import { sendOverdueEmail } from "./emailService.js";

export const checkCommercialOverduePayments = async () => {
  try {
    const today = new Date().getDate();

    const payments = await CommercialRentPayment.find({
      status: { $in: ["Pending", "Partial"] },
    }).populate("companyId");

    for (const payment of payments) {
      if (today > payment.rentDueDay) {
        payment.status = "Overdue";
        await payment.save();

        await { createNotification }({
          title: "Commercial Rent Overdue",
          message: `${payment.companyId.companyName} has overdue rent for ${payment.month}/${payment.year}.`,
          type: "warning",
        });
        if (payment.companyId?.email) {
          await sendOverdueEmail({
            companyName: payment.companyId.companyName,
            email: payment.companyId.email,
            amount: payment.balanceAmount,
            month: payment.month,
            year: payment.year,
          });
        }

        console.log(
          `Overdue notification created for ${payment.companyId.companyName}`,
        );
      }
    }
  } catch (error) {
    console.log(error);
  }
};
