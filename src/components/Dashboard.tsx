import React from 'react';
import {
  Package,
  Users,
  Truck,
  ShoppingCart,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  Calendar,
} from 'lucide-react';
import { Medicine, Customer, Supplier, Sale, Alert } from '../types';

interface DashboardProps {
  medicines: Medicine[];
  customers: Customer[];
  suppliers: Supplier[];
  sales: Sale[];
  alerts: Alert[];
}

export const Dashboard: React.FC<DashboardProps> = ({
  medicines,
  customers,
  suppliers,
  sales,
  alerts,
}) => {
  const totalValue = medicines.reduce((sum, med) => sum + (med.quantity * med.sellingPrice), 0);
  const lowStockCount = medicines.filter(med => med.quantity <= med.reorderLevel).length;
  const expiredCount = alerts.filter(alert => alert.type === 'expired').length;
  const todaysSales = sales.filter(sale => 
    new Date(sale.createdAt).toDateString() === new Date().toDateString()
  ).length;
  
  const totalSalesValue = sales.reduce((sum, sale) => sum + sale.total, 0);
  const averageOrderValue = sales.length > 0 ? totalSalesValue / sales.length : 0;

  const stats = [
    {
      title: 'Total Medicines',
      value: medicines.length,
      icon: Package,
      color: 'bg-blue-500',
      textColor: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Total Customers',
      value: customers.length,
      icon: Users,
      color: 'bg-green-500',
      textColor: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Total Suppliers',
      value: suppliers.length,
      icon: Truck,
      color: 'bg-purple-500',
      textColor: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: 'Total Sales',
      value: sales.length,
      icon: ShoppingCart,
      color: 'bg-orange-500',
      textColor: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
  ];

  const metrics = [
    {
      title: 'Inventory Value',
      value: `$${totalValue.toFixed(2)}`,
      icon: DollarSign,
      color: 'text-emerald-600',
    },
    {
      title: 'Low Stock Items',
      value: lowStockCount,
      icon: AlertTriangle,
      color: 'text-yellow-600',
    },
    {
      title: 'Expired Items',
      value: expiredCount,
      icon: Calendar,
      color: 'text-red-600',
    },
    {
      title: 'Avg. Order Value',
      value: `$${averageOrderValue.toFixed(2)}`,
      icon: TrendingUp,
      color: 'text-blue-600',
    },
  ];

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome to your Pharmacy Management System</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div
            key={index}
            className={`${stat.bgColor} p-6 rounded-xl shadow-sm border border-gray-100`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                <p className={`text-2xl font-bold ${stat.textColor}`}>
                  {stat.value.toLocaleString()}
                </p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Metrics and Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Key Metrics */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Key Metrics</h2>
          <div className="grid grid-cols-2 gap-4">
            {metrics.map((metric, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <metric.icon className={`h-5 w-5 ${metric.color} mr-3`} />
                  <div>
                    <p className="text-sm text-gray-600">{metric.title}</p>
                    <p className="text-lg font-semibold text-gray-900">{metric.value}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Alerts Panel */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Alerts</h2>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {alerts.length > 0 ? (
              alerts.slice(0, 5).map((alert) => (
                <div
                  key={alert.id}
                  className={`p-3 rounded-lg border-l-4 ${
                    alert.type === 'expired'
                      ? 'bg-red-50 border-red-400'
                      : alert.type === 'expiring-soon'
                      ? 'bg-yellow-50 border-yellow-400'
                      : 'bg-orange-50 border-orange-400'
                  }`}
                >
                  <div className="flex items-start">
                    <AlertTriangle
                      className={`h-5 w-5 mt-0.5 mr-3 ${
                        alert.type === 'expired'
                          ? 'text-red-500'
                          : alert.type === 'expiring-soon'
                          ? 'text-yellow-500'
                          : 'text-orange-500'
                      }`}
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {alert.type === 'expired'
                          ? 'Expired Medicine'
                          : alert.type === 'expiring-soon'
                          ? 'Expiring Soon'
                          : 'Low Stock'}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">{alert.message}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-sm">No alerts at this time</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="mt-6 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Sales</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-2 font-medium text-gray-600">Date</th>
                <th className="text-left py-2 font-medium text-gray-600">Customer</th>
                <th className="text-left py-2 font-medium text-gray-600">Items</th>
                <th className="text-right py-2 font-medium text-gray-600">Total</th>
              </tr>
            </thead>
            <tbody>
              {sales.slice(0, 5).map((sale) => (
                <tr key={sale.id} className="border-b border-gray-100">
                  <td className="py-2 text-gray-900">
                    {new Date(sale.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-2 text-gray-900">{sale.customerName}</td>
                  <td className="py-2 text-gray-600">{sale.items.length} items</td>
                  <td className="py-2 text-right font-medium text-gray-900">
                    ${sale.total.toFixed(2)}
                  </td>
                </tr>
              ))}
              {sales.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-4 text-center text-gray-500">
                    No sales recorded yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};