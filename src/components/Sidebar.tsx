import React from 'react';
import {
  LayoutDashboard,
  Package,
  Users,
  Truck,
  ShoppingCart,
  BarChart3,
  Activity,
  FileText,
  ShoppingBag,
  UserCog,
  LogOut,
} from 'lucide-react';
import { AuthService } from '../utils/auth';

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeView, onViewChange, onLogout }) => {
  const currentUser = AuthService.getCurrentUser();
  const isAdmin = currentUser?.role === 'admin';
  const isPharmacist = currentUser?.role === 'pharmacist' || isAdmin;
  const isDoctor = currentUser?.role === 'doctor';
  const isCustomer = currentUser?.role === 'customer';

  const menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      color: 'text-blue-600',
      roles: ['admin', 'pharmacist', 'doctor', 'customer'],
    },
    {
      id: 'medicines',
      label: 'Medicines',
      icon: Package,
      color: 'text-green-600',
      roles: ['admin', 'pharmacist'],
    },
    {
      id: 'customers',
      label: 'Customers',
      icon: Users,
      color: 'text-purple-600',
      roles: ['admin', 'pharmacist'],
    },
    {
      id: 'suppliers',
      label: 'Suppliers',
      icon: Truck,
      color: 'text-orange-600',
      roles: ['admin', 'pharmacist'],
    },
    {
      id: 'sales',
      label: 'Sales',
      icon: ShoppingCart,
      color: 'text-indigo-600',
      roles: ['admin', 'pharmacist'],
    },
    {
      id: 'prescriptions',
      label: 'Prescriptions',
      icon: FileText,
      color: 'text-teal-600',
      roles: ['admin', 'pharmacist', 'doctor'],
    },
    {
      id: 'orders',
      label: isCustomer ? 'My Orders' : 'Orders',
      icon: ShoppingBag,
      color: 'text-pink-600',
      roles: ['admin', 'pharmacist', 'customer'],
    },
    {
      id: 'reports',
      label: 'Reports',
      icon: BarChart3,
      color: 'text-teal-600',
      roles: ['admin', 'pharmacist'],
    },
    {
      id: 'users',
      label: 'User Management',
      icon: UserCog,
      color: 'text-red-600',
      roles: ['admin'],
    },
  ];

  const visibleMenuItems = menuItems.filter(item => 
    item.roles.includes(currentUser?.role || '')
  );

  return (
    <div className="bg-white h-screen w-64 shadow-lg border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Activity className="h-6 w-6 text-white" />
          </div>
          <div className="ml-3">
            <h1 className="text-xl font-bold text-gray-900">PharmaCare</h1>
            <p className="text-sm text-gray-500">Management System</p>
          </div>
        </div>
        <div className="mt-3 p-2 bg-gray-50 rounded-lg">
          <p className="text-sm font-medium text-gray-900">{currentUser?.fullName}</p>
          <p className="text-xs text-gray-500 capitalize">{currentUser?.role}</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {visibleMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            
            return (
              <li key={item.id}>
                <button
                  onClick={() => onViewChange(item.id)}
                  className={`w-full flex items-center px-4 py-3 text-left rounded-lg transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 border-r-4 border-blue-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon className={`h-5 w-5 mr-3 ${isActive ? item.color : 'text-gray-400'}`} />
                  <span className="font-medium">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <button
          onClick={onLogout}
          className="w-full flex items-center px-4 py-2 text-left text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <LogOut className="h-4 w-4 mr-2" />
          <span className="font-medium">Logout</span>
        </button>
        <div className="mt-2 text-xs text-gray-500 text-center">
          System v2.0.0
        </div>
      </div>
    </div>
  );
};