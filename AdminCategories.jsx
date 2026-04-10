import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import {
  FaPlus,
  FaEdit,
  FaTrashAlt,
  FaArrowUp,
  FaArrowDown,
} from "react-icons/fa";
import AdminSidebar from "../../components/Admin/Sidebar.jsx";
import API from "../../services/api.js";
import Loader from "../../components/Common/Loader.jsx";
import toast from "react-hot-toast";

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    image: "",
    order: 0,
    isActive: true,
  });
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const { data } = await API.get("/categories/all");
      if (data.success) {
        setCategories(data.categories);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
      toast.error("Failed to fetch categories");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageChange = (e) => {
    if (e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const openCreateModal = () => {
    setEditingCategory(null);
    setFormData({
      name: "",
      description: "",
      image: "",
      order: categories.length,
      isActive: true,
    });
    setImageFile(null);
    setShowModal(true);
  };

  const openEditModal = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || "",
      image: category.image || "",
      order: category.order || 0,
      isActive: category.isActive !== false,
    });
    setImageFile(null);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name) {
      toast.error("Category name is required");
      return;
    }

    setSubmitting(true);

    try {
      const submitData = new FormData();
      submitData.append("name", formData.name);
      submitData.append("description", formData.description);
      submitData.append("order", formData.order);
      submitData.append("isActive", formData.isActive);
      if (imageFile) {
        submitData.append("image", imageFile);
      } else if (formData.image) {
        submitData.append("image", formData.image);
      }

      let response;
      if (editingCategory) {
        response = await API.put(
          `/categories/${editingCategory._id}`,
          submitData,
          {
            headers: { "Content-Type": "multipart/form-data" },
          },
        );
      } else {
        response = await API.post("/categories", submitData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      if (response.data.success) {
        toast.success(
          editingCategory
            ? "Category updated successfully"
            : "Category created successfully",
        );
        setShowModal(false);
        fetchCategories();
      }
    } catch (error) {
      console.error("Save category error:", error);
      toast.error(error.response?.data?.message || "Failed to save category");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteCategory = async (categoryId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this category? Products in this category will become uncategorized.",
      )
    )
      return;

    try {
      const { data } = await API.delete(`/categories/${categoryId}`);
      if (data.success) {
        toast.success("Category deleted successfully");
        fetchCategories();
      }
    } catch (error) {
      console.error("Delete category error:", error);
      toast.error("Failed to delete category");
    }
  };

  const reorderCategory = async (categoryId, direction) => {
    const currentIndex = categories.findIndex((c) => c._id === categoryId);
    const newIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;

    if (newIndex < 0 || newIndex >= categories.length) return;

    const newOrder = [...categories];
    [newOrder[currentIndex], newOrder[newIndex]] = [
      newOrder[newIndex],
      newOrder[currentIndex],
    ];

    // Update order numbers
    const updates = newOrder.map((cat, idx) => ({
      id: cat._id,
      order: idx,
    }));

    try {
      await Promise.all(
        updates.map((update) =>
          API.put(`/categories/${update.id}`, { order: update.order }),
        ),
      );
      fetchCategories();
      toast.success("Category order updated");
    } catch (error) {
      console.error("Reorder error:", error);
      toast.error("Failed to update order");
    }
  };

  if (loading) return <Loader />;

  return (
    <>
      <Helmet>
        <title>Categories - Admin | Radhana Art</title>
      </Helmet>
      <div className="flex min-h-screen bg-gray-100">
        <AdminSidebar />

        <div className="flex-1 lg:ml-64">
          <header className="bg-white shadow-sm px-6 py-4 sticky top-0 z-40">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="font-main text-xl text-gray-800">
                  Category Management
                </h1>
                <p className="font-sub text-xs text-gray-400 mt-0.5">
                  Manage your product categories
                </p>
              </div>
              <button
                onClick={openCreateModal}
                className="bg-primary hover:bg-secondary text-white font-sub text-sm font-medium px-5 py-2.5 rounded-xl transition flex items-center gap-2"
              >
                <FaPlus /> Add Category
              </button>
            </div>
          </header>

          <main className="p-6">
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 w-16">
                        Order
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500">
                        Image
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500">
                        Name
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500">
                        Slug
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
                    {categories.map((category, idx) => (
                      <tr
                        key={category._id}
                        className="border-b border-gray-50 hover:bg-gray-50"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() =>
                                reorderCategory(category._id, "up")
                              }
                              disabled={idx === 0}
                              className="p-1 text-gray-400 hover:text-primary disabled:opacity-30"
                            >
                              <FaArrowUp size={12} />
                            </button>
                            <button
                              onClick={() =>
                                reorderCategory(category._id, "down")
                              }
                              disabled={idx === categories.length - 1}
                              className="p-1 text-gray-400 hover:text-primary disabled:opacity-30"
                            >
                              <FaArrowDown size={12} />
                            </button>
                            <span className="text-xs text-gray-500 ml-1">
                              {category.order || idx}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          {category.image ? (
                            <img
                              src={category.image}
                              alt={category.name}
                              className="w-10 h-10 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                              <i className="fas fa-folder text-gray-400"></i>
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 font-medium text-gray-800">
                          {category.name}
                        </td>
                        <td className="py-3 px-4 text-gray-500 text-sm">
                          {category.slug}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-semibold ${category.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}
                          >
                            {category.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => openEditModal(category)}
                              className="p-1.5 text-primary hover:bg-blue-50 rounded-lg transition"
                            >
                              <FaEdit />
                            </button>
                            <button
                              onClick={() => deleteCategory(category._id)}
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

      {/* Category Modal */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center p-5 border-b sticky top-0 bg-white">
              <h3 className="font-main text-xl text-primary">
                {editingCategory ? "Edit Category" : "Add New Category"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="admin-label">Category Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="admin-input"
                  required
                />
              </div>

              <div>
                <label className="admin-label">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="3"
                  className="admin-input resize-none"
                ></textarea>
              </div>

              <div>
                <label className="admin-label">Category Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="admin-input"
                />
                {formData.image && !imageFile && (
                  <div className="mt-2">
                    <img
                      src={formData.image}
                      alt="Category"
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="admin-label">Display Order</label>
                <input
                  type="number"
                  name="order"
                  value={formData.order}
                  onChange={handleInputChange}
                  className="admin-input"
                />
              </div>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleInputChange}
                  className="w-4 h-4"
                />
                <span className="admin-label mb-0">Active</span>
              </label>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-primary hover:bg-secondary text-white font-sub font-semibold py-3 rounded-xl transition"
                >
                  {submitting ? (
                    <i className="fas fa-spinner fa-spin"></i>
                  ) : editingCategory ? (
                    "Update Category"
                  ) : (
                    "Create Category"
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 border-2 border-gray-100 text-gray-600 font-sub font-semibold py-3 rounded-xl hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminCategories;
