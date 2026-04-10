import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import {
  FaSearch,
  FaEye,
  FaEdit,
  FaTrashAlt,
  FaUserCheck,
  FaUserTimes,
} from "react-icons/fa";
import AdminSidebar from "../../components/Admin/Sidebar.jsx";
import API from "../../services/api.js";
import Loader from "../../components/Common/Loader.jsx";
import toast from "react-hot-toast";

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const { data } = await API.get("/admin/users");
      if (data.success) setCustomers(data.users);
    } catch (error) {
      console.error("Error fetching customers:", error);
      toast.error("Failed to fetch customers");
    } finally {
      setLoading(false);
    }
  };

  const updateUserRole = async (userId, role) => {
    try {
      const { data } = await API.put(`/admin/users/${userId}/role`, { role });
      if (data.success) {
        toast.success(`User role updated to ${role}`);
        fetchCustomers();
      }
    } catch (error) {
      toast.error("Failed to update user role");
    }
  };

  const updateUserStatus = async (userId, isActive) => {
    try {
      const { data } = await API.put(`/admin/users/${userId}/status`, {
        isActive,
      });
      if (data.success) {
        toast.success(`User ${isActive ? "activated" : "deactivated"}`);
        fetchCustomers();
      }
    } catch (error) {
      toast.error("Failed to update user status");
    }
  };

  const deleteUser = async (userId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this user? This action cannot be undone.",
      )
    )
      return;
    try {
      const { data } = await API.delete(`/admin/users/${userId}`);
      if (data.success) {
        toast.success("User deleted successfully");
        fetchCustomers();
      }
    } catch (error) {
      toast.error("Failed to delete user");
    }
  };

  const filteredCustomers = customers.filter(
    (customer) =>
      customer.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone?.includes(searchTerm),
  );

  if (loading) return <Loader />;

  return (
    <>
      <Helmet>
        <title>Customers - Admin | Radhana Art</title>
      </Helmet>
      <div className="flex min-h-screen bg-gray-100">
        <AdminSidebar />
        <div className="flex-1 lg:ml-64">
          <header className="bg-white shadow-sm px-6 py-4 sticky top-0 z-40">
            <div>
              <h1 className="font-main text-xl text-gray-800">
                Customer Management
              </h1>
              <p className="font-sub text-xs text-gray-400 mt-0.5">
                Manage customer accounts
              </p>
            </div>
          </header>
          <main className="p-6">
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="flex justify-between items-center px-6 py-4 border-b border-gray-50">
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
                  <input
                    type="text"
                    placeholder="Search customers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary w-64"
                  />
                </div>
                <div className="text-sm text-gray-500">
                  Total: {customers.length} customers
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500">
                        Customer
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500">
                        Email
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500">
                        Phone
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500">
                        Role
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500">
                        Status
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500">
                        Joined
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCustomers.map((customer) => (
                      <tr
                        key={customer._id}
                        className="border-b border-gray-50 hover:bg-gray-50"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-primary/10 rounded-full flex items-center justify-center font-sub font-bold text-primary text-sm">
                              {customer.firstName?.charAt(0)}
                              {customer.lastName?.charAt(0)}
                            </div>
                            <div>
                              <p className="font-medium text-gray-800 text-sm">
                                {customer.firstName} {customer.lastName}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-gray-600 text-sm">
                          {customer.email}
                        </td>
                        <td className="py-3 px-4 text-gray-600 text-sm">
                          {customer.phone}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={customer.role}
                            onChange={(e) =>
                              updateUserRole(customer._id, e.target.value)
                            }
                            className="px-2 py-1 rounded-lg text-xs font-semibold border bg-white"
                          >
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                        <td className="py-3 px-4">
                          <button
                            onClick={() =>
                              updateUserStatus(customer._id, !customer.isActive)
                            }
                            className={`px-2 py-1 rounded-full text-xs font-semibold ${customer.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
                          >
                            {customer.isActive ? "Active" : "Inactive"}
                          </button>
                        </td>
                        <td className="py-3 px-4 text-gray-500 text-xs">
                          {new Date(customer.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setSelectedCustomer(customer);
                                setShowModal(true);
                              }}
                              className="p-1.5 text-primary hover:bg-blue-50 rounded-lg transition"
                            >
                              <FaEye />
                            </button>
                            <button
                              onClick={() => deleteUser(customer._id)}
                              className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition"
                            >
                              <FaTrashAlt />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </main>
        </div>
      </div>
      {showModal && selectedCustomer && (
        <div
          className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center p-5 border-b">
              <h3 className="font-main text-lg text-primary">
                Customer Details
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center gap-4 pb-4 border-b">
                <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center">
                  <span className="text-2xl font-bold text-primary">
                    {selectedCustomer.firstName?.charAt(0)}
                    {selectedCustomer.lastName?.charAt(0)}
                  </span>
                </div>
                <div>
                  <h4 className="font-main text-lg">
                    {selectedCustomer.firstName} {selectedCustomer.lastName}
                  </h4>
                  <p className="text-sm text-gray-500">
                    {selectedCustomer.role}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-400">Email</p>
                <p className="text-sm">{selectedCustomer.email}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Phone</p>
                <p className="text-sm">{selectedCustomer.phone}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Member Since</p>
                <p className="text-sm">
                  {new Date(selectedCustomer.createdAt).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Last Login</p>
                <p className="text-sm">
                  {selectedCustomer.lastLogin
                    ? new Date(selectedCustomer.lastLogin).toLocaleString()
                    : "Never"}
                </p>
              </div>
              <div className="pt-4 border-t flex gap-3">
                <button
                  onClick={() =>
                    updateUserRole(
                      selectedCustomer._id,
                      selectedCustomer.role === "admin" ? "user" : "admin",
                    )
                  }
                  className="flex-1 bg-primary text-white py-2 rounded-lg text-sm hover:bg-secondary transition flex items-center justify-center gap-2"
                >
                  <FaUserCheck /> Make{" "}
                  {selectedCustomer.role === "admin" ? "User" : "Admin"}
                </button>
                <button
                  onClick={() => deleteUser(selectedCustomer._id)}
                  className="flex-1 bg-red-500 text-white py-2 rounded-lg text-sm hover:bg-red-600 transition flex items-center justify-center gap-2"
                >
                  <FaTrashAlt /> Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminCustomers;
