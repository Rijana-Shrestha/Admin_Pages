import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import {
  FaSearch,
  FaEye,
  FaEdit,
  FaTrashAlt,
  FaFileInvoice,
  FaTruck,
  FaCheckCircle,
  FaTimesCircle,
} from "react-icons/fa";
import AdminSidebar from "../../components/Admin/Sidebar.jsx";
import API from "../../services/api.js";
import Loader from "../../components/Common/Loader.jsx";
import toast from "react-hot-toast";

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const { data } = await API.get("/orders", { params });
      if (data.success) setOrders(data.orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast.error("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    setUpdatingStatus(true);
    try {
      const { data } = await API.put(`/orders/${orderId}/status`, {
        status: newStatus,
      });
      if (data.success) {
        toast.success(`Order status updated to ${newStatus}`);
        fetchOrders();
        if (selectedOrder && selectedOrder._id === orderId) {
          setSelectedOrder({ ...selectedOrder, orderStatus: newStatus });
        }
      }
    } catch (error) {
      toast.error("Failed to update order status");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const deleteOrder = async (orderId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this order? This action cannot be undone.",
      )
    )
      return;

    try {
      const { data } = await API.delete(`/orders/${orderId}`);
      if (data.success) {
        toast.success("Order deleted successfully");
        fetchOrders();
        if (selectedOrder && selectedOrder._id === orderId) {
          setShowModal(false);
          setSelectedOrder(null);
        }
      }
    } catch (error) {
      toast.error("Failed to delete order");
    }
  };

  const viewOrderDetails = (order) => {
    setSelectedOrder(order);
    setShowModal(true);
  };

  const filteredOrders = orders.filter(
    (order) =>
      order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.user?.firstName || order.guestInfo?.firstName || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      (order.user?.lastName || order.guestInfo?.lastName || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()),
  );

  const getStatusBadge = (status) => {
    const badges = {
      Pending: "bg-yellow-100 text-yellow-800",
      Processing: "bg-blue-100 text-blue-800",
      Confirmed: "bg-indigo-100 text-indigo-800",
      Shipped: "bg-purple-100 text-purple-800",
      Delivered: "bg-green-100 text-green-800",
      Cancelled: "bg-red-100 text-red-800",
    };
    return badges[status] || "bg-gray-100 text-gray-800";
  };

  const statusOptions = [
    "Pending",
    "Processing",
    "Confirmed",
    "Shipped",
    "Delivered",
    "Cancelled",
  ];

  if (loading) return <Loader />;

  return (
    <>
      <Helmet>
        <title>Orders - Admin | Radhana Art</title>
      </Helmet>
      <div className="flex min-h-screen bg-gray-100">
        <AdminSidebar />

        <div className="flex-1 lg:ml-64">
          <header className="bg-white shadow-sm px-6 py-4 sticky top-0 z-40">
            <div>
              <h1 className="font-main text-xl text-gray-800">
                Order Management
              </h1>
              <p className="font-sub text-xs text-gray-400 mt-0.5">
                Manage customer orders
              </p>
            </div>
          </header>

          <main className="p-6">
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 px-6 py-4 border-b border-gray-50">
                <div className="flex flex-wrap gap-2">
                  <div className="relative">
                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
                    <input
                      type="text"
                      placeholder="Search orders..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-8 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary w-64"
                    />
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary"
                  >
                    <option value="">All Status</option>
                    {statusOptions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <button className="bg-primary text-white font-sub text-xs font-medium px-4 py-2 rounded-xl hover:bg-secondary transition flex items-center gap-1.5">
                  <FaFileInvoice /> Export Report
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500">
                        Order ID
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500">
                        Customer
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500">
                        Date
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500">
                        Amount
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500">
                        Status
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500">
                        Payment
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((order) => (
                      <tr
                        key={order._id}
                        className="border-b border-gray-50 hover:bg-gray-50"
                      >
                        <td className="py-3 px-4 font-semibold text-primary text-sm">
                          {order.orderNumber}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-gray-800 text-sm">
                            {order.user?.firstName ||
                              order.guestInfo?.firstName}{" "}
                            {order.user?.lastName || order.guestInfo?.lastName}
                          </div>
                          <div className="text-xs text-gray-400">
                            {order.user?.email || order.guestInfo?.email}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-gray-500 text-xs">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 font-semibold text-gray-800 text-sm">
                          Rs. {order.total?.toLocaleString()}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={order.orderStatus}
                            onChange={(e) =>
                              updateOrderStatus(order._id, e.target.value)
                            }
                            disabled={updatingStatus}
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusBadge(order.orderStatus)} border-none cursor-pointer focus:outline-none`}
                          >
                            {statusOptions.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-semibold ${order.paymentStatus === "Paid" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}
                          >
                            {order.paymentStatus || "Pending"}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => viewOrderDetails(order)}
                              className="p-1.5 text-primary hover:bg-blue-50 rounded-lg transition"
                              title="View Details"
                            >
                              <FaEye />
                            </button>
                            <button
                              onClick={() => deleteOrder(order._id)}
                              className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition"
                              title="Delete"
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

      {/* Order Details Modal */}
      {showModal && selectedOrder && (
        <div
          className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center p-5 border-b sticky top-0 bg-white">
              <h3 className="font-main text-lg text-primary">
                Order Details - {selectedOrder.orderNumber}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Customer Info */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="font-sub font-semibold text-gray-700 mb-2">
                  Customer Information
                </h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <p>
                    <span className="text-gray-500">Name:</span>{" "}
                    {selectedOrder.user?.firstName ||
                      selectedOrder.guestInfo?.firstName}{" "}
                    {selectedOrder.user?.lastName ||
                      selectedOrder.guestInfo?.lastName}
                  </p>
                  <p>
                    <span className="text-gray-500">Email:</span>{" "}
                    {selectedOrder.user?.email ||
                      selectedOrder.guestInfo?.email}
                  </p>
                  <p>
                    <span className="text-gray-500">Phone:</span>{" "}
                    {selectedOrder.user?.phone ||
                      selectedOrder.guestInfo?.phone}
                  </p>
                  <p>
                    <span className="text-gray-500">Order Date:</span>{" "}
                    {new Date(selectedOrder.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Shipping Address */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="font-sub font-semibold text-gray-700 mb-2">
                  Shipping Address
                </h4>
                <p className="text-sm">
                  {selectedOrder.shippingAddress?.street},{" "}
                  {selectedOrder.shippingAddress?.city}
                </p>
                {selectedOrder.shippingAddress?.landmark && (
                  <p className="text-sm text-gray-500">
                    Landmark: {selectedOrder.shippingAddress.landmark}
                  </p>
                )}
              </div>

              {/* Order Items */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="font-sub font-semibold text-gray-700 mb-2">
                  Order Items
                </h4>
                <div className="space-y-2">
                  {selectedOrder.orderItems?.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center border-b border-gray-200 pb-2"
                    >
                      <div>
                        <p className="font-medium text-sm">{item.name}</p>
                        <p className="text-xs text-gray-500">
                          Qty: {item.quantity} × Rs.{" "}
                          {item.price.toLocaleString()}
                        </p>
                      </div>
                      <p className="font-semibold text-sm">
                        Rs. {(item.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="mt-3 pt-2 border-t border-gray-200">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal:</span>
                    <span>Rs. {selectedOrder.subtotal?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>VAT (13%):</span>
                    <span>Rs. {selectedOrder.vat?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between font-bold text-base mt-1 pt-1 border-t border-gray-200">
                    <span>Total:</span>
                    <span>Rs. {selectedOrder.total?.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Design Files */}
              {selectedOrder.designFiles?.length > 0 && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <h4 className="font-sub font-semibold text-gray-700 mb-2">
                    Design Files
                  </h4>
                  <div className="space-y-1">
                    {selectedOrder.designFiles.map((file, idx) => (
                      <a
                        key={idx}
                        href={file.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline text-sm flex items-center gap-2"
                      >
                        <i className="fas fa-file"></i> {file.fileName}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes */}
              {selectedOrder.notes && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <h4 className="font-sub font-semibold text-gray-700 mb-2">
                    Customer Notes
                  </h4>
                  <p className="text-sm">{selectedOrder.notes}</p>
                </div>
              )}

              {/* Status Update */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="font-sub font-semibold text-gray-700 mb-2">
                  Update Status
                </h4>
                <div className="flex gap-2">
                  {statusOptions.map((status) => (
                    <button
                      key={status}
                      onClick={() =>
                        updateOrderStatus(selectedOrder._id, status)
                      }
                      disabled={
                        updatingStatus || selectedOrder.orderStatus === status
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                        selectedOrder.orderStatus === status
                          ? "bg-primary text-white"
                          : "bg-gray-200 text-gray-600 hover:bg-gray-300"
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => window.print()}
                  className="flex-1 bg-primary text-white font-sub font-semibold py-2.5 rounded-xl hover:bg-secondary transition"
                >
                  <FaFileInvoice className="inline mr-2" /> Print Invoice
                </button>
                <button
                  onClick={() => deleteOrder(selectedOrder._id)}
                  className="flex-1 bg-red-500 text-white font-sub font-semibold py-2.5 rounded-xl hover:bg-red-600 transition"
                >
                  <FaTrashAlt className="inline mr-2" /> Delete Order
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminOrders;
