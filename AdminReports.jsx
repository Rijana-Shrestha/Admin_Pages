import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import {
  FaCalendarAlt,
  FaBox,
  FaUsers,
  FaShoppingBag,
  FaDownload,
} from "react-icons/fa";
import AdminSidebar from "../../components/Admin/Sidebar.jsx";
import API from "../../services/api.js";
import Loader from "../../components/Common/Loader.jsx";
import toast from "react-hot-toast";

const AdminReports = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [salesData, setSalesData] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [period, setPeriod] = useState("month");

  useEffect(() => {
    fetchReports();
  }, [period]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const [statsRes, salesRes, productsRes] = await Promise.all([
        API.get("/admin/stats"),
        API.get(`/admin/sales-report?period=${period}`),
        API.get("/admin/top-products?limit=10"),
      ]);
      if (statsRes.data.success) setStats(statsRes.data.stats);
      if (salesRes.data.success) setSalesData(salesRes.data.report);
      if (productsRes.data.success) setTopProducts(productsRes.data.products);
    } catch (error) {
      console.error("Error fetching reports:", error);
      toast.error("Failed to fetch reports");
    } finally {
      setLoading(false);
    }
  };

  const exportReport = () => {
    const data = {
      stats,
      salesData,
      topProducts,
      generatedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `radhana-art-report-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Report exported");
  };

  if (loading) return <Loader />;

  return (
    <>
      <Helmet>
        <title>Reports - Admin | Radhana Art</title>
      </Helmet>
      <div className="flex min-h-screen bg-gray-100">
        <AdminSidebar />
        <div className="flex-1 lg:ml-64">
          <header className="bg-white shadow-sm px-6 py-4">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="font-main text-xl text-gray-800">
                  Reports & Analytics
                </h1>
                <p className="font-sub text-xs text-gray-400">
                  View sales and performance metrics
                </p>
              </div>
              <button
                onClick={exportReport}
                className="bg-primary hover:bg-secondary text-white font-sub text-sm font-medium px-4 py-2 rounded-xl transition flex items-center gap-2"
              >
                <FaDownload /> Export Report
              </button>
            </div>
          </header>
          <main className="p-6">
            <div className="flex justify-end mb-4">
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="px-4 py-2 border rounded-xl text-sm"
              >
                <option value="week">Last 7 Days</option>
                <option value="month">Last 30 Days</option>
                <option value="year">Last 12 Months</option>
              </select>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
              <div className="bg-white rounded-2xl p-5 shadow-sm text-center">
                <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <FaShoppingBag className="text-primary text-xl" />
                </div>
                <p className="text-gray-400 text-xs">Total Orders</p>
                <p className="font-main text-3xl font-bold text-gray-800">
                  {stats?.totalOrders || 0}
                </p>
              </div>
              <div className="bg-white rounded-2xl p-5 shadow-sm text-center">
                <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <FaBox className="text-green-600 text-xl" />
                </div>
                <p className="text-gray-400 text-xs">Total Products</p>
                <p className="font-main text-3xl font-bold text-gray-800">
                  {stats?.totalProducts || 0}
                </p>
              </div>
              <div className="bg-white rounded-2xl p-5 shadow-sm text-center">
                <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <FaUsers className="text-purple-600 text-xl" />
                </div>
                <p className="text-gray-400 text-xs">Total Customers</p>
                <p className="font-main text-3xl font-bold text-gray-800">
                  {stats?.totalUsers || 0}
                </p>
              </div>
              <div className="bg-white rounded-2xl p-5 shadow-sm text-center">
                <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <FaCalendarAlt className="text-amber-600 text-xl" />
                </div>
                <p className="text-gray-400 text-xs">Period Revenue</p>
                <p className="font-main text-3xl font-bold text-gray-800">
                  Rs. {salesData?.totalRevenue?.toLocaleString() || 0}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h3 className="font-main text-lg text-gray-700 mb-4">
                  Top Selling Products
                </h3>
                <div className="space-y-4">
                  {topProducts.map((product, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-primary text-sm font-bold">
                          {idx + 1}
                        </span>
                        <div>
                          <p className="font-medium text-gray-800">
                            {product.name}
                          </p>
                          <p className="text-xs text-gray-400">
                            {product.quantity} sold
                          </p>
                        </div>
                      </div>
                      <p className="font-semibold text-secondary">
                        Rs. {product.revenue?.toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h3 className="font-main text-lg text-gray-700 mb-4">
                  Sales Summary
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-gray-500">Total Revenue</span>
                    <span className="font-semibold">
                      Rs. {salesData?.totalRevenue?.toLocaleString() || 0}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-gray-500">Total Orders</span>
                    <span className="font-semibold">
                      {salesData?.totalOrders || 0}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-gray-500">Average Order Value</span>
                    <span className="font-semibold">
                      Rs. {salesData?.averageOrderValue?.toLocaleString() || 0}
                    </span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-gray-500">Unread Messages</span>
                    <span className="font-semibold text-amber-600">
                      {stats?.unreadMessages || 0}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </>
  );
};

export default AdminReports;
