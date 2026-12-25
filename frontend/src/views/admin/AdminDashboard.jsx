import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  ShieldAlert, Users, Server, Activity, Trash2, 
  UserCheck, RefreshCw, AlertTriangle, ShieldCheck, 
  Terminal, Search, Database, Layers, CheckCircle 
} from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('users'); // 'users', 'logs', 'system'
  const [updatingUserId, setUpdatingUserId] = useState(null);
  const [userSearch, setUserSearch] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, usersRes, logsRes] = await Promise.all([
        axios.get('http://localhost:8080/api/admin/stats'),
        axios.get('http://localhost:8080/api/admin/users'),
        axios.get('http://localhost:8080/api/admin/audit-logs')
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setAuditLogs(logsRes.data);
    } catch (err) {
      console.error("Admin fetch error:", err);
      setError("Failed to load administrator data. Please verify your role authorization.");
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    setUpdatingUserId(userId);
    try {
      const res = await axios.patch(`http://localhost:8080/api/admin/users/${userId}/role`, {
        role: newRole
      });
      setUsers(prev => prev.map(u => u.id === userId ? res.data : u));
    } catch (err) {
      console.error("Role update failed:", err);
      alert("Could not update user role.");
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to permanently delete this user?")) return;
    try {
      await axios.delete(`http://localhost:8080/api/admin/users/${userId}`);
      setUsers(prev => prev.filter(u => u.id !== userId));
    } catch (err) {
      console.error("Delete user error:", err);
      alert("Failed to delete user.");
    }
  };

  const filteredUsers = users.filter(u => 
    u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email?.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <div className="w-full space-y-8 animate-fade-in">
      
      {/* Top Banner */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 theme-transition">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full bg-red-500/10 text-red-600 dark:text-red-400">
              System Administration Portal
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
            Admin Center & Moderation
          </h2>
          <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mt-0.5">
            Manage user accounts, enforce role-based access, monitor system throughput, and inspect security audit trails.
          </p>
        </div>

        <button
          onClick={fetchAdminData}
          className="p-2.5 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder text-slate-500 hover:text-blue-600 dark:hover:text-indigo-400 transition-all flex items-center space-x-2 text-xs font-bold"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Refresh Data</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 text-xs flex items-center space-x-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Metrics Row */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-panel p-5 rounded-3xl flex items-center space-x-4 theme-transition">
            <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-indigo-400">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">Total Users</span>
              <p className="text-xl font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mt-0.5">{stats.totalUsers}</p>
            </div>
          </div>

          <div className="glass-panel p-5 rounded-3xl flex items-center space-x-4 theme-transition">
            <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-600">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">Total Interviews</span>
              <p className="text-xl font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mt-0.5">{stats.totalInterviews}</p>
            </div>
          </div>

          <div className="glass-panel p-5 rounded-3xl flex items-center space-x-4 theme-transition">
            <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-600">
              <Terminal className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">Code Submissions</span>
              <p className="text-xl font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mt-0.5">{stats.totalCodingSubmissions}</p>
            </div>
          </div>

          <div className="glass-panel p-5 rounded-3xl flex items-center space-x-4 theme-transition">
            <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-600">
              <Server className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">Database Engine</span>
              <p className="text-xl font-black text-emerald-600 mt-0.5">CONNECTED</p>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder text-xs font-bold w-fit">
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-xl transition-all ${activeTab === 'users' ? 'bg-white dark:bg-brand-darkCard text-blue-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500'}`}
        >
          User Accounts ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`px-4 py-2 rounded-xl transition-all ${activeTab === 'logs' ? 'bg-white dark:bg-brand-darkCard text-blue-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500'}`}
        >
          Audit Logs ({auditLogs.length})
        </button>
      </div>

      {/* Tab 1: User Management Table */}
      {activeTab === 'users' && (
        <div className="glass-panel p-6 rounded-3xl space-y-4 theme-transition">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <h3 className="font-extrabold text-sm text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
              User Directory & Role Moderation
            </h3>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Filter by name or email..."
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-50 dark:bg-brand-darkBg border border-brand-lightBorder dark:border-brand-darkBorder text-xs focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-brand-lightBorder dark:border-brand-darkBorder text-slate-400 uppercase text-[10px] font-extrabold">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Current Role</th>
                  <th className="py-3 px-4">Role Assignment</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-lightBorder dark:divide-brand-darkBorder/60">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                      {u.name}
                    </td>
                    <td className="py-3.5 px-4 text-brand-textSecondaryLight dark:text-brand-textSecondaryDark font-mono text-[11px]">
                      {u.email}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                        u.role === 'ROLE_ADMIN' ? 'bg-red-500/10 text-red-600 border-red-500/20' :
                        u.role === 'ROLE_RECRUITER' ? 'bg-purple-500/10 text-purple-600 border-purple-500/20' :
                        'bg-blue-500/10 text-blue-600 border-blue-500/20'
                      }`}>
                        {u.role.replace('ROLE_', '')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={u.role}
                        disabled={updatingUserId === u.id}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className="py-1 px-2.5 rounded-xl bg-white dark:bg-brand-darkBg border border-brand-lightBorder dark:border-brand-darkBorder text-xs font-semibold focus:outline-none"
                      >
                        <option value="ROLE_CANDIDATE">CANDIDATE</option>
                        <option value="ROLE_RECRUITER">RECRUITER</option>
                        <option value="ROLE_ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-all"
                        title="Delete User"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Security Audit Logs */}
      {activeTab === 'logs' && (
        <div className="glass-panel p-6 rounded-3xl space-y-4 theme-transition">
          <h3 className="font-extrabold text-sm text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
            System Security Event Logs
          </h3>

          {auditLogs.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">No audit records generated yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-brand-lightBorder dark:border-brand-darkBorder text-slate-400 uppercase text-[10px] font-extrabold">
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">IP Address</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-lightBorder dark:divide-brand-darkBorder/60">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 font-mono text-[11px]">
                      <td className="py-3 px-4 text-slate-500">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                        {log.action}
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {log.userEmail || "Anonymous"}
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {log.ipAddress}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${log.status === 'SUCCESS' ? 'text-emerald-600 bg-emerald-500/10' : 'text-red-500 bg-red-500/10'}`}>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
