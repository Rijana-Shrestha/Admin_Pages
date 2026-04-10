import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import {
  FaPlus,
  FaPrint,
  FaTrashAlt,
  FaEye,
  FaDownload,
  FaSearch,
} from "react-icons/fa";
import AdminSidebar from "../../components/Admin/Sidebar.jsx";
import API from "../../services/api.js";
import Loader from "../../components/Common/Loader.jsx";
import toast from "react-hot-toast";

const AdminInvoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    customerAddress: "",
    customerPAN: "",
    invoiceDate: new Date().toISOString().split("T")[0],
    dueDate: new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
    items: [{ description: "", quantity: 1, rate: 0 }],
    notes: "",
  });

  useEffect(() => {
    fetchInvoices();
    fetchOrders();
  }, []);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const { data } = await API.get("/invoices");
      if (data.success) setInvoices(data.invoices);
    } catch (error) {
      toast.error("Failed to fetch invoices");
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const { data } = await API.get("/orders?limit=100");
      if (data.success) setOrders(data.orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  };

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });
  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    setFormData({ ...formData, items: newItems });
  };
  const addItem = () =>
    setFormData({
      ...formData,
      items: [...formData.items, { description: "", quantity: 1, rate: 0 }],
    });
  const removeItem = (index) =>
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });

  const createInvoice = async (e) => {
    e.preventDefault();
    if (
      !formData.customerName ||
      !formData.customerEmail ||
      formData.items.length === 0
    ) {
      toast.error("Please fill customer name, email and at least one item");
      return;
    }
    try {
      const { data } = await API.post("/invoices/custom", formData);
      if (data.success) {
        toast.success("Invoice created successfully");
        setShowForm(false);
        fetchInvoices();
        setFormData({
          customerName: "",
          customerEmail: "",
          customerPhone: "",
          customerAddress: "",
          customerPAN: "",
          invoiceDate: new Date().toISOString().split("T")[0],
          dueDate: new Date(Date.now() + 30 * 86400000)
            .toISOString()
            .split("T")[0],
          items: [{ description: "", quantity: 1, rate: 0 }],
          notes: "",
        });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create invoice");
    }
  };

  const createFromOrder = async (orderId) => {
    try {
      const { data } = await API.post(`/invoices/from-order/${orderId}`);
      if (data.success) {
        toast.success("Invoice created from order");
        fetchInvoices();
      }
    } catch (error) {
      toast.error("Failed to create invoice from order");
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const { data } = await API.put(`/invoices/${id}/status`, { status });
      if (data.success) {
        toast.success(`Invoice ${status}`);
        fetchInvoices();
      }
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const deleteInvoice = async (id) => {
    if (!confirm("Delete this invoice?")) return;
    try {
      const { data } = await API.delete(`/invoices/${id}`);
      if (data.success) {
        toast.success("Invoice deleted");
        fetchInvoices();
      }
    } catch (error) {
      toast.error("Failed to delete");
    }
  };

  const printInvoice = (invoice) => {
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html><head><title>Invoice ${invoice.invoiceNumber}</title>
      <style>body{font-family:Arial;padding:40px;}table{width:100%;border-collapse:collapse;}th,td{padding:10px;border-bottom:1px solid #ddd;text-align:left;}.header{text-align:center;margin-bottom:30px;}.total{font-weight:bold;}</style>
      </head><body>
      <div class="header"><h1>Radhana Art</h1><p>Sitapaila, Kathmandu, Nepal | +977 9823939106</p></div>
      <h3>Invoice: ${invoice.invoiceNumber}</h3>
      <p><strong>Customer:</strong> ${invoice.customerName}<br><strong>Email:</strong> ${invoice.customerEmail}<br><strong>Date:</strong> ${new Date(invoice.invoiceDate).toLocaleDateString()}<br><strong>Due Date:</strong> ${new Date(invoice.dueDate).toLocaleDateString()}</p>
      <table><thead><tr><th>Description</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead>
      <tbody>${invoice.items.map((item) => `<tr><td>${item.description}</td><td>${item.quantity}</td><td>Rs. ${item.rate.toLocaleString()}</td><td>Rs. ${item.amount.toLocaleString()}</td></tr>`).join("")}</tbody>
      </table>
      <div class="total"><p>Subtotal: Rs. ${invoice.subtotal.toLocaleString()}</p><p>VAT (13%): Rs. ${invoice.vat.toLocaleString()}</p><p>Total: Rs. ${invoice.total.toLocaleString()}</p></div>
      <p>Amount in Words: ${invoice.amountInWords}</p>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const getStatusBadge = (status) => {
    const badges = {
      Paid: "bg-green-100 text-green-800",
      Unpaid: "bg-yellow-100 text-yellow-800",
      Overdue: "bg-red-100 text-red-800",
      Sent: "bg-blue-100 text-blue-800",
      Draft: "bg-gray-100 text-gray-800",
    };
    return badges[status] || "bg-gray-100 text-gray-800";
  };

  const filteredInvoices = invoices.filter(
    (inv) =>
      inv.invoiceNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.customerName?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (loading) return <Loader />;

  return (
    <>
      <Helmet>
        <title>Invoices - Admin | Radhana Art</title>
      </Helmet>
      <div className="flex min-h-screen bg-gray-100">
        <AdminSidebar />
        <div className="flex-1 lg:ml-64">
          <header className="bg-white shadow-sm px-6 py-4">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="font-main text-xl text-gray-800">
                  Tax Invoices
                </h1>
                <p className="font-sub text-xs text-gray-400">
                  Create and manage VAT invoices
                </p>
              </div>
              <button
                onClick={() => setShowForm(true)}
                className="bg-primary hover:bg-secondary text-white font-sub text-sm font-medium px-5 py-2.5 rounded-xl transition flex items-center gap-2"
              >
                <FaPlus /> New Invoice
              </button>
            </div>
          </header>
          <main className="p-6">
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="flex justify-between items-center px-6 py-4 border-b">
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
                  <input
                    type="text"
                    placeholder="Search invoices..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8 pr-4 py-2 border rounded-xl text-sm w-64"
                  />
                </div>
                <div className="text-sm text-gray-500">
                  Total: {invoices.length} invoices
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-4 text-xs font-semibold">
                        Invoice #
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold">
                        Customer
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold">
                        Date
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold">
                        Amount
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold">
                        Status
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInvoices.map((inv) => (
                      <tr key={inv._id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 font-semibold text-primary text-sm">
                          {inv.invoiceNumber}
                        </td>
                        <td className="py-3 px-4 text-gray-700">
                          {inv.customerName}
                        </td>
                        <td className="py-3 px-4 text-gray-500 text-xs">
                          {new Date(inv.invoiceDate).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 font-semibold">
                          Rs. {inv.total?.toLocaleString()}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={inv.status}
                            onChange={(e) =>
                              updateStatus(inv._id, e.target.value)
                            }
                            className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusBadge(inv.status)} border-none`}
                          >
                            <option value="Draft">Draft</option>
                            <option value="Sent">Sent</option>
                            <option value="Paid">Paid</option>
                            <option value="Unpaid">Unpaid</option>
                            <option value="Overdue">Overdue</option>
                          </select>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => printInvoice(inv)}
                              className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg"
                            >
                              <FaPrint />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedInvoice(inv);
                                setShowPreview(true);
                              }}
                              className="p-1.5 text-primary hover:bg-blue-50 rounded-lg"
                            >
                              <FaEye />
                            </button>
                            <button
                              onClick={() => deleteInvoice(inv._id)}
                              className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg"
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
        <div
          className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowForm(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center p-5 border-b">
              <h3 className="font-main text-xl text-primary">
                Create New Invoice
              </h3>
              <button
                onClick={() => setShowForm(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>
            <form onSubmit={createInvoice} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="admin-label">Customer Name *</label>
                  <input
                    type="text"
                    name="customerName"
                    value={formData.customerName}
                    onChange={handleChange}
                    className="admin-input"
                    required
                  />
                </div>
                <div>
                  <label className="admin-label">Customer Email *</label>
                  <input
                    type="email"
                    name="customerEmail"
                    value={formData.customerEmail}
                    onChange={handleChange}
                    className="admin-input"
                    required
                  />
                </div>
                <div>
                  <label className="admin-label">Phone</label>
                  <input
                    type="text"
                    name="customerPhone"
                    value={formData.customerPhone}
                    onChange={handleChange}
                    className="admin-input"
                  />
                </div>
                <div>
                  <label className="admin-label">Address</label>
                  <input
                    type="text"
                    name="customerAddress"
                    value={formData.customerAddress}
                    onChange={handleChange}
                    className="admin-input"
                  />
                </div>
                <div>
                  <label className="admin-label">PAN Number</label>
                  <input
                    type="text"
                    name="customerPAN"
                    value={formData.customerPAN}
                    onChange={handleChange}
                    className="admin-input"
                  />
                </div>
                <div>
                  <label className="admin-label">Due Date</label>
                  <input
                    type="date"
                    name="dueDate"
                    value={formData.dueDate}
                    onChange={handleChange}
                    className="admin-input"
                  />
                </div>
                <div className="col-span-2">
                  <label className="admin-label">Notes</label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    rows="2"
                    className="admin-input resize-none"
                  />
                </div>
              </div>
              <div>
                <label className="admin-label">Items</label>
                <button
                  type="button"
                  onClick={addItem}
                  className="text-primary text-sm flex items-center gap-1"
                >
                  <FaPlus /> Add Item
                </button>
              </div>
              <div className="space-y-2">
                {formData.items.map((item, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Description"
                      value={item.description}
                      onChange={(e) =>
                        handleItemChange(idx, "description", e.target.value)
                      }
                      className="flex-1 admin-input"
                    />
                    <input
                      type="number"
                      placeholder="Qty"
                      value={item.quantity}
                      onChange={(e) =>
                        handleItemChange(
                          idx,
                          "quantity",
                          parseInt(e.target.value),
                        )
                      }
                      className="w-20 admin-input text-center"
                    />
                    <input
                      type="number"
                      placeholder="Rate"
                      value={item.rate}
                      onChange={(e) =>
                        handleItemChange(
                          idx,
                          "rate",
                          parseFloat(e.target.value),
                        )
                      }
                      className="w-28 admin-input text-right"
                    />
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="text-red-400 hover:text-red-600"
                    >
                      <FaTrashAlt />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-primary hover:bg-secondary text-white font-sub font-semibold py-3 rounded-xl transition"
                >
                  Generate Invoice
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-6 border-2 border-gray-100 text-gray-600 font-sub font-semibold py-3 rounded-xl hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {showPreview && selectedInvoice && (
        <div
          className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowPreview(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-8">
              <h2 className="text-center text-xl font-bold">Invoice Preview</h2>
              <pre className="mt-4 p-4 bg-gray-50 rounded-lg overflow-x-auto">
                {JSON.stringify(selectedInvoice, null, 2)}
              </pre>
            </div>
            <div className="border-t p-4 flex justify-end gap-3">
              <button
                onClick={() => printInvoice(selectedInvoice)}
                className="bg-primary text-white px-6 py-2 rounded-lg"
              >
                <FaPrint /> Print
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

export default AdminInvoices;
