import PaymentHistory from "../models/PaymentHistory.js";
import Allocation from "../models/Allocation.js";
import RentPayment from "../models/RentPayment.js";
import { getAuth } from "@clerk/express";

const MONTH_LABELS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const getPaymentHistory = async (req, res) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in.",
      });
    }

    const {
      month,
      year,
      fromMonth,
      fromDate,
      toDate,
      paymentMethod,
      tenantId,
      houseId,
      search,
    } = req.query;

    const ownerAllocationIds = await Allocation.find({ userId }).distinct("_id");
    const filter = {
      allocationId: { $in: ownerAllocationIds },
    };

    if (fromMonth && /^\d{4}-\d{2}$/.test(fromMonth)) {
      const [fy, fm] = fromMonth.split("-").map(Number);
      filter.$or = [
        { year: { $gt: fy } },
        { year: fy, month: { $gte: fm } },
      ];
    } else {
      if (month) filter.month = Number(month);
      if (year) filter.year = Number(year);
    }

    if (fromDate || toDate) {
      filter.paymentDate = {};
      if (fromDate) filter.paymentDate.$gte = new Date(fromDate);
      if (toDate) {
        const end = new Date(toDate);
        end.setHours(23, 59, 59, 999);
        filter.paymentDate.$lte = end;
      }
    }

    if (paymentMethod) {
      filter.paymentMethod = paymentMethod;
    }

    if (tenantId) {
      filter.tenantId = tenantId;
    }

    if (houseId) {
      filter.houseId = houseId;
    }

    let payments = await PaymentHistory.find(filter)
      .populate("tenantId")
      .populate("houseId")
      .populate("allocationId")
      .populate("rentPaymentId")
      .sort({ paymentDate: -1 });

    // Search by tenant name or house number
    if (search) {
      const q = search.toLowerCase();
      payments = payments.filter(
        (item) =>
          item.tenantId?.tenantName?.toLowerCase().includes(q) ||
          item.houseId?.houseNumber?.toLowerCase().includes(q),
      );
    }

    res.status(200).json({
      success: true,
      count: payments.length,
      data: payments,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Returns Paid / Partial / Not Paid status for every tenant for a given month (and optional date filter)
export const getMonthlyPaymentStatus = async (req, res) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in.",
      });
    }

    const now = new Date();
    const { month, year, fromMonth, fromDate, search, status: statusFilter } =
      req.query;

    let targetYear = Number(year) || now.getFullYear();
    let targetMonth = Number(month) || now.getMonth() + 1;

    if (fromMonth && /^\d{4}-\d{2}$/.test(fromMonth)) {
      const [fy, fm] = fromMonth.split("-").map(Number);
      targetYear = fy;
      targetMonth = fm;
    } else if (fromDate && !Number.isNaN(Date.parse(fromDate))) {
      const d = new Date(fromDate);
      targetYear = d.getFullYear();
      targetMonth = d.getMonth() + 1;
    }

    const periodStart = new Date(targetYear, targetMonth - 1, 1);
    const periodEnd = new Date(targetYear, targetMonth, 0, 23, 59, 59, 999);

    const allocations = await Allocation.find({
      userId,
      isDeleted: { $ne: true },
      keyHandoverDate: { $lte: periodEnd },
      $or: [{ status: "Active" }, { vacateDate: { $gte: periodStart } }],
    })
      .populate("tenantId")
      .populate("houseId")
      .sort({ createdAt: -1 });

    const rentPayments = await RentPayment.find({
      allocationId: { $in: allocations.map((a) => a._id) },
      month: targetMonth,
      year: targetYear,
    }).lean();

    const paymentMap = new Map(
      rentPayments.map((p) => [String(p.allocationId), p]),
    );

    let rows = allocations.map((allocation) => {
      const payment = paymentMap.get(String(allocation._id));
      const rentAmount = Number(payment?.rentAmount ?? allocation.rentAmount ?? 0);
      const paidAmount = Number(payment?.paidAmount ?? 0);
      const dueAmount = payment
        ? Number(payment.dueAmount ?? Math.max(0, rentAmount - paidAmount))
        : rentAmount;
      const isPaid =
        payment?.status === "Paid" || (paidAmount > 0 && dueAmount === 0);
      const isPartial =
        !isPaid && (payment?.status === "Partial" || (paidAmount > 0 && dueAmount > 0));
      const displayStatus = isPaid
        ? "Paid"
        : isPartial
          ? "Partial"
          : "Not Paid";

      return {
        _id: payment?._id || `arrear-${allocation._id}-${targetYear}-${targetMonth}`,
        rentPaymentId: payment?._id || null,
        allocationId: allocation._id,
        tenantId: allocation.tenantId?._id || allocation.tenantId || null,
        tenantName: allocation.tenantName || allocation.tenantId?.tenantName || "",
        phone: allocation.phone || allocation.tenantId?.phone || "",
        houseId: allocation.houseId?._id || null,
        houseNumber: allocation.houseId?.houseNumber || "",
        city: allocation.houseId?.city || "",
        address: allocation.houseId?.address || "",
        ebNumber: allocation.houseId?.ebNumber || "",
        receiptNumber: payment?.receiptNumber || "",
        rentAmount,
        paidAmount,
        dueAmount,
        paymentMethod: payment?.paymentMethod || "",
        paymentDate: payment?.paymentDate || null,
        remarks: payment?.remarks || "",
        month: targetMonth,
        year: targetYear,
        monthLabel: `${MONTH_LABELS[targetMonth - 1]} ${targetYear}`,
        status: displayStatus,
        allocationStatus: allocation.status,
      };
    });

    if (search) {
      const q = search.trim().toLowerCase();
      rows = rows.filter(
        (r) =>
          r.tenantName.toLowerCase().includes(q) ||
          r.houseNumber.toLowerCase().includes(q) ||
          r.city.toLowerCase().includes(q),
      );
    }

    if (statusFilter) {
      rows = rows.filter((r) => r.status === statusFilter);
    }

    return res.status(200).json({
      success: true,
      month: targetMonth,
      year: targetYear,
      monthLabel: `${MONTH_LABELS[targetMonth - 1]} ${targetYear}`,
      count: rows.length,
      data: rows,
    });
  } catch (error) {
    console.error("Get monthly payment status error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch monthly payment status",
    });
  }
};
