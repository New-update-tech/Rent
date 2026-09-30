import { useNavigate } from "react-router-dom";

const MaintenanceTable = ({ maintenance, onDelete }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-xl shadow overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-3">Property</th>
            <th className="p-3">Expense</th>
            <th className="p-3">Category</th>
            <th className="p-3">Amount</th>
            <th className="p-3">Date</th>
            <th className="p-3">Action</th>
          </tr>
        </thead>

        <tbody>
          {maintenance.map((item) => (
            <tr key={item._id} className="border-t hover:bg-gray-50">
              <td className="p-3">{item.propertyId?.propertyName}</td>

              <td className="p-3">{item.expenseTitle}</td>

              <td className="p-3">{item.category}</td>

              <td className="p-3">₹ {item.amount}</td>

              <td className="p-3">
                {new Date(item.expenseDate).toLocaleDateString()}
              </td>

              <td className="p-3">
                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      navigate(`/commercial/maintenance/view/${item._id}`)
                    }
                    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg"
                  >
                    👁 View
                  </button>

                  <button
                    onClick={() =>
                      navigate(`/commercial/maintenance/edit/${item._id}`)
                    }
                    className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-lg"
                  >
                    ✏️ Edit
                  </button>

                  <button
                    onClick={() => onDelete(item._id)}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-lg"
                  >
                    🗑 Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}

          {maintenance.length === 0 && (
            <tr>
              <td colSpan={6} className="text-center p-6 text-gray-500">
                No maintenance expenses found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default MaintenanceTable;
