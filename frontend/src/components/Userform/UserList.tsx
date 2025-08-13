import React, { useEffect, useState, Fragment, useMemo } from "react";
import { getAllUsers, updateUser, deleteUser, User } from "../../api/user";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./UserList.scss";

interface Props {
  tenantId: string;
  token: string;
}

const UserList: React.FC<Props> = ({ tenantId, token }) => {
  // all users + loading
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // sort state: asc / desc
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // pagination: 7 rows per page
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7;

  // delete confirmation modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  // edit modal
  const [showEditModal, setShowEditModal] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [editData, setEditData] = useState<{ name: string; role: string }>({
    name: "",
    role: "user",
  });

  // success info modal
  const [infoModal, setInfoModal] = useState<{
    visible: boolean;
    message: string;
  }>({ visible: false, message: "" });

  // Fetch all users
  const fetchUsers = async () => {
    setLoading(true);
    const result = await getAllUsers(tenantId, token);
    if (!result.success) {
      toast.error(result.message || "Failed to fetch users");
    } else {
      setUsers(result.data);
      setCurrentPage(1);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Toggle sort direction
  const toggleSort = () =>
    setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));

  // Memoized sorted list
  const sortedUsers = useMemo(
    () =>
      [...users].sort((a, b) =>
        sortOrder === "asc" ? a.id - b.id : b.id - a.id
      ),
    [users, sortOrder]
  );

  // Pagination calculations
  const totalPages = Math.ceil(sortedUsers.length / itemsPerPage);
  const paginatedUsers = sortedUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Delete flow
  const confirmDelete = (userId: number) => {
    setDeleteId(userId);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (deleteId == null) return;
    const result = await deleteUser(tenantId, deleteId, token);
    setShowDeleteModal(false);

    if (!result.success) {
      toast.error(result.message || "Failed to delete user");
    } else {
      setInfoModal({ visible: true, message: "User deleted successfully" });
      fetchUsers();
    }
  };

  // Edit flow
  const confirmEdit = (user: User) => {
    setEditUser(user);
    setEditData({ name: user.name, role: user.role });
    setShowEditModal(true);
  };

  const handleUpdate = async () => {
    if (!editUser) return;
    const result = await updateUser(
      tenantId,
      editUser.id,
      editData,
      token
    );
    setShowEditModal(false);

    if (!result.success) {
      toast.error(result.message || "Failed to update user");
    } else {
      setInfoModal({ visible: true, message: "User updated successfully" });
      fetchUsers();
    }
  };

  if (loading) return <p className="loading">Loading users...</p>;

  return (
    <Fragment>
      <div className="userList">
        <h2>User List</h2>

        <div className="tableContainer">
          <table className="userTable">
            <thead>
              <tr>
                <th className="sortable" onClick={toggleSort} title="Sort by ID">
                  ID {sortOrder === "asc" ? "▲" : "▼"}
                </th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Company</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedUsers.length === 0 ? (
                <tr>
                  <td colSpan={6}>No users found</td>
                </tr>
              ) : (
                paginatedUsers.map((u) => (
                  <tr key={u.id}>
                    <td data-label="ID">{u.id}</td>
                    <td data-label="Name">{u.name}</td>
                    <td data-label="Email">{u.email}</td>
                    <td data-label="Role">{u.role}</td>
                    <td data-label="Company">{u.companyId}</td>
                    <td data-label="Actions" className="actions">
                      <button
                        className="btn edit"
                        onClick={() => confirmEdit(u)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn delete"
                        onClick={() => confirmDelete(u.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="pagination">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            Prev
          </button>
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      </div>

      {/* DELETE CONFIRM MODAL */}
      {showDeleteModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Confirm Deletion</h3>
            <p>Are you sure you want to delete this user?</p>
            <div className="modal-actions">
              <button className="btn delete" onClick={handleDelete}>
                Yes, Delete
              </button>
              <button
                className="btn"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT USER MODAL */}
      {showEditModal && editUser && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Edit User</h3>
            <div className="modal-form">
              <label>
                Name
                <input
                  type="text"
                  value={editData.name}
                  onChange={(e) =>
                    setEditData({ ...editData, name: e.target.value })
                  }
                />
              </label>
              <label>
                Role
                <select
                  value={editData.role}
                  onChange={(e) =>
                    setEditData({ ...editData, role: e.target.value })
                  }
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
            </div>
            <div className="modal-actions">
              <button className="btn edit" onClick={handleUpdate}>
                Save Changes
              </button>
              <button className="btn" onClick={() => setShowEditModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* INFO MODAL (Success) */}
      {infoModal.visible && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Info</h3>
            <p>{infoModal.message}</p>
            <div className="modal-actions">
              <button
                className="btn edit"
                onClick={() => setInfoModal({ visible: false, message: "" })}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer position="top-right" autoClose={3000} />
    </Fragment>
  );
};

export default UserList;
