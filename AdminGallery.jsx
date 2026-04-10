import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { FaPlus, FaTrashAlt, FaEdit } from "react-icons/fa";
import AdminSidebar from "../../components/Admin/Sidebar.jsx";
import API from "../../services/api.js";
import Loader from "../../components/Common/Loader.jsx";
import toast from "react-hot-toast";

const AdminGallery = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "wooden",
    featured: false,
  });
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    fetchGallery();
  }, []);

  const fetchGallery = async () => {
    setLoading(true);
    try {
      const { data } = await API.get("/gallery");
      if (data.success) setItems(data.items);
    } catch (error) {
      console.error("Error fetching gallery:", error);
      toast.error("Failed to fetch gallery");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    setImageFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !imageFile) {
      toast.error("Please fill title and select an image");
      return;
    }

    const submitData = new FormData();
    submitData.append("title", formData.title);
    submitData.append("description", formData.description);
    submitData.append("category", formData.category);
    submitData.append("featured", formData.featured);
    submitData.append("image", imageFile);

    try {
      let response;
      if (editingItem) {
        response = await API.put(`/gallery/${editingItem._id}`, submitData);
      } else {
        response = await API.post("/gallery", submitData);
      }
      if (response.data.success) {
        toast.success(
          editingItem ? "Gallery item updated" : "Gallery item added",
        );
        fetchGallery();
        setShowModal(false);
        resetForm();
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to save gallery item",
      );
    }
  };

  const deleteItem = async (itemId) => {
    if (!confirm("Are you sure you want to delete this gallery item?")) return;
    try {
      const { data } = await API.delete(`/gallery/${itemId}`);
      if (data.success) {
        toast.success("Gallery item deleted");
        fetchGallery();
      }
    } catch (error) {
      toast.error("Failed to delete gallery item");
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      category: "wooden",
      featured: false,
    });
    setImageFile(null);
    setEditingItem(null);
  };

  const categories = [
    { value: "wooden", label: "Wooden Engravings" },
    { value: "qr", label: "QR Codes" },
    { value: "keyring", label: "Keyrings" },
    { value: "award", label: "Awards" },
    { value: "numberplate", label: "Number Plates" },
    { value: "signboard", label: "Signboards" },
    { value: "mug", label: "Mugs" },
    { value: "neon", label: "Neon Lights" },
  ];

  if (loading) return <Loader />;

  return (
    <>
      <Helmet>
        <title>Gallery - Admin | Radhana Art</title>
      </Helmet>
      <div className="flex min-h-screen bg-gray-100">
        <AdminSidebar />

        <div className="flex-1 ml-64">
          <header className="bg-white shadow-sm px-6 py-4 sticky top-0 z-40">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="font-main text-xl text-gray-800">
                  Gallery Management
                </h1>
                <p className="font-sub text-xs text-gray-400 mt-0.5">
                  Manage your portfolio images
                </p>
              </div>
              <button
                onClick={() => {
                  resetForm();
                  setShowModal(true);
                }}
                className="bg-primary hover:bg-secondary text-white font-sub text-sm font-medium px-5 py-2.5 rounded-xl transition flex items-center gap-2"
              >
                <FaPlus /> Add Image
              </button>
            </div>
          </header>

          <main className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {items.map((item) => (
                <div
                  key={item._id}
                  className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100 hover:shadow-md transition group"
                >
                  <div className="relative overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4">
                    <p className="font-main text-sm text-primary mb-1">
                      {item.title}
                    </p>
                    <p className="font-sub text-xs text-gray-400 capitalize">
                      {item.category}
                    </p>
                    <p className="font-sub text-gray-500 text-xs mt-2 line-clamp-2">
                      {item.description}
                    </p>
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => {
                          setEditingItem(item);
                          setFormData({
                            title: item.title,
                            description: item.description || "",
                            category: item.category,
                            featured: item.featured,
                          });
                          setImageFile(null);
                          setShowModal(true);
                        }}
                        className="flex-1 bg-primary/8 text-primary hover:bg-primary hover:text-white font-sub text-xs font-semibold py-2 rounded-xl transition"
                      >
                        <FaEdit className="inline mr-1" /> Edit
                      </button>
                      <button
                        onClick={() => deleteItem(item._id)}
                        className="flex-1 bg-red-50 text-red-400 hover:bg-red-500 hover:text-white font-sub text-xs font-semibold py-2 rounded-xl transition"
                      >
                        <FaTrashAlt className="inline mr-1" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </main>
        </div>
      </div>

      {/* Gallery Form Modal */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center p-5 border-b sticky top-0 bg-white">
              <h3 className="font-main text-xl text-primary">
                {editingItem ? "Edit Gallery Item" : "Add Gallery Image"}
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
                <label className="admin-label">Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="admin-input"
                  required
                />
              </div>
              <div>
                <label className="admin-label">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                  className="admin-input resize-none"
                ></textarea>
              </div>
              <div>
                <label className="admin-label">Category *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="admin-input"
                >
                  {categories.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="admin-label">Image *</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="admin-input"
                  required={!editingItem}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-primary hover:bg-secondary text-white font-sub font-semibold py-3 rounded-xl transition"
                >
                  Save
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

export default AdminGallery;
