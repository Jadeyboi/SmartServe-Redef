import { useState } from 'react';
import { UserPlus, Edit, Trash2, Search, ChefHat, Users } from 'lucide-react';
import { staffAPI } from '../utils/api';

export default function StaffManagement({ restaurantId, staffData, onRefresh }) {
  const [showStaffForm, setShowStaffForm] = useState(false);
  const [staffForm, setStaffForm] = useState({
    fullName: '',
    email: '',
    role: 'Waiter',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('');

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await staffAPI.signup({
        ...staffForm,
        restaurantID: restaurantId
      });
      setStaffForm({
        fullName: '',
        email: '',
        role: 'Waiter',
        password: ''
      });
      setShowStaffForm(false);
      onRefresh();
    } catch (error) {
      console.error('Error creating staff:', error);
      alert('Failed to create staff account');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStaff = async (staffId) => {
    if (!confirm('Delete this staff member?')) return;
    try {
      await staffAPI.delete(staffId);
      onRefresh();
    } catch (error) {
      console.error('Error deleting staff:', error);
      alert('Failed to delete staff');
    }
  };

  const handleToggleStatus = async (staffId) => {
    try {
      // Toggle status logic here
      onRefresh();
    } catch (error) {
      console.error('Error toggling status:', error);
      alert('Failed to update status');
    }
  };

  // Filter staff
  const filteredStaff = staffData.filter(staff => {
    const matchesSearch = staff.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         staff.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = !filterRole || staff.role?.toLowerCase() === filterRole.toLowerCase();
    return matchesSearch && matchesRole;
  });

  const getRoleIcon = (role) => {
    switch (role?.toLowerCase()) {
      case 'chef': return <ChefHat className="w-4 h-4" />;
      case 'waiter': return <Users className="w-4 h-4" />;
      case 'cashier': return <Users className="w-4 h-4" />;
      case 'manager': return <Users className="w-4 h-4" />;
      default: return <Users className="w-4 h-4" />;
    }
  };

  const getRoleColor = (role) => {
    switch (role?.toLowerCase()) {
      case 'chef': return 'bg-red-100 text-red-700';
      case 'waiter': return 'bg-blue-100 text-blue-700';
      case 'cashier': return 'bg-green-100 text-green-700';
      case 'manager': return 'bg-purple-100 text-purple-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  // Count by role
  const roleCounts = {
    chef: staffData.filter(s => s.role?.toLowerCase() === 'chef').length,
    waiter: staffData.filter(s => s.role?.toLowerCase() === 'waiter').length,
    cashier: staffData.filter(s => s.role?.toLowerCase() === 'cashier').length,
    manager: staffData.filter(s => s.role?.toLowerCase() === 'manager').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Staff Management</h2>
          <p className="text-gray-600 mt-1">Manage your restaurant staff accounts</p>
        </div>
        <button
          onClick={() => setShowStaffForm(!showStaffForm)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add Staff</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-red-50 rounded-xl p-4 border border-red-100">
          <p className="text-sm text-red-600 font-medium mb-1">Chefs</p>
          <p className="text-2xl font-bold text-red-900">{roleCounts.chef}</p>
        </div>
        <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
          <p className="text-sm text-blue-600 font-medium mb-1">Waiters</p>
          <p className="text-2xl font-bold text-blue-900">{roleCounts.waiter}</p>
        </div>
        <div className="bg-green-50 rounded-xl p-4 border border-green-100">
          <p className="text-sm text-green-600 font-medium mb-1">Cashiers</p>
          <p className="text-2xl font-bold text-green-900">{roleCounts.cashier}</p>
        </div>
        <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
          <p className="text-sm text-purple-600 font-medium mb-1">Managers</p>
          <p className="text-2xl font-bold text-purple-900">{roleCounts.manager}</p>
        </div>
      </div>

      {/* Create Staff Form */}
      {showStaffForm && (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Staff Member</h3>
          <form onSubmit={handleCreateStaff} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={staffForm.fullName}
                  onChange={(e) => setStaffForm({ ...staffForm, fullName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={staffForm.email}
                  onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select
                  value={staffForm.role}
                  onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Chef">Chef</option>
                  <option value="Waiter">Waiter</option>
                  <option value="Cashier">Cashier</option>
                  <option value="Manager">Manager</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  value={staffForm.password}
                  onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Creating...' : 'Create Account'}
              </button>
              <button
                type="button"
                onClick={() => setShowStaffForm(false)}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search and Filter */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search staff..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Roles</option>
          <option value="chef">Chef</option>
          <option value="waiter">Waiter</option>
          <option value="cashier">Cashier</option>
          <option value="manager">Manager</option>
        </select>
      </div>

      {/* Staff List */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Staff Members ({filteredStaff.length})
        </h3>
        {filteredStaff.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No staff members found</p>
            <p className="text-gray-500 text-sm mt-1">
              {staffData.length === 0 ? 'Add your first staff member to get started' : 'Try adjusting your filters'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredStaff.map((staff) => (
              <div
                key={staff.id || staff.staffID}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-full ${getRoleColor(staff.role)}`}>
                    {getRoleIcon(staff.role)}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{staff.name || staff.fullName}</h4>
                    <p className="text-sm text-gray-600">{staff.email}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${getRoleColor(staff.role)}`}>
                        {staff.role}
                      </span>
                      {staff.lastLogin && (
                        <span className="text-xs text-gray-500">
                          Last login: {staff.lastLogin}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleStatus(staff.id || staff.staffID)}
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      staff.status === 'active'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    {staff.status || 'active'}
                  </button>
                  <button
                    onClick={() => handleDeleteStaff(staff.id || staff.staffID)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
