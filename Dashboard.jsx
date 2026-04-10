import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import {
  FaShoppingBag,
  FaBox,
  FaUsers,
  FaEnvelope,
  FaFileInvoice,
  FaFileAlt,
  FaEye,
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext.jsx";
import AdminSidebar from "../../components/Admin/Sidebar.jsx";
import API from "../../services/api.js";
import Loader from "../../components/Common/Loader.jsx";

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, ordersRes] = await Promise.all([
        API.get("/admin/stats"),
        API.get("/orders?limit=5"),
      ]);
      if (statsRes.data.success) setStats(statsRes.data.stats);
      if (ordersRes.data.success) setRecentOrders(ordersRes.data.orders);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      Pending: "bg-yellow-100 text-yellow-800",
      Processing: "bg-blue-100 text-blue-800",
      Shipped: "bg-purple-100 text-purple-800",
      Delivered: "bg-green-100 text-green-800",
      Cancelled: "bg-red-100 text-red-800",
    };
    return badges[status] || "bg-gray-100 text-gray-800";
  };

  if (loading) return <Loader />;

  const statCards = [
    {
      title: "Total Orders",
      value: stats?.totalOrders || 0,
      icon: FaShoppingBag,
      color: "blue",
      bgColor: "bg-blue-50",
      textColor: "text-primary",
    },
    {
      title: "Total Products",
      value: stats?.totalProducts || 0,
      icon: FaBox,
      color: "pink",
      bgColor: "bg-pink-50",
      textColor: "text-secondary",
    },
    {
      title: "Total Customers",
      value: stats?.totalUsers || 0,
      icon: FaUsers,
      color: "green",
      bgColor: "bg-green-50",
      textColor: "text-green-600",
    },
    {
      title: "New Messages",
      value: stats?.unreadMessages || 0,
      icon: FaEnvelope,
      color: "amber",
      bgColor: "bg-amber-50",
      textColor: "text-amber-600",
    },
  ];

  return (
    <>
      <Helmet>
        <title>Dashboard - Admin | Radhana Art</title>
      </Helmet>
      <div className="flex min-h-screen bg-gray-100">
        <AdminSidebar />

        <div className="flex-1 lg:ml-64">
          <header className="bg-white shadow-sm px-6 py-4 sticky top-0 z-40">
            <div>
              <h1 className="font-main text-xl text-gray-800">Dashboard</h1>
              <p className="font-sub text-xs text-gray-400 mt-0.5">
                Welcome back, {user?.firstName}
              </p>
            </div>
          </header>

          <main className="p-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
              {statCards.map((card, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div
                      className={`w-12 h-12 ${card.bgColor} rounded-2xl flex items-center justify-center`}
                    >
                      <card.icon className={`${card.textColor} text-xl`} />
                    </div>
                  </div>
                  <p className="font-sub text-gray-400 text-xs mb-1">
                    {card.title}
                  </p>
                  <p className="font-main text-3xl font-bold text-gray-800">
                    {card.value.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="flex justify-between items-center px-6 py-4 border-b border-gray-50">
                <h2 className="font-main text-lg text-gray-800">
                  Recent Orders
                </h2>
                <Link
                  to="/admin/orders"
                  className="font-sub text-xs text-primary hover:text-secondary transition font-medium"
                >
                  View All <i className="fas fa-arrow-right ml-1"></i>
                </Link>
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
                        Amount
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500">
                        Status
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => (
                      <tr
                        key={order._id}
                        className="border-b border-gray-50 hover:bg-gray-50"
                      >
                        <td className="py-3 px-4 font-semibold text-primary text-sm">
                          {order.orderNumber}
                        </td>
                        <td className="py-3 px-4 text-gray-600 text-sm">
                          {order.user?.firstName || order.guestInfo?.firstName}{" "}
                          {order.user?.lastName || order.guestInfo?.lastName}
                        </td>
                        <td className="py-3 px-4 font-semibold text-gray-800 text-sm">
                          Rs. {order.total?.toLocaleString()}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusBadge(order.orderStatus)}`}
                          >
                            {order.orderStatus}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <Link
                            to={`/admin/orders/${order._id}`}
                            className="text-primary hover:text-secondary"
                          >
                            <FaEye />
                          </Link>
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
    </>
  );
};

export default Dashboard;
