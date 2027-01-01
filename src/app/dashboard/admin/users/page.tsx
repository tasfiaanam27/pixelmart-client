"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  ShieldCheck,
  ShieldBan,
  Users,
  X,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type UserRole = "admin" | "seller" | "buyer";
type AccountStatus = "active" | "blocked";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  accountStatus: AccountStatus;
  createdAt: string | null;
  image?: string | null;
  banReason?: string | null;
  banExpires?: string | null;
}

const roleStyles: Record<UserRole, string> = {
  admin: "bg-purple-100 text-purple-800",
  seller: "bg-blue-100 text-blue-800",
  buyer: "bg-[#EFE7DC] text-[#80583F]",
};

const statusStyles: Record<AccountStatus, string> = {
  active: "bg-green-100 text-green-800",
  blocked: "bg-red-100 text-red-800",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [roleDrafts, setRoleDrafts] = useState<Record<string, UserRole>>({});
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchUsers = useCallback(async () => {
    try {
      setError("");

      const params = new URLSearchParams({
        search,
        role: roleFilter,
        status: statusFilter,
      });

      const response = await fetch(
        `${API_URL}/api/admin/users?${params.toString()}`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load users.");
      }

      const records: AdminUser[] = result.users || [];
      setUsers(records);

      const drafts: Record<string, UserRole> = {};
      records.forEach((user) => {
        drafts[user.id] = user.role;
      });
      setRoleDrafts(drafts);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load users."
      );
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 250);

    return () => clearTimeout(timer);
  }, [fetchUsers]);

  async function performAction(
    userId: string,
    action: "role" | "block" | "unblock",
    value?: string
  ) {
    setProcessingId(userId);
    setError("");
    setSuccess("");

    try {
      let url = `${API_URL}/api/admin/users/${userId}`;
      let method = "POST";
      let body: Record<string, string> = {};

      if (action === "role") {
        url += "/role";
        method = "PATCH";
        body = { role: value || "" };
      } else if (action === "block") {
        url += "/block";
        body = { reason: value || "" };
      } else {
        url += "/unblock";
      }

      const response = await fetch(url, {
        method,
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        ...(Object.keys(body).length > 0
          ? { body: JSON.stringify(body) }
          : {}),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Action could not be completed.");
      }

      setSuccess(result.message || "Action completed successfully.");

      if (selectedUser?.id === userId) {
        setSelectedUser(null);
      }

      await fetchUsers();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setProcessingId("");
    }
  }

  async function changeRole(user: AdminUser) {
    const newRole = roleDrafts[user.id];

    if (!newRole || newRole === user.role) return;

    const confirmed = window.confirm(
      `Change ${user.name}'s role from ${user.role} to ${newRole}?`
    );

    if (!confirmed) {
      setRoleDrafts((previous) => ({
        ...previous,
        [user.id]: user.role,
      }));
      return;
    }

    await performAction(user.id, "role", newRole);
  }

  async function blockUser(user: AdminUser) {
    const reason = window.prompt(
      `Enter the reason for blocking ${user.name}:`
    );

    if (reason === null) return;

    if (!reason.trim()) {
      setError("A reason is required to block a user.");
      return;
    }

    const confirmed = window.confirm(
      `Block ${user.name}? They will lose access to authenticated platform activities.`
    );

    if (!confirmed) return;

    await performAction(user.id, "block", reason.trim());
  }

  async function unblockUser(user: AdminUser) {
    if (!window.confirm(`Unblock ${user.name}'s account?`)) return;

    await performAction(user.id, "unblock");
  }

  async function viewDetails(user: AdminUser) {
    setProcessingId(user.id);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/admin/users/${user.id}`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load user details.");
      }

      setSelectedUser(result.user);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load user details."
      );
    } finally {
      setProcessingId("");
    }
  }

  const activeCount = users.filter(
    (user) => user.accountStatus === "active"
  ).length;

  const blockedCount = users.filter(
    (user) => user.accountStatus === "blocked"
  ).length;

  return (
    <main className="mx-auto max-w-7xl">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B88962]">
            Admin Dashboard
          </p>
          <h1 className="mt-2 text-3xl font-bold text-[#38291F]">
            User Management
          </h1>
          <p className="mt-2 text-sm text-[#806B5A]">
            View accounts, manage roles and control platform access.
          </p>
        </div>

        <button
          onClick={() => {
            setLoading(true);
            fetchUsers();
          }}
          className="flex items-center gap-2 rounded-xl border border-[#DCCBB8] bg-white px-4 py-2.5 text-sm font-semibold text-[#80583F] hover:bg-[#F2EBE3]"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 flex items-center justify-between rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          {success}
          <button onClick={() => setSuccess("")} aria-label="Dismiss">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E8DED2] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#806B5A]">Displayed Users</p>
            <Users className="text-[#80583F]" size={20} />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#38291F]">
            {users.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E8DED2] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#806B5A]">Active Accounts</p>
            <ShieldCheck className="text-green-700" size={20} />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#38291F]">
            {activeCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E8DED2] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#806B5A]">Blocked Accounts</p>
            <ShieldBan className="text-red-700" size={20} />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#38291F]">
            {blockedCount}
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-[#E8DED2] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9A8878]"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or email..."
              className="w-full rounded-xl border border-[#E5D8C9] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#80583F]"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            className="rounded-xl border border-[#E5D8C9] bg-white px-3 py-3 text-sm text-[#5F4A3A] outline-none focus:border-[#80583F]"
          >
            <option value="all">All Roles</option>
            <option value="admin">Admin</option>
            <option value="seller">Seller</option>
            <option value="buyer">Buyer</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-xl border border-[#E5D8C9] bg-white px-3 py-3 text-sm text-[#5F4A3A] outline-none focus:border-[#80583F]"
          >
            <option value="all">All Accounts</option>
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-[#80583F]">
            Loading users...
          </div>
        ) : users.length === 0 ? (
          <div className="py-16 text-center">
            <Users className="mx-auto text-[#B89D85]" size={35} />
            <p className="mt-3 font-semibold text-[#38291F]">
              No users found
            </p>
            <p className="mt-1 text-sm text-[#806B5A]">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead>
                <tr className="border-b border-[#E8DED2] text-xs uppercase tracking-wide text-[#9A8878]">
                  <th className="px-3 py-4 font-semibold">Name</th>
                  <th className="px-3 py-4 font-semibold">Email</th>
                  <th className="px-3 py-4 font-semibold">Role</th>
                  <th className="px-3 py-4 font-semibold">Account Status</th>
                  <th className="px-3 py-4 font-semibold">Registration Date</th>
                  <th className="px-3 py-4 font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-[#F0E9E1] last:border-0"
                  >
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-3">
                        {user.image ? (
                          <img
                            src={user.image}
                            alt=""
                            className="h-9 w-9 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EFE7DC] text-sm font-bold text-[#80583F]">
                            {user.name?.charAt(0)?.toUpperCase() || "U"}
                          </div>
                        )}
                        <span className="font-semibold text-[#38291F]">
                          {user.name || "Unnamed User"}
                        </span>
                      </div>
                    </td>

                    <td className="px-3 py-4 text-sm text-[#806B5A]">
                      {user.email}
                    </td>

                    <td className="px-3 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${roleStyles[user.role]}`}
                      >
                        {user.role}
                      </span>
                    </td>

                    <td className="px-3 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusStyles[user.accountStatus]}`}
                      >
                        {user.accountStatus}
                      </span>
                    </td>

                    <td className="px-3 py-4 text-sm text-[#806B5A]">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "—"}
                    </td>

                    <td className="px-3 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => viewDetails(user)}
                          disabled={processingId === user.id}
                          title="View details"
                          className="rounded-lg border border-[#E5D8C9] p-2 text-[#80583F] hover:bg-[#F2EBE3] disabled:opacity-50"
                        >
                          <Eye size={16} />
                        </button>

                        <select
                          aria-label={`Change ${user.name}'s role`}
                          value={roleDrafts[user.id] || user.role}
                          onChange={(event) =>
                            setRoleDrafts((previous) => ({
                              ...previous,
                              [user.id]: event.target.value as UserRole,
                            }))
                          }
                          className="rounded-lg border border-[#E5D8C9] bg-white px-2 py-2 text-xs capitalize text-[#5F4A3A]"
                        >
                          <option value="buyer">Buyer</option>
                          <option value="seller">Seller</option>
                          <option value="admin">Admin</option>
                        </select>

                        <button
                          onClick={() => changeRole(user)}
                          disabled={
                            processingId === user.id ||
                            roleDrafts[user.id] === user.role
                          }
                          className="rounded-lg bg-[#EFE7DC] px-3 py-2 text-xs font-semibold text-[#80583F] hover:bg-[#E5D8C9] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Save
                        </button>

                        {user.accountStatus === "active" ? (
                          <button
                            onClick={() => blockUser(user)}
                            disabled={processingId === user.id}
                            className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                          >
                            Block
                          </button>
                        ) : (
                          <button
                            onClick={() => unblockUser(user)}
                            disabled={processingId === user.id}
                            className="rounded-lg border border-green-200 px-3 py-2 text-xs font-semibold text-green-700 hover:bg-green-50 disabled:opacity-50"
                          >
                            Unblock
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedUser && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedUser(null)}
        >
          <section
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-6 flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#B88962]">
                  Account Information
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#38291F]">
                  User Details
                </h2>
              </div>

              <button
                onClick={() => setSelectedUser(null)}
                className="rounded-lg p-2 text-[#806B5A] hover:bg-[#F2EBE3]"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs text-[#9A8878]">Name</p>
                <p className="mt-1 font-semibold text-[#38291F]">
                  {selectedUser.name}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#9A8878]">Email</p>
                <p className="mt-1 font-medium text-[#38291F]">
                  {selectedUser.email}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-[#9A8878]">Role</p>
                  <p className="mt-1 font-semibold capitalize text-[#38291F]">
                    {selectedUser.role}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#9A8878]">Account Status</p>
                  <p className="mt-1 font-semibold capitalize text-[#38291F]">
                    {selectedUser.accountStatus}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs text-[#9A8878]">Registration Date</p>
                <p className="mt-1 font-medium text-[#38291F]">
                  {selectedUser.createdAt
                    ? new Date(selectedUser.createdAt).toLocaleString()
                    : "—"}
                </p>
              </div>

              {selectedUser.accountStatus === "blocked" && (
                <div className="rounded-xl bg-red-50 p-4">
                  <p className="text-xs font-semibold text-red-800">
                    Blocking Reason
                  </p>
                  <p className="mt-1 text-sm text-red-700">
                    {selectedUser.banReason || "No reason recorded."}
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}