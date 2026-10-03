import React from "react";
import { useState, useEffect } from "react";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import DropDown from "../common/DropDown";
import axios from "axios";

const headers = [
  "House No",
  "Date",
  "Expense",
  "Amount",
  "Tenant name",
  "Paid by",
  "Status",
  "Edit",
  "Delete",
];

const ExpenseList = () => {
  const [expenseData, setExpenseData] = useState([]);
  const [houses, setHouses] = useState([]);
  const [form, setForm] = useState({
    houseLocation: "",
  });
  useEffect(() => {
    fetchHouses();
    fetchExpenseData();
  }, []);

  const handleEdit = (index) => {
    console.log("Edit:", index);
  };

  const handleDelete = (index) => {
    console.log("Delete:", index);
  };

  const fetchHouses = async () => {
    try {
      const response = await axios.get(
        "https://rentapp-api-vxdq.onrender.com/api/allocation/houses-status",
      );

      setHouses(response.data.data);
    } catch (error) {
      console.log("Fetch Error:", error.response?.data || error.message);
    }
  };

  const fetchExpenseData = async () => {
    try {
      const response = await axios.get(
        "https://rentapp-api-vxdq.onrender.com/api/sendoff/all",
      );

      setExpenseData(response.data.data);
      console.log(response.data.data);
    } catch (error) {
      console.log("Expense Fetch Error:", error);
    }
  };

  const locationOptions = [
    ...new Set(expenseData.map((item) => item.houseLocation).filter(Boolean)),
  ];

  const filteredExpenses = form.houseLocation
    ? expenseData.filter((item) => item.houseLocation === form.houseLocation)
    : [];

  return (
    <>
      <div className="grid grid-cols-1 mb-6 bg-white p-5 rounded-2xl shadow-lg my-4">
        <DropDown
          label="House Location"
          options={locationOptions}
          value={form.houseLocation}
          onChange={(val) =>
            setForm({
              houseLocation: val,
            })
          }
        />
      </div>
      <div className="h-[65vh] overflow-y-auto rounded-2xl shadow-lg bg-white py-4 px-6">
        <table className="w-full text-sm text-center border-collapse">
          {/* Header */}
          <thead className="sticky top-0 z-20 bg-linear-to-r from-blue-500 to-indigo-500 text-white">
            <tr>
              {headers.map((head, i) => (
                <th
                  key={i}
                  className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap"
                >
                  {head}
                </th>
              ))}
            </tr>
          </thead>

          {/* Body */}
          <tbody>
            {filteredExpenses.map((item, i) => (
              <tr key={i} className="bg-white hover:bg-blue-50">
                <td className="border px-4 py-2">{item.houseNumber}</td>

                <td className="border px-4 py-2">
                  {new Date(item.handoverDate).toLocaleDateString("en-GB")}
                </td>

                <td className="border px-4 py-2">{item.expenseNote}</td>

                <td className="border px-4 py-2">₹{item.drainage}</td>

                <td className="border px-4 py-2">{item.tenantName}</td>

                <td className="border px-4 py-2">{item.expensePaidBy}</td>
                <td className="border px-4 py-2">
                  <span
                    className={`px-2 py-1 rounded text-sm ${
                      item.tenantCollectible > 0
                        ? "bg-green-100 text-green-700"
                        : item.tenantCollectible < 0
                          ? "bg-red-100 text-red-700"
                          : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {item.tenantCollectible > 0
                      ? "Refund Pending"
                      : item.tenantCollectible < 0
                        ? "Tenant Due"
                        : "Settled"}
                  </span>
                </td>

                {/* Edit */}
                <td className="border text-center">
                  <FiEdit
                    className="text-blue-500 cursor-pointer mx-auto"
                    onClick={() => handleEdit(item)}
                  />
                </td>

                {/* Delete */}
                <td className="border text-center">
                  <FiTrash2
                    className="text-red-500 cursor-pointer mx-auto"
                    onClick={() => handleDelete(item._id)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default ExpenseList;
