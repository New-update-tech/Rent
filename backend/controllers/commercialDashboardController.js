import CommercialProperty from "../models/CommercialProperty.js";
import BusinessTenant from "../models/BusinessTenant.js";
import CommercialRentPayment from "../models/CommercialRentPayment.js";

export const getCommercialDashboard = async (req, res) => {
  try {
    // Total Companies
    const totalCompanies = await BusinessTenant.countDocuments();

    // Total Commercial Properties
    const totalProperties = await CommercialProperty.countDocuments();

    // Occupied Properties
    // Properties currently occupied by tenants
    const occupiedUnits = await BusinessTenant.countDocuments({
      leaseStatus: "Active",
    });

    // Vacant properties
    const vacantUnits = totalProperties - occupiedUnits;

    // Current month & year
    const now = new Date();

    const month = now.getMonth() + 1;

    const year = now.getFullYear();

    // Current month payments
    const payments = await CommercialRentPayment.find({
      month,
      year,
    });

    // Total Monthly Rent
    const totalMonthlyRent = payments.reduce(
      (sum, payment) => sum + (payment.monthlyRent || 0),
      0,
    );

    // Total Collected
    const totalCollected = payments.reduce(
      (sum, payment) => sum + (payment.paidAmount || 0),
      0,
    );

    // Outstanding Balance
    const outstandingBalance = payments.reduce(
      (sum, payment) => sum + (payment.balanceAmount || 0),
      0,
    );

    // Overdue Payments
    const overduePayments = payments.filter(
      (payment) => payment.status === "Overdue",
    ).length;

    // Recent Payments
    const recentPayments = await CommercialRentPayment.find()
      .populate("companyId", "companyName")
      .populate("propertyId", "propertyName")
      .sort({ paymentDate: -1 })
      .limit(5);

    const overdueCompanies = await CommercialRentPayment.find({
      status: "Overdue",
    })
      .populate("companyId", "companyName mobile")
      .populate("propertyId", "propertyName")
      .sort({ dueDate: 1 })
      .limit(5);

    const monthlyCollection = [];

    for (let i = 1; i <= 12; i++) {
      const monthlyPayments = await CommercialRentPayment.find({
        year,
        month: i,
      });

      const collected = monthlyPayments.reduce(
        (sum, payment) => sum + (payment.paidAmount || 0),
        0,
      );

      monthlyCollection.push({
        month: new Date(0, i - 1).toLocaleString("default", {
          month: "short",
        }),
        collected,
      });
    }

    // 👇 PUT THE RESPONSE HERE
    res.status(200).json({
      success: true,
      dashboard: {
        totalCompanies,
        totalProperties,
        occupiedUnits,
        vacantUnits,

        totalMonthlyRent,
        totalCollected,
        outstandingBalance,
        overduePayments,

        recentPayments,
        overdueCompanies,
        monthlyCollection,
      },
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
