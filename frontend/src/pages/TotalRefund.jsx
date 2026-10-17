import React, { useState } from "react";
import axios from "axios";
import useApi from "../../hook/useApi";

const TotalRefund = () => {
  const api = useApi();
  const [sendoffId, setSendoffId] = useState("");
  const [data, setData] = useState(null);

  const handleCalculate = async () => {
    const res = await api.post("/api/refund/create", {
      sendoffId,
    });
    setData(res.data.data);
  };

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4">Total Refund</h1>

      <input
        placeholder="Enter Sendoff ID"
        value={sendoffId}
        onChange={(e) => setSendoffId(e.target.value)}
        className="border p-2"
      />

      <button
        onClick={handleCalculate}
        className="bg-blue-500 text-white px-4 py-2 ml-2"
      >
        Calculate
      </button>

      {data && (
        <div className="mt-4 bg-white p-4 shadow rounded">
          <p>Advance: ₹{data.advanceAmount}</p>
          <p>Pending Rent: ₹{data.pendingRent}</p>
          <p>Maintenance: ₹{data.maintenanceCost}</p>
          <p>Damage: ₹{data.damageCost}</p>
          <p className="font-bold text-green-600">
            Refund: ₹{data.refundAmount}
          </p>
        </div>
      )}
    </div>
  );
};

export default TotalRefund;
