import React, { useEffect, useState } from "react";
import axios from "axios";
import { Plus, Pencil, Trash2, Search, Sparkles } from "lucide-react";

const Housekeeping = () => {
  const [tasks, setTasks] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);

  const [formData, setFormData] = useState({
    roomId: "",
    assignedTo: "",
    cleaningDate: "",
    startTime: "",
    completedTime: "",
    status: "Pending",
    cleaningType: "Regular",
    notes: "",
  });

  const fetchTasks = async () => {
    try {
      const response = await axios.get(
        "https://rentapp-api-vxdq.onrender.com/api/hotel/housekeeping",
      );

      setTasks(response.data.data || []);
    } catch (error) {
      console.error("Error fetching housekeeping tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRooms = async () => {
    try {
      const response = await axios.get(
        "https://rentapp-api-vxdq.onrender.com/api/hotel/rooms",
      );

      setRooms(response.data.data || []);
    } catch (error) {
      console.error("Error fetching rooms:", error);
    }
  };

  useEffect(() => {
    fetchTasks();
    fetchRooms();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddTask = () => {
    setEditingTaskId(null);

    setFormData({
      roomId: "",
      assignedTo: "",
      cleaningDate: new Date().toISOString().substring(0, 10),
      startTime: "",
      completedTime: "",
      status: "Pending",
      cleaningType: "Regular",
      notes: "",
    });

    setShowModal(true);
  };

  const handleEdit = (task) => {
    setEditingTaskId(task._id);

    setFormData({
      roomId: task.roomId?._id || "",
      assignedTo: task.assignedTo || "",
      cleaningDate: task.cleaningDate ? task.cleaningDate.substring(0, 10) : "",
      startTime: task.startTime || "",
      completedTime: task.completedTime || "",
      status: task.status || "Pending",
      cleaningType: task.cleaningType || "Regular",
      notes: task.notes || "",
    });

    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingTaskId) {
        await axios.put(
          `https://rentapp-api-vxdq.onrender.com/api/hotel/housekeeping/${editingTaskId}`,
          formData,
        );

        alert("Housekeeping task updated successfully!");
      } else {
        await axios.post(
          "https://rentapp-api-vxdq.onrender.com/api/hotel/housekeeping",
          formData,
        );

        alert("Housekeeping task created successfully!");
      }

      setShowModal(false);
      setEditingTaskId(null);

      fetchTasks();
      fetchRooms();
    } catch (error) {
      console.error("Error saving housekeeping task:", error);

      alert(
        error.response?.data?.message || "Failed to save housekeeping task",
      );
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this housekeeping task?",
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(
        `https://rentapp-api-vxdq.onrender.com/api/hotel/housekeeping/${id}`,
      );

      alert("Task deleted successfully!");

      fetchTasks();
    } catch (error) {
      console.error("Error deleting housekeeping task:", error);

      alert(error.response?.data?.message || "Failed to delete task");
    }
  };

  const filteredTasks = tasks.filter((task) => {
    const searchText = search.toLowerCase();

    return (
      task.roomId?.roomNumber?.toLowerCase().includes(searchText) ||
      task.assignedTo?.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="p-4 md:p-6 space-y-5">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">Housekeeping</h1>

          <p className="text-sm text-gray-500 mt-1">
            Manage room cleaning and housekeeping tasks
          </p>
        </div>

        <button
          onClick={handleAddTask}
          className="flex items-center justify-center gap-2 bg-[#FF6B00] hover:bg-[#e85f00] text-white px-5 py-2.5 rounded-lg font-medium transition"
        >
          <Plus size={19} />
          Add Task
        </button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Total Tasks</p>

          <h2 className="text-2xl font-semibold mt-1">{tasks.length}</h2>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Pending</p>

          <h2 className="text-2xl font-semibold text-orange-600 mt-1">
            {tasks.filter((task) => task.status === "Pending").length}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">In Progress</p>

          <h2 className="text-2xl font-semibold text-blue-600 mt-1">
            {tasks.filter((task) => task.status === "In Progress").length}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Completed</p>

          <h2 className="text-2xl font-semibold text-green-600 mt-1">
            {tasks.filter((task) => task.status === "Completed").length}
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
            placeholder="Search room or staff..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-orange-200"
          />
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b">
          <h2 className="font-semibold text-gray-800">Housekeeping Tasks</h2>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading tasks...</div>
        ) : filteredTasks.length === 0 ? (
          <div className="p-10 text-center">
            <Sparkles size={40} className="mx-auto text-gray-300 mb-3" />

            <p className="text-gray-500">No housekeeping tasks found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px]">
              <thead className="bg-gray-50">
                <tr className="text-left text-sm text-gray-600">
                  <th className="p-4">Room</th>

                  <th className="p-4">Assigned To</th>

                  <th className="p-4">Cleaning Date</th>

                  <th className="p-4">Type</th>

                  <th className="p-4">Start Time</th>

                  <th className="p-4">Completed Time</th>

                  <th className="p-4">Status</th>

                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTasks.map((task) => (
                  <tr key={task._id} className="border-t hover:bg-gray-50">
                    <td className="p-4 font-medium">
                      Room {task.roomId?.roomNumber || "N/A"}
                    </td>

                    <td className="p-4 text-sm">{task.assignedTo || "-"}</td>

                    <td className="p-4 text-sm">
                      {task.cleaningDate
                        ? new Date(task.cleaningDate).toLocaleDateString()
                        : "-"}
                    </td>

                    <td className="p-4 text-sm">{task.cleaningType}</td>

                    <td className="p-4 text-sm">{task.startTime || "-"}</td>

                    <td className="p-4 text-sm">{task.completedTime || "-"}</td>

                    <td className="p-4">
                      <select
                        value={task.status}
                        onChange={async (e) => {
                          try {
                            await axios.put(
                              `https://rentapp-api-vxdq.onrender.com/api/hotel/housekeeping/${task._id}`,
                              {
                                status: e.target.value,
                              },
                            );

                            fetchTasks();
                            fetchRooms();
                          } catch (error) {
                            console.error("Error updating status:", error);

                            alert("Failed to update status");
                          }
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border outline-none cursor-pointer ${
                          task.status === "Pending"
                            ? "bg-orange-100 text-orange-700 border-orange-200"
                            : task.status === "In Progress"
                              ? "bg-blue-100 text-blue-700 border-blue-200"
                              : "bg-green-100 text-green-700 border-green-200"
                        }`}
                      >
                        <option value="Pending">Pending</option>

                        <option value="In Progress">In Progress</option>

                        <option value="Completed">Completed</option>
                      </select>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(task)}
                          className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(task._id)}
                          className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b">
              <div>
                <h2 className="text-xl font-semibold text-gray-800">
                  {editingTaskId
                    ? "Edit Housekeeping Task"
                    : "Add Housekeeping Task"}
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Manage room cleaning details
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* ROOM */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Room *
                  </label>

                  <select
                    name="roomId"
                    value={formData.roomId}
                    onChange={handleChange}
                    required
                    className="w-full border rounded-lg px-3 py-2.5 outline-none"
                  >
                    <option value="">Select Room</option>

                    {rooms.map((room) => (
                      <option key={room._id} value={room._id}>
                        Room {room.roomNumber} - {room.roomType}
                      </option>
                    ))}
                  </select>
                </div>

                {/* STAFF */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Assigned To
                  </label>

                  <input
                    type="text"
                    name="assignedTo"
                    value={formData.assignedTo}
                    onChange={handleChange}
                    placeholder="Staff name"
                    className="w-full border rounded-lg px-3 py-2.5 outline-none"
                  />
                </div>

                {/* DATE */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cleaning Date *
                  </label>

                  <input
                    type="date"
                    name="cleaningDate"
                    value={formData.cleaningDate}
                    onChange={handleChange}
                    required
                    className="w-full border rounded-lg px-3 py-2.5 outline-none"
                  />
                </div>

                {/* TYPE */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cleaning Type
                  </label>

                  <select
                    name="cleaningType"
                    value={formData.cleaningType}
                    onChange={handleChange}
                    className="w-full border rounded-lg px-3 py-2.5 outline-none"
                  >
                    <option value="Regular">Regular</option>

                    <option value="Deep Cleaning">Deep Cleaning</option>

                    <option value="Checkout Cleaning">Checkout Cleaning</option>
                  </select>
                </div>

                {/* START TIME */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Time
                  </label>

                  <input
                    type="time"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleChange}
                    className="w-full border rounded-lg px-3 py-2.5 outline-none"
                  />
                </div>

                {/* COMPLETED TIME */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Completed Time
                  </label>

                  <input
                    type="time"
                    name="completedTime"
                    value={formData.completedTime}
                    onChange={handleChange}
                    className="w-full border rounded-lg px-3 py-2.5 outline-none"
                  />
                </div>

                {/* STATUS */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full border rounded-lg px-3 py-2.5 outline-none"
                  >
                    <option value="Pending">Pending</option>

                    <option value="In Progress">In Progress</option>

                    <option value="Completed">Completed</option>
                  </select>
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
                  rows="3"
                  placeholder="Cleaning notes..."
                  className="w-full border rounded-lg px-3 py-2.5 outline-none resize-none"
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
                  {editingTaskId ? "Update Task" : "Save Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Housekeeping;
