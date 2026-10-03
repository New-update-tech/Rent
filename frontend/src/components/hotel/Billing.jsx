import React, { useEffect, useState } from "react";
import axios from "axios";
import { Plus, Pencil, Trash2, Search, Receipt } from "lucide-react";

const Billing = () => {
  const [guests, setGuests] = useState([]);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingBillId, setEditingBillId] = useState(null);

  const [formData, setFormData] = useState({
    guestId: "",
    roomId: "",
    checkInDate: "",
    checkOutDate: "",
    numberOfNights: 1,
    roomCharge: 0,
    extraCharges: 0,
    discount: 0,
    tax: 0,
    totalAmount: 0,
    paymentMethod: "Cash",
    paymentStatus: "Pending",
    paidAmount: 0,
    notes: "",
  });
  const total = Number(formData.totalAmount) || 0;
  const paid = Number(formData.paidAmount) || 0;

  if (paid < 0) {
    alert("Paid amount cannot be negative.");
    return;
  }

  if (paid > total) {
    alert("Paid amount cannot be greater than total amount.");
    return;
  }

  if (formData.paymentStatus === "Paid" && paid !== total) {
    alert("For Paid status, the full amount must be paid.");
    return;
  }

  if (formData.paymentStatus === "Pending" && paid > 0) {
    alert("Pending status cannot have a paid amount.");
    return;
  }
  if (formData.paymentStatus === "Partial" && (paid <= 0 || paid >= total)) {
    alert(
      "Partial payment must be greater than 0 and less than the total amount.",
    );
    return;
  }

  // =========================
  // FETCH GUESTS
  // =========================
  const fetchGuests = async () => {
    try {
      const response = await axios.get(
        "https://rentapp-api-vxdq.onrender.com/api/hotel/guests",
      );

      setGuests(response.data.data || []);
    } catch (error) {
      console.error("Error fetching guests:", error);
    }
  };

  // =========================
  // FETCH BILLS
  // =========================
  const fetchBills = async () => {
    try {
      const response = await axios.get(
        "https://rentapp-api-vxdq.onrender.com/api/hotel/billing",
      );

      setBills(response.data.data || []);
    } catch (error) {
      console.error("Error fetching bills:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuests();
    fetchBills();
  }, []);

  // =========================
  // HANDLE INPUT
  // =========================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =========================
  // SELECT GUEST
  // =========================

  const handleGuestChange = (e) => {
    const guestId = e.target.value;

    const guest = guests.find((item) => item._id === guestId);

    if (!guest) {
      setFormData((prev) => ({
        ...prev,
        guestId: "",
        roomId: "",
        checkInDate: "",
        checkOutDate: "",
        numberOfNights: 1,
        roomCharge: 0,
        totalAmount: 0,
      }));

      return;
    }

    if (guest.status !== "Checked-Out") {
      alert("Billing can only be created after the guest has checked out.");
      return;
    }

    if (!guest.actualCheckOutDate) {
      alert("Actual checkout date is missing for this guest.");
      return;
    }

    const checkIn = new Date(guest.checkInDate);
    const checkOut = new Date(guest.actualCheckOutDate);

    const nights = Math.max(
      1,
      Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24)),
    );

    const roomPrice = Number(guest.roomId?.pricePerNight || 0);
    const roomCharge = nights * roomPrice;

    setFormData((prev) => ({
      ...prev,
      guestId: guest._id,
      roomId: guest.roomId?._id || "",
      checkInDate: guest.checkInDate ? guest.checkInDate.substring(0, 10) : "",
      checkOutDate: guest.actualCheckOutDate
        ? guest.actualCheckOutDate.substring(0, 10)
        : "",
      numberOfNights: nights,
      roomCharge,
    }));
  };

  // =========================
  // CALCULATE TOTAL
  // =========================
  const calculateTotal = ({ roomCharge, extraCharges, discount, tax }) => {
    const total =
      Number(roomCharge || 0) +
      Number(extraCharges || 0) +
      Number(tax || 0) -
      Number(discount || 0);

    setFormData((prev) => ({
      ...prev,
      totalAmount: Math.max(0, total),
    }));
  };

  // =========================
  // HANDLE AMOUNT CHANGE
  // =========================
  const handleAmountChange = (e) => {
    const { name, value } = e.target;

    const updatedData = {
      ...formData,
      [name]: value,
    };

    const total =
      Number(updatedData.roomCharge || 0) +
      Number(updatedData.extraCharges || 0) +
      Number(updatedData.tax || 0) -
      Number(updatedData.discount || 0);

    setFormData({
      ...updatedData,
      totalAmount: Math.max(0, total),
    });
  };

  // =========================
  // ADD BILL
  // =========================
  const handleAddBill = () => {
    setEditingBillId(null);

    setFormData({
      guestId: "",
      roomId: "",
      checkInDate: "",
      checkOutDate: "",
      numberOfNights: 1,
      roomCharge: 0,
      extraCharges: 0,
      discount: 0,
      tax: 0,
      totalAmount: 0,
      paymentMethod: "Cash",
      paymentStatus: "Pending",
      paidAmount: 0,
      notes: "",
    });

    setShowModal(true);
  };

  // =========================
  // EDIT BILL
  // =========================
  const handleEdit = (bill) => {
    setEditingBillId(bill._id);

    setFormData({
      guestId: bill.guestId?._id || bill.guestId || "",
      roomId: bill.roomId?._id || bill.roomId || "",
      checkInDate: bill.checkInDate ? bill.checkInDate.substring(0, 10) : "",
      checkOutDate: bill.checkOutDate ? bill.checkOutDate.substring(0, 10) : "",
      numberOfNights: bill.numberOfNights || 1,
      roomCharge: bill.roomCharge || 0,
      extraCharges: bill.extraCharges || 0,
      discount: bill.discount || 0,
      tax: bill.tax || 0,
      totalAmount: bill.totalAmount || 0,
      paymentMethod: bill.paymentMethod || "Cash",
      paymentStatus: bill.paymentStatus || "Pending",
      paidAmount: bill.paidAmount || 0,
      notes: bill.notes || "",
    });

    setShowModal(true);
  };

  // =========================
  // SAVE BILL
  // =========================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const billData = {
        guestId: formData.guestId,
        extraCharges: Number(formData.extraCharges) || 0,
        discount: Number(formData.discount) || 0,
        tax: Number(formData.tax) || 0,
        paymentMethod: formData.paymentMethod,
        paymentStatus: formData.paymentStatus,
        paidAmount: Number(formData.paidAmount) || 0,
        notes: formData.notes,
      };

      if (editingBillId) {
        await axios.put(
          `https://rentapp-api-vxdq.onrender.com/api/hotel/billing/${editingBillId}`,
          billData,
        );

        alert("Bill updated successfully!");
      } else {
        await axios.post(
          "https://rentapp-api-vxdq.onrender.com/api/hotel/billing",
          billData,
        );

        alert("Bill created successfully!");
      }

      setShowModal(false);
      setEditingBillId(null);

      fetchBills();
    } catch (error) {
      console.error("Error saving bill:", error);

      alert(error.response?.data?.message || "Failed to save bill");
    }
  };

  // =========================
  // DELETE BILL
  // =========================
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this bill?",
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(
        `https://rentapp-api-vxdq.onrender.com/api/hotel/billing/${id}`,
      );

      alert("Bill deleted successfully!");

      fetchBills();
    } catch (error) {
      console.error("Error deleting bill:", error);

      alert(error.response?.data?.message || "Failed to delete bill");
    }
  };

  const availableGuests = guests.filter((guest) => {
    const existingBill = bills.find(
      (bill) => (bill.guestId?._id || bill.guestId) === guest._id,
    );

    return (
      guest.status === "Checked-Out" &&
      (!existingBill || guest._id === formData.guestId)
    );
  });

  // =========================
  // SEARCH
  // =========================
  const filteredBills = bills.filter((bill) => {
    const searchText = search.toLowerCase();

    return (
      bill.guestId?.guestName?.toLowerCase().includes(searchText) ||
      bill.guestId?.phone?.toLowerCase().includes(searchText) ||
      bill.roomId?.roomNumber?.toLowerCase().includes(searchText)
    );
  });

  const handlePayment = async (bill) => {
    const remainingAmount =
      Number(bill.totalAmount || 0) - Number(bill.paidAmount || 0);

    const payment = window.prompt(
      `Remaining amount: ₹${remainingAmount}\n\nEnter total paid amount:`,
    );

    if (payment === null) return;

    const paidAmount = Number(payment);

    if (Number.isNaN(paidAmount)) {
      alert("Please enter a valid amount.");
      return;
    }

    if (paidAmount < 0) {
      alert("Payment cannot be negative.");
      return;
    }

    if (paidAmount > bill.totalAmount) {
      alert("Payment cannot be greater than total amount.");
      return;
    }

    try {
      await axios.put(
        `https://rentapp-api-vxdq.onrender.com/api/hotel/payment/${bill._id}`,
        {
          paidAmount,
          paymentMethod: bill.paymentMethod,
        },
      );

      alert("Payment updated successfully");

      fetchBills();
    } catch (error) {
      console.error("Payment error:", error);

      alert(error.response?.data?.message || "Unable to update payment");
    }
  };

  const handleReceipt = (bill) => {
    if (bill.paymentStatus !== "Paid") {
      alert("Receipt can only be generated after full payment.");
      return;
    }

    const guest = bill.guestId;
    const room = bill.roomId;

    const receiptWindow = window.open("", "_blank", "width=800,height=900");

    if (!receiptWindow) {
      alert("Please allow pop-ups to print the receipt.");
      return;
    }

    receiptWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Hotel Payment Receipt</title>

        <script src="https://cdn.tailwindcss.com"></script>
      </head>

      <body class="bg-gray-100 p-8">

        <div class="max-w-2xl mx-auto bg-white border border-gray-200 rounded-xl p-8">

          <!-- Header -->
          <div class="text-center border-b pb-6 mb-6">
            <h1 class="text-2xl font-bold text-gray-800">
              HOTEL PAYMENT RECEIPT
            </h1>

            <p class="text-gray-500 mt-2">
              Thank you for staying with us
            </p>
          </div>

          <!-- Guest Information -->
          <div class="mb-6">

            <h2 class="text-lg font-semibold text-gray-800 mb-3">
              Guest Information
            </h2>

            <div class="space-y-2">

              <div class="flex justify-between border-b pb-2">
                <span class="font-medium text-gray-600">
                  Guest
                </span>

                <span class="text-gray-800">
                  ${guest?.guestName || "-"}
                </span>
              </div>

              <div class="flex justify-between border-b pb-2">
                <span class="font-medium text-gray-600">
                  Phone
                </span>

                <span class="text-gray-800">
                  ${guest?.phone || "-"}
                </span>
              </div>

              <div class="flex justify-between border-b pb-2">
                <span class="font-medium text-gray-600">
                  Room
                </span>

                <span class="text-gray-800">
                  ${room?.roomNumber || "-"}
                </span>
              </div>

              <div class="flex justify-between border-b pb-2">
                <span class="font-medium text-gray-600">
                  Room Type
                </span>

                <span class="text-gray-800">
                  ${room?.roomType || "-"}
                </span>
              </div>

              <div class="flex justify-between border-b pb-2">
                <span class="font-medium text-gray-600">
                  Check-In
                </span>

                <span class="text-gray-800">
                  ${new Date(bill.checkInDate).toLocaleDateString()}
                </span>
              </div>

              <div class="flex justify-between border-b pb-2">
                <span class="font-medium text-gray-600">
                  Check-Out
                </span>

                <span class="text-gray-800">
                  ${new Date(bill.checkOutDate).toLocaleDateString()}
                </span>
              </div>

              <div class="flex justify-between border-b pb-2">
                <span class="font-medium text-gray-600">
                  Nights
                </span>

                <span class="text-gray-800">
                  ${bill.numberOfNights}
                </span>
              </div>

            </div>
          </div>

          <!-- Billing Information -->
          <div class="mb-6">

            <h2 class="text-lg font-semibold text-gray-800 mb-3">
              Billing Details
            </h2>

            <div class="space-y-2">

              <div class="flex justify-between border-b pb-2">
                <span class="text-gray-600">
                  Room Charge
                </span>

                <span>
                  ₹${Number(bill.roomCharge || 0).toFixed(2)}
                </span>
              </div>

              <div class="flex justify-between border-b pb-2">
                <span class="text-gray-600">
                  Extra Charges
                </span>

                <span>
                  ₹${Number(bill.extraCharges || 0).toFixed(2)}
                </span>
              </div>

              <div class="flex justify-between border-b pb-2">
                <span class="text-gray-600">
                  Tax
                </span>

                <span>
                  ₹${Number(bill.tax || 0).toFixed(2)}
                </span>
              </div>

              <div class="flex justify-between border-b pb-2">
                <span class="text-gray-600">
                  Discount
                </span>

                <span>
                  - ₹${Number(bill.discount || 0).toFixed(2)}
                </span>
              </div>

              <!-- Total -->
              <div class="flex justify-between pt-4 text-lg font-bold">

                <span>
                  Total Amount
                </span>

                <span>
                  ₹${Number(bill.totalAmount || 0).toFixed(2)}
                </span>

              </div>

              <div class="flex justify-between pt-2">
                <span class="text-gray-600">
                  Payment Method
                </span>

                <span>
                  ${bill.paymentMethod || "-"}
                </span>
              </div>

              <div class="flex justify-between pt-2 font-semibold text-green-600">
                <span>
                  Paid Amount
                </span>

                <span>
                  ₹${Number(bill.paidAmount || 0).toFixed(2)}
                </span>
              </div>

            </div>
          </div>

          <!-- Payment Status -->
          <div class="text-center border-t pt-6">

            <p class="font-bold text-green-600">
              PAYMENT STATUS: PAID
            </p>

            <p class="text-gray-500 mt-2">
              Thank you for choosing our hotel.
            </p>

          </div>

        </div>

        <script>
          window.onload = function () {
            window.print();
          };
        </script>

      </body>
    </html>
  `);

    receiptWindow.document.close();
  };

  return (
    <div className="p-4 md:p-6 space-y-5">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Hotel Billing
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Manage guest bills and payments
          </p>
        </div>

        <button
          onClick={handleAddBill}
          className="flex items-center justify-center gap-2 bg-[#FF6B00] hover:bg-[#e85f00] text-white px-5 py-2.5 rounded-lg font-medium transition"
        >
          <Plus size={19} />
          Create Bill
        </button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Total Bills</p>

          <h2 className="text-2xl font-semibold mt-1">{bills.length}</h2>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Paid</p>

          <h2 className="text-2xl font-semibold text-green-600 mt-1">
            {bills.filter((bill) => bill.paymentStatus === "Paid").length}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Pending</p>

          <h2 className="text-2xl font-semibold text-orange-600 mt-1">
            {bills.filter((bill) => bill.paymentStatus === "Pending").length}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Revenue</p>

          <h2 className="text-2xl font-semibold text-blue-600 mt-1">
            ₹
            {bills
              .reduce((sum, bill) => sum + Number(bill.paidAmount || 0), 0)
              .toLocaleString()}
          </h2>
        </div>
      </div>

      {/* SEARCH */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="relative max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search guest, phone or room..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-orange-200"
          />
        </div>
      </div>

      {/* BILL TABLE */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b">
          <h2 className="font-semibold text-gray-800">Billing History</h2>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading bills...</div>
        ) : filteredBills.length === 0 ? (
          <div className="p-10 text-center">
            <Receipt size={40} className="mx-auto text-gray-300 mb-3" />

            <p className="text-gray-500">No billing records found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-262.5">
              <thead className="bg-gray-50">
                <tr className="text-left text-sm text-gray-600">
                  <th className="p-4">Guest</th>

                  <th className="p-4">Room</th>

                  <th className="p-4">Nights</th>

                  <th className="p-4">Room Charge</th>

                  <th className="p-4">Total</th>
                  <th className="p-4">Paid</th>
                  <th className="p-4">Balance</th>

                  {/* <th className="p-4">Payment</th> */}

                  <th className="p-4">Status</th>

                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredBills.map((bill) => (
                  <tr key={bill._id} className="border-t hover:bg-gray-50">
                    <td className="p-4">
                      <p className="font-medium">
                        {bill.guestId?.guestName || "N/A"}
                      </p>

                      <p className="text-xs text-gray-500">
                        {bill.guestId?.phone}
                      </p>
                    </td>

                    <td className="p-4">
                      Room {bill.roomId?.roomNumber || "N/A"}
                    </td>

                    <td className="p-4">{bill.numberOfNights}</td>

                    <td className="p-4">
                      ₹{Number(bill.roomCharge || 0).toLocaleString()}
                    </td>

                    <td className="p-4 font-semibold">
                      ₹{Number(bill.totalAmount || 0).toFixed(2)}
                    </td>
                    <td className="p-4">
                      ₹{Number(bill.paidAmount || 0).toFixed(2)}
                    </td>
                    <td className="p-3">
                      ₹
                      {(
                        Number(bill.totalAmount || 0) -
                        Number(bill.paidAmount || 0)
                      ).toFixed(2)}
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          bill.paymentStatus === "Paid"
                            ? "bg-green-100 text-green-700"
                            : bill.paymentStatus === "Partial"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-red-100 text-red-700"
                        }`}
                      >
                        {bill.paymentStatus}
                      </span>
                    </td>

                    <td className="p-4">
                      <p className="text-sm">{bill.paymentMethod}</p>

                      <p className="text-xs text-gray-500">
                        ₹{Number(bill.paidAmount || 0).toFixed(2)}
                      </p>
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-lg text-xs font-medium ${
                          bill.paymentStatus === "Paid"
                            ? "bg-green-100 text-green-700"
                            : bill.paymentStatus === "Partial"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {bill.paymentStatus}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(bill)}
                          className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(bill._id)}
                          className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                        >
                          <Trash2 size={17} />
                        </button>
                        {bill.paymentStatus === "Paid" && (
                          <button
                            onClick={() => handleReceipt(bill)}
                            className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                          >
                            🧾 Receipt
                          </button>
                        )}

                        {bill.paymentStatus !== "Paid" && (
                          <button
                            onClick={() => handlePayment(bill)}
                            className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                          >
                            💰 Payment
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT BILL MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b">
              <div>
                <h2 className="text-xl font-semibold text-gray-800">
                  {editingBillId ? "Edit Bill" : "Create Hotel Bill"}
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Calculate room charges and record payment
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-5">
              {/* GUEST */}
              <div>
                <p className="text-xs text-gray-500 mt-1">
                  Only checked-out guests without an existing bill are shown.
                </p>

                <select
                  value={formData.guestId}
                  onChange={handleGuestChange}
                  disabled={Boolean(editingBillId)}
                  className="w-full border rounded-lg px-3 py-2"
                >
                  <option value="">Select Guest</option>

                  {availableGuests.map((guest) => (
                    <option key={guest._id} value={guest._id}>
                      {guest.guestName} - Room {guest.roomId?.roomNumber}
                    </option>
                  ))}
                </select>
              </div>

              {/* STAY DETAILS */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Check-In
                  </label>

                  <input
                    type="date"
                    value={formData.checkInDate}
                    readOnly
                    className="w-full border rounded-lg px-3 py-2.5 bg-gray-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Check-Out
                  </label>

                  <input
                    type="date"
                    value={formData.checkOutDate}
                    readOnly
                    className="w-full border rounded-lg px-3 py-2.5 bg-gray-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nights
                  </label>

                  <input
                    type="number"
                    value={formData.numberOfNights}
                    readOnly
                    className="w-full border rounded-lg px-3 py-2.5 bg-gray-50"
                  />
                </div>
              </div>

              {/* CHARGES */}
              <div className="border rounded-xl p-4">
                <h3 className="font-semibold text-gray-800 mb-4">Charges</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Room Charge
                    </label>

                    <input
                      type="number"
                      name="roomCharge"
                      value={formData.roomCharge}
                      readOnly
                      className="w-full border rounded-lg px-3 py-2.5 bg-gray-50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Extra Charges
                    </label>

                    <input
                      type="number"
                      name="extraCharges"
                      value={formData.extraCharges}
                      onChange={handleAmountChange}
                      min="0"
                      className="w-full border rounded-lg px-3 py-2.5 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Discount
                    </label>

                    <input
                      type="number"
                      name="discount"
                      value={formData.discount}
                      onChange={handleAmountChange}
                      min="0"
                      className="w-full border rounded-lg px-3 py-2.5 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tax
                    </label>

                    <input
                      type="number"
                      name="tax"
                      value={formData.tax}
                      onChange={handleAmountChange}
                      min="0"
                      className="w-full border rounded-lg px-3 py-2.5 outline-none"
                    />
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t flex justify-between items-center">
                  <span className="font-semibold text-gray-700">
                    Total Amount
                  </span>

                  <span className="text-2xl font-bold text-[#FF6B00]">
                    ₹{Number(formData.totalAmount || 0).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* PAYMENT */}
              <div className="border rounded-xl p-4">
                <h3 className="font-semibold text-gray-800 mb-4">Payment</h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Payment Method
                    </label>

                    <select
                      name="paymentMethod"
                      value={formData.paymentMethod}
                      onChange={handleChange}
                      className="w-full border rounded-lg px-3 py-2.5 outline-none"
                    >
                      <option value="Cash">Cash</option>

                      <option value="UPI">UPI</option>

                      <option value="Card">Card</option>

                      <option value="Bank Transfer">Bank Transfer</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Payment Status
                    </label>

                    <select
                      name="paymentStatus"
                      value={formData.paymentStatus}
                      onChange={handleChange}
                      className="w-full border rounded-lg px-3 py-2.5 outline-none"
                    >
                      <option value="Pending">Pending</option>

                      <option value="Partial">Partial</option>

                      <option value="Paid">Paid</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Paid Amount
                    </label>

                    <input
                      type="number"
                      name="paidAmount"
                      value={formData.paidAmount}
                      onChange={handleChange}
                      min="0"
                      className="w-full border rounded-lg px-3 py-2.5 outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* NOTES */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>

                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows="2"
                  className="w-full border rounded-lg px-3 py-2.5 outline-none resize-none"
                  placeholder="Additional billing notes"
                />
              </div>

              {/* BUTTONS */}
              <div className="flex justify-end gap-3 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#FF6B00] hover:bg-[#e85f00] text-white font-medium"
                >
                  {editingBillId ? "Update Bill" : "Save Bill"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Billing;
