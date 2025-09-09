import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Package,
  Calendar,
  Download,
  Filter,
} from 'lucide-react';
import { Medicine, Sale, Customer, Supplier } from '../types';

interface ReportsProps {
  medicines: Medicine[];
  sales: Sale[];
  customers: Customer[];
  suppliers: Supplier[];
}

export const Reports: React.FC<ReportsProps> = ({
  medicines,
  sales,
  customers,
  suppliers,
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState('30');
  const [reportType, setReportType] = useState('sales');

  const getPeriodData = () => {
    const days = parseInt(selectedPeriod);
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return sales.filter(sale => new Date(sale.createdAt) >= cutoffDate);
  };

  const periodSales = getPeriodData();
  const totalRevenue = periodSales.reduce((sum, sale) => sum + sale.total, 0);
  const averageOrderValue = periodSales.length > 0 ? totalRevenue / periodSales.length : 0;
  
  const topSellingMedicines = medicines
    .map(medicine => {
      const soldQuantity = periodSales.reduce((sum, sale) => {
        const item = sale.items.find(item => item.medicineId === medicine.id);
        return sum + (item?.quantity || 0);
      }, 0);
      return { ...medicine, soldQuantity };
    })
    .filter(medicine => medicine.soldQuantity > 0)
    .sort((a, b) => b.soldQuantity - a.soldQuantity)
    .slice(0, 10);

  const lowStockMedicines = medicines.filter(medicine => medicine.quantity <= medicine.reorderLevel);
  
  const expiringMedicines = medicines.filter(medicine => {
    const expiryDate = new Date(medicine.expiryDate);
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return expiryDate <= thirtyDaysFromNow && expiryDate >= new Date();
  });

  const expiredMedicines = medicines.filter(medicine => {
    const expiryDate = new Date(medicine.expiryDate);
    return expiryDate < new Date();
  });

  const totalInventoryValue = medicines.reduce((sum, med) => sum + (med.quantity * med.sellingPrice), 0);

  const exportReport = (type: string) => {
    let content = '';
    const timestamp = new Date().toISOString().split('T')[0];

    switch (type) {
      case 'sales':
        content = `Sales Report (Last ${selectedPeriod} days) - ${timestamp}\n\n`;
        content += `Total Sales: ${periodSales.length}\n`;
        content += `Total Revenue: $${totalRevenue.toFixed(2)}\n`;
        content += `Average Order Value: $${averageOrderValue.toFixed(2)}\n\n`;
        content += 'Sales Details:\n';
        content += 'Date\tCustomer\tItems\tTotal\n';
        periodSales.forEach(sale => {
          content += `${new Date(sale.createdAt).toLocaleDateString()}\t${sale.customerName}\t${sale.items.length}\t$${sale.total.toFixed(2)}\n`;
        });
        break;
      
      case 'inventory':
        content = `Inventory Report - ${timestamp}\n\n`;
        content += `Total Medicines: ${medicines.length}\n`;
        content += `Total Inventory Value: $${totalInventoryValue.toFixed(2)}\n`;
        content += `Low Stock Items: ${lowStockMedicines.length}\n`;
        content += `Expiring Soon: ${expiringMedicines.length}\n`;
        content += `Expired Items: ${expiredMedicines.length}\n\n`;
        content += 'Medicine Details:\n';
        content += 'Name\tCategory\tStock\tPrice\tExpiry\tStatus\n';
        medicines.forEach(med => {
          const status = med.quantity <= med.reorderLevel ? 'Low Stock' : 
                        new Date(med.expiryDate) < new Date() ? 'Expired' :
                        new Date(med.expiryDate) <= new Date(Date.now() + 30*24*60*60*1000) ? 'Expiring' : 'Good';
          content += `${med.name}\t${med.category}\t${med.quantity}\t$${med.sellingPrice}\t${med.expiryDate}\t${status}\n`;
        });
        break;

      case 'top-selling':
        content = `Top Selling Medicines (Last ${selectedPeriod} days) - ${timestamp}\n\n`;
        content += 'Rank\tMedicine\tQuantity Sold\tRevenue\n';
        topSellingMedicines.forEach((med, index) => {
          const revenue = periodSales.reduce((sum, sale) => {
            const item = sale.items.find(item => item.medicineId === med.id);
            return sum + (item ? item.total : 0);
          }, 0);
          content += `${index + 1}\t${med.name}\t${med.soldQuantity}\t$${revenue.toFixed(2)}\n`;
        });
        break;
    }

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type}-report-${timestamp}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
          <div className="flex space-x-3">
            <div className="flex items-center">
              <Filter className="h-5 w-5 text-gray-400 mr-2" />
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
                <option value="365">Last year</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 rounded-xl text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total Revenue</p>
              <p className="text-2xl font-bold">${totalRevenue.toFixed(2)}</p>
              <p className="text-blue-100 text-sm">Last {selectedPeriod} days</p>
            </div>
            <DollarSign className="h-8 w-8 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 p-6 rounded-xl text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Total Sales</p>
              <p className="text-2xl font-bold">{periodSales.length}</p>
              <p className="text-green-100 text-sm">Last {selectedPeriod} days</p>
            </div>
            <BarChart3 className="h-8 w-8 text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-6 rounded-xl text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Avg Order Value</p>
              <p className="text-2xl font-bold">${averageOrderValue.toFixed(2)}</p>
              <p className="text-purple-100 text-sm">Per transaction</p>
            </div>
            <TrendingUp className="h-8 w-8 text-purple-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6 rounded-xl text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-medium">Inventory Value</p>
              <p className="text-2xl font-bold">${totalInventoryValue.toFixed(2)}</p>
              <p className="text-orange-100 text-sm">Current stock</p>
            </div>
            <Package className="h-8 w-8 text-orange-200" />
          </div>
        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Selling Medicines */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">Top Selling Medicines</h2>
            <button
              onClick={() => exportReport('top-selling')}
              className="text-blue-600 hover:text-blue-800 flex items-center text-sm"
            >
              <Download className="h-4 w-4 mr-1" />
              Export
            </button>
          </div>
          <div className="p-4">
            {topSellingMedicines.length > 0 ? (
              <div className="space-y-3">
                {topSellingMedicines.slice(0, 8).map((medicine, index) => (
                  <div key={medicine.id} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full text-xs flex items-center justify-center font-medium mr-3">
                        {index + 1}
                      </span>
                      <div>
                        <p className="font-medium text-gray-900">{medicine.name}</p>
                        <p className="text-sm text-gray-500">{medicine.category}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">{medicine.soldQuantity} units</p>
                      <p className="text-sm text-gray-500">${medicine.sellingPrice}/unit</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No sales data available</p>
            )}
          </div>
        </div>

        {/* Inventory Alerts */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">Inventory Alerts</h2>
            <button
              onClick={() => exportReport('inventory')}
              className="text-blue-600 hover:text-blue-800 flex items-center text-sm"
            >
              <Download className="h-4 w-4 mr-1" />
              Export
            </button>
          </div>
          <div className="p-4 space-y-4">
            {/* Low Stock */}
            <div>
              <h3 className="text-sm font-medium text-orange-600 mb-2">Low Stock ({lowStockMedicines.length})</h3>
              <div className="space-y-2">
                {lowStockMedicines.slice(0, 3).map(medicine => (
                  <div key={`low-${medicine.id}`} className="flex justify-between items-center p-2 bg-orange-50 rounded">
                    <span className="text-sm">{medicine.name}</span>
                    <span className="text-sm font-medium text-orange-600">{medicine.quantity} left</span>
                  </div>
                ))}
                {lowStockMedicines.length > 3 && (
                  <p className="text-xs text-gray-500">and {lowStockMedicines.length - 3} more...</p>
                )}
              </div>
            </div>

            {/* Expiring Soon */}
            <div>
              <h3 className="text-sm font-medium text-yellow-600 mb-2">Expiring Soon ({expiringMedicines.length})</h3>
              <div className="space-y-2">
                {expiringMedicines.slice(0, 3).map(medicine => (
                  <div key={`expiring-${medicine.id}`} className="flex justify-between items-center p-2 bg-yellow-50 rounded">
                    <span className="text-sm">{medicine.name}</span>
                    <span className="text-sm font-medium text-yellow-600">
                      {new Date(medicine.expiryDate).toLocaleDateString()}
                    </span>
                  </div>
                ))}
                {expiringMedicines.length > 3 && (
                  <p className="text-xs text-gray-500">and {expiringMedicines.length - 3} more...</p>
                )}
              </div>
            </div>

            {/* Expired */}
            <div>
              <h3 className="text-sm font-medium text-red-600 mb-2">Expired ({expiredMedicines.length})</h3>
              <div className="space-y-2">
                {expiredMedicines.slice(0, 3).map(medicine => (
                  <div key={`expired-${medicine.id}`} className="flex justify-between items-center p-2 bg-red-50 rounded">
                    <span className="text-sm">{medicine.name}</span>
                    <span className="text-sm font-medium text-red-600">
                      {new Date(medicine.expiryDate).toLocaleDateString()}
                    </span>
                  </div>
                ))}
                {expiredMedicines.length > 3 && (
                  <p className="text-xs text-gray-500">and {expiredMedicines.length - 3} more...</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sales Summary */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">Recent Sales</h2>
            <button
              onClick={() => exportReport('sales')}
              className="text-blue-600 hover:text-blue-800 flex items-center text-sm"
            >
              <Download className="h-4 w-4 mr-1" />
              Export
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left py-2 px-4 font-medium text-gray-600">Date</th>
                  <th className="text-left py-2 px-4 font-medium text-gray-600">Customer</th>
                  <th className="text-left py-2 px-4 font-medium text-gray-600">Items</th>
                  <th className="text-left py-2 px-4 font-medium text-gray-600">Payment</th>
                  <th className="text-right py-2 px-4 font-medium text-gray-600">Total</th>
                </tr>
              </thead>
              <tbody>
                {periodSales.slice(0, 10).map(sale => (
                  <tr key={sale.id} className="border-b border-gray-100">
                    <td className="py-2 px-4">
                      {new Date(sale.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-2 px-4">{sale.customerName}</td>
                    <td className="py-2 px-4">{sale.items.length} items</td>
                    <td className="py-2 px-4">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                        {sale.paymentMethod.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-2 px-4 text-right font-medium">
                      ${sale.total.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {periodSales.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No sales data available for the selected period
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};