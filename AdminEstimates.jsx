import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { FaPlus, FaPrint, FaTrashAlt, FaEye } from "react-icons/fa";
import AdminSidebar from "../../components/Admin/Sidebar.jsx";
import EstimateForm from "../../components/Admin/EstimateForm.jsx";
import API from "../../services/api.js";
import Loader from "../../components/Common/Loader.jsx";
import toast from "react-hot-toast";

const AdminEstimates = () => {
  const [estimates, setEstimates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedEstimate, setSelectedEstimate] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    fetchEstimates();
  }, []);

  const fetchEstimates = async () => {
    setLoading(true);
    try {
      const { data } = await API.get("/estimates");
      if (data.success) setEstimates(data.estimates);
    } catch (error) {
      console.error("Error fetching estimates:", error);
      toast.error("Failed to fetch estimates");
    } finally {
      setLoading(false);
    }
  };

  const deleteEstimate = async (estimateId) => {
    if (!confirm("Are you sure you want to delete this estimate?")) return;
    try {
      const { data } = await API.delete(`/estimates/${estimateId}`);
      if (data.success) {
        toast.success("Estimate deleted");
        fetchEstimates();
      }
    } catch (error) {
      toast.error("Failed to delete estimate");
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      Draft: "bg-gray-100 text-gray-800",
      Sent: "bg-blue-100 text-blue-800",
      Accepted: "bg-green-100 text-green-800",
      Expired: "bg-red-100 text-red-800",
    };
    return badges[status] || "bg-gray-100 text-gray-800";
  };

  if (loading) return <Loader />;

  return (
    <>
      <Helmet>
        <title>Estimates - Admin | Radhana Art</title>
      </Helmet>
      <div className="flex min-h-screen bg-gray-100">
        <AdminSidebar />

        <div className="flex-1 ml-64">
          <header className="bg-white shadow-sm px-6 py-4 sticky top-0 z-40">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="font-main text-xl text-gray-800">
                  Estimates / Quotations
                </h1>
                <p className="font-sub text-xs text-gray-400 mt-0.5">
                  Create and manage customer estimates
                </p>
              </div>
              <button
                onClick={() => {
                  setShowForm(true);
                  setSelectedEstimate(null);
                }}
                className="bg-secondary hover:bg-pink-700 text-white font-sub text-sm font-medium px-5 py-2.5 rounded-xl transition flex items-center gap-2"
              >
                <FaPlus /> New Estimate
              </button>
            </div>
          </header>

          <main className="p-6">
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500">
                        Estimate #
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
                        Valid Until
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500">
                        Status
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {estimates.map((estimate) => (
                      <tr
                        key={estimate._id}
                        className="border-b border-gray-50 hover:bg-gray-50"
                      >
                        <td className="py-3 px-4 font-semibold text-secondary text-sm">
                          {estimate.estimateNumber}
                        </td>
                        <td className="py-3 px-4 text-gray-700 text-sm">
                          {estimate.customerName}
                        </td>
                        <td className="py-3 px-4 text-gray-500 text-xs">
                          {new Date(estimate.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 font-semibold text-gray-800 text-sm">
                          Rs. {estimate.total.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-amber-600 text-xs font-medium">
                          {new Date(estimate.validUntil).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusBadge(estimate.status)}`}
                          >
                            {estimate.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setSelectedEstimate(estimate);
                                setShowPreview(true);
                              }}
                              className="p-1.5 text-secondary hover:bg-pink-50 rounded-lg transition"
                            >
                              <FaEye />
                            </button>
                            <button
                              onClick={() => window.print()}
                              className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition"
                            >
                              <FaPrint />
                            </button>
                            <button
                              onClick={() => deleteEstimate(estimate._id)}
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

      {showForm && (
        <EstimateForm
          onClose={() => setShowForm(false)}
          onSave={() => {
            fetchEstimates();
            setShowForm(false);
          }}
        />
      )}

      {showPreview && selectedEstimate && (
        <div
          className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowPreview(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-8">
              <h2 className="text-center text-xl font-bold">
                Estimate Preview
              </h2>
              <pre className="mt-4 p-4 bg-gray-50 rounded-lg overflow-x-auto">
                {JSON.stringify(selectedEstimate, null, 2)}
              </pre>
            </div>
            <div className="border-t p-4 flex justify-end gap-3">
              <button
                onClick={() => window.print()}
                className="bg-secondary text-white px-6 py-2 rounded-lg"
              >
                Print
              </button>
              <button
                onClick={() => setShowPreview(false)}
                className="border px-6 py-2 rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminEstimates;
