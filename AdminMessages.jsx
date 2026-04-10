import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import {
  FaSearch,
  FaEye,
  FaTrashAlt,
  FaReply,
  FaCheck,
  FaEnvelope,
} from "react-icons/fa";
import AdminSidebar from "../../components/Admin/Sidebar.jsx";
import API from "../../services/api.js";
import Loader from "../../components/Common/Loader.jsx";
import toast from "react-hot-toast";

const AdminMessages = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  useEffect(() => {
    fetchMessages();
  }, [statusFilter]);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const { data } = await API.get("/messages", { params });
      if (data.success) setMessages(data.messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      toast.error("Failed to fetch messages");
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (messageId) => {
    try {
      const { data } = await API.put(`/messages/${messageId}/read`);
      if (data.success) {
        toast.success("Message marked as read");
        fetchMessages();
      }
    } catch (error) {
      toast.error("Failed to mark as read");
    }
  };

  const deleteMessage = async (messageId) => {
    if (!window.confirm("Are you sure you want to delete this message?"))
      return;

    try {
      const { data } = await API.delete(`/messages/${messageId}`);
      if (data.success) {
        toast.success("Message deleted");
        fetchMessages();
        if (selectedMessage && selectedMessage._id === messageId) {
          setShowModal(false);
          setSelectedMessage(null);
        }
      }
    } catch (error) {
      toast.error("Failed to delete message");
    }
  };

  const viewMessageDetails = async (message) => {
    setSelectedMessage(message);
    setReplyText("");
    setShowModal(true);

    // Mark as read when viewed
    if (message.status === "unread") {
      await markAsRead(message._id);
      message.status = "read";
    }
  };

  const sendReply = async () => {
    if (!replyText.trim()) {
      toast.error("Please enter a reply message");
      return;
    }

    setSendingReply(true);
    try {
      const { data } = await API.post(
        `/messages/${selectedMessage._id}/reply`,
        { reply: replyText },
      );
      if (data.success) {
        toast.success("Reply sent successfully");
        setShowModal(false);
        fetchMessages();
      }
    } catch (error) {
      toast.error("Failed to send reply");
    } finally {
      setSendingReply(false);
    }
  };

  const filteredMessages = messages.filter(
    (msg) =>
      msg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.message.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const getStatusBadge = (status) => {
    const badges = {
      unread: "bg-red-100 text-red-800",
      read: "bg-blue-100 text-blue-800",
      replied: "bg-green-100 text-green-800",
      archived: "bg-gray-100 text-gray-800",
    };
    return badges[status] || "bg-gray-100 text-gray-800";
  };

  if (loading) return <Loader />;

  return (
    <>
      <Helmet>
        <title>Messages - Admin | Radhana Art</title>
      </Helmet>
      <div className="flex min-h-screen bg-gray-100">
        <AdminSidebar />

        <div className="flex-1 lg:ml-64">
          <header className="bg-white shadow-sm px-6 py-4 sticky top-0 z-40">
            <div>
              <h1 className="font-main text-xl text-gray-800">
                Customer Messages
              </h1>
              <p className="font-sub text-xs text-gray-400 mt-0.5">
                View and reply to customer inquiries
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
                      placeholder="Search messages..."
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
                    <option value="unread">Unread</option>
                    <option value="read">Read</option>
                    <option value="replied">Replied</option>
                  </select>
                </div>
                <div className="text-sm text-gray-500">
                  Total: {messages.length} messages
                </div>
              </div>

              <div className="divide-y divide-gray-100">
                {filteredMessages.map((message) => (
                  <div
                    key={message._id}
                    className="p-4 hover:bg-gray-50 transition cursor-pointer"
                    onClick={() => viewMessageDetails(message)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-semibold ${getStatusBadge(message.status)}`}
                          >
                            {message.status}
                          </span>
                          <span className="text-xs text-gray-400">
                            {new Date(message.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <h3 className="font-sub font-semibold text-gray-800">
                          {message.subject}
                        </h3>
                        <p className="font-sub text-sm text-gray-600 mt-1">
                          {message.name} • {message.phone}{" "}
                          {message.email && `• ${message.email}`}
                        </p>
                        <p className="font-sub text-gray-500 text-sm mt-2 line-clamp-2">
                          {message.message}
                        </p>
                      </div>
                      <div className="flex gap-2 ml-4">
                        {message.status === "unread" && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              markAsRead(message._id);
                            }}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                            title="Mark as read"
                          >
                            <FaCheck />
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteMessage(message._id);
                          }}
                          className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition"
                          title="Delete"
                        >
                          <FaTrashAlt />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {filteredMessages.length === 0 && (
                <div className="text-center py-12">
                  <FaEnvelope className="text-5xl text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No messages found</p>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>

      {/* Message Detail & Reply Modal */}
      {showModal && selectedMessage && (
        <div
          className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center p-5 border-b sticky top-0 bg-white">
              <h3 className="font-main text-lg text-primary">
                Message Details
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
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <p>
                    <span className="text-gray-500">From:</span>{" "}
                    {selectedMessage.name}
                  </p>
                  <p>
                    <span className="text-gray-500">Email:</span>{" "}
                    {selectedMessage.email}
                  </p>
                  <p>
                    <span className="text-gray-500">Phone:</span>{" "}
                    {selectedMessage.phone}
                  </p>
                  <p>
                    <span className="text-gray-500">Date:</span>{" "}
                    {new Date(selectedMessage.createdAt).toLocaleString()}
                  </p>
                  <p>
                    <span className="text-gray-500">Subject:</span>{" "}
                    <span className="font-semibold">
                      {selectedMessage.subject}
                    </span>
                  </p>
                </div>
              </div>

              {/* Message Content */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="font-sub font-semibold text-gray-700 mb-2">
                  Message
                </h4>
                <p className="text-gray-700 whitespace-pre-wrap">
                  {selectedMessage.message}
                </p>
              </div>

              {/* Attachment if exists */}
              {selectedMessage.attachment && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <h4 className="font-sub font-semibold text-gray-700 mb-2">
                    Attachment
                  </h4>
                  <a
                    href={selectedMessage.attachment.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline flex items-center gap-2"
                  >
                    <i className="fas fa-paperclip"></i>{" "}
                    {selectedMessage.attachment.fileName}
                  </a>
                </div>
              )}

              {/* Reply Section */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="font-sub font-semibold text-gray-700 mb-2">
                  Reply to Customer
                </h4>
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  rows="4"
                  placeholder="Type your reply here..."
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:border-primary resize-none"
                ></textarea>
                <button
                  onClick={sendReply}
                  disabled={sendingReply}
                  className="mt-3 w-full bg-secondary hover:bg-pink-700 text-white font-sub font-semibold py-2.5 rounded-xl transition flex items-center justify-center gap-2"
                >
                  {sendingReply ? (
                    <i className="fas fa-spinner fa-spin"></i>
                  ) : (
                    <>
                      <FaReply /> Send Reply
                    </>
                  )}
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => deleteMessage(selectedMessage._id)}
                  className="flex-1 bg-red-500 text-white font-sub font-semibold py-2.5 rounded-xl hover:bg-red-600 transition"
                >
                  <FaTrashAlt className="inline mr-2" /> Delete Message
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminMessages;
