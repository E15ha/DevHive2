import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import { FaTrash, FaUserCog } from "react-icons/fa";
import "react-toastify/dist/ReactToastify.css";
import "./AllUsers.css";

const User = () => {
  const [users, setUsers] = useState([]);

  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/users", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      setUsers(res.data);
    } catch (err) {
      toast.error("❌ Error fetching users");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);
  const handleRoleChange = async (userId, newRole) => {
    try {
      await axios.put(
        `http://localhost:8080/api/users/${userId}/role`,
        { role: newRole },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      // Update the UI immediately (Optimistic Update)
      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user._id === userId ? { ...user, role: newRole } : user
        )
      );

      toast.success(`User role updated to ${newRole.toUpperCase()}`);
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to update role");
    }
  };

  

  const handleDelete = async (id) => {
    const confirm = window.confirm("Are you sure you want to delete this user?");
    if (!confirm) return;

    try {
      await axios.delete(`http://localhost:8080/api/users/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      toast.success("🗑 User deleted successfully!");
      fetchUsers();
    } catch (err) {
      toast.error("❌ Could not delete user");
    }
  };

  return (
    <div className="all-lessons-container">
      <h2>All Registered Users</h2>

      {users.length === 0 ? (
        <p className="status-msg">No users found.</p>
      ) : (
        <table className="lesson-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, index) => (
              <tr key={index}>
               
<td>
  {user.firstName && user.lastName 
    ? `${user.firstName} ${user.lastName}` 
    : user.name || "No Name"}
</td>
                <td>{user.email}</td>
                <td>
                  <select
                    value={user.role} // Shows current role from DB
                    onChange={(e) => handleRoleChange(user._id, e.target.value)}
                    className={`role-select ${
                      user.role === "admin" ? "admin-select" : "user-select"
                    }`}
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(user._id)}
                  >
                    <FaTrash /> Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <ToastContainer position="top-center" autoClose={2000} />
    </div>
  );
};

export default User;
