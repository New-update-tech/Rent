import CommercialProperty from "../models/CommercialProperty.js";
import BusinessTenant from "../models/BusinessTenant.js";
import CommercialLease from "../models/CommercialLease.js";
import CommercialRentPayment from "../models/CommercialRentPayment.js";

export const getCommercialDashboard = async (req, res) => {
  try {
    // Total Properties
    const totalProperties = await CommercialProperty.countDocuments();

    // Occupied Properties
    const occupiedProperties = await CommercialLease.countDocuments({
      status: "Active",
    });

    // Vacant Properties
    const vacantProperties = totalProperties - occupiedProperties;

    // Total Companies
    const totalCompanies = await BusinessTenant.countDocuments();

    // Active Leases
    const activeLeases = await CommercialLease.countDocuments({
      status: "Active",
    });

    // Verified Companies
    const verifiedCompanies = await BusinessTenant.countDocuments({
      kycStatus: "Verified",
    });

    // Current Month Revenue
    const today = new Date();

    const month = today.getMonth() + 1;
    const year = today.getFullYear();

    const paidPayments = await CommercialRentPayment.find({
      month,
      year,
      status: "Paid",
    });

    const monthlyRevenues = paidPayments.reduce(
      (sum, payment) => sum + payment.paidAmount,
      0,
    );

    // Pending Rent
    const pendingPayments = await CommercialRentPayment.find({
      month,
      year,
      status: { $ne: "Paid" },
    });

    const pendingRent = pendingPayments.reduce(
      (sum, payment) => sum + payment.balanceAmount,
      0,
    );

    const recentPayments = await CommercialRentPayment.find()
      .sort({ createdAt: -1 })
      .limit(5);

    const monthlyRevenue = [];

    for (let i = 1; i <= 12; i++) {
      const payments = await CommercialRentPayment.find({
        month: i,
        status: "Paid",
      });

      const total = payments.reduce(
        (sum, payment) => sum + payment.paidAmount,
        0,
      );

      monthlyRevenue.push({
        month: new Date(2026, i - 1).toLocaleString("default", {
          month: "short",
        }),
        amount: total,
      });
    }

    const rentTrend = [];

    for (let i = 1; i <= 12; i++) {
      const payments = await CommercialRentPayment.find({
        month: i,
      });

      const expected = payments.reduce(
        (sum, p) => sum + (p.monthlyRent || 0),
        0,
      );

      const collected = payments.reduce(
        (sum, p) => sum + (p.paidAmount || 0),
        0,
      );

      const pending = payments.reduce(
        (sum, p) => sum + (p.balanceAmount || 0),
        0,
      );

      rentTrend.push({
        month: new Date(2026, i - 1).toLocaleString("default", {
          month: "short",
        }),
        expected,
        collected,
        pending,
      });
    }

    res.json({
      success: true,
      data: {
        totalProperties,
        occupiedProperties,
        vacantProperties,
        totalCompanies,
        activeLeases,
        verifiedCompanies,
        monthlyRevenues,
        pendingRent,
        recentPayments,
        revenueChart: monthlyRevenue,
        rentTrend,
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
