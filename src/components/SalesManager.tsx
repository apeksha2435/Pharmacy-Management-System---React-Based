import React, { useState } from 'react';
import {
  Plus,
  Search,
  ShoppingCart,
  User,
  Calendar,
  DollarSign,
  FileText,
  Trash2,
  Download,
} from 'lucide-react';
import { Medicine, Customer, Sale, SaleItem } from '../types';

interface SalesManagerProps {
  medicines: Medicine[];
  customers: Customer[];
  sales: Sale[];
  onAddSale: (sale: Omit<Sale, 'id' | 'createdAt' | 'updatedAt'>) => Sale;
}

export const SalesManager: React.FC<SalesManagerProps> = ({
  medicines,
  customers,
  sales,
  onAddSale,
}) => {
  const [activeTab, setActiveTab] = useState<'new-sale' | 'sales-history'>('new-sale');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [cartItems, setCartItems] = useState<SaleItem[]>([]);
  const [prescriptionNumber, setPrescriptionNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'upi'>('cash');
  const [discount, setDiscount] = useState(0);

  const filteredMedicines = medicines.filter(medicine =>
    medicine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    medicine.genericName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredSales = sales.filter(sale =>
    sale.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sale.id.includes(searchTerm)
  );

  const addToCart = (medicine: Medicine, quantity: number) => {
    const existingItemIndex = cartItems.findIndex(item => item.medicineId === medicine.id);
    
    if (existingItemIndex >= 0) {
      const updatedItems = [...cartItems];
      updatedItems[existingItemIndex].quantity += quantity;
      updatedItems[existingItemIndex].total = updatedItems[existingItemIndex].quantity * medicine.sellingPrice;
      setCartItems(updatedItems);
    } else {
      const newItem: SaleItem = {
        medicineId: medicine.id,
        medicineName: medicine.name,
        quantity: quantity,
        unitPrice: medicine.sellingPrice,
        total: quantity * medicine.sellingPrice,
      };
      setCartItems([...cartItems, newItem]);
    }
  };

  const removeFromCart = (medicineId: string) => {
    setCartItems(cartItems.filter(item => item.medicineId !== medicineId));
  };

  const updateCartQuantity = (medicineId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(medicineId);
      return;
    }
    
    const updatedItems = cartItems.map(item =>
      item.medicineId === medicineId
        ? { ...item, quantity, total: quantity * item.unitPrice }
        : item
    );
    setCartItems(updatedItems);
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.total, 0);
  const tax = subtotal * 0.18; // 18% GST
  const total = subtotal - discount + tax;

  const handleCheckout = () => {
    if (!selectedCustomer || cartItems.length === 0) return;

    const sale = onAddSale({
      customerId: selectedCustomer.id,
      customerName: selectedCustomer.name,
      items: cartItems,
      subtotal,
      discount,
      tax,
      total,
      paymentMethod,
      prescriptionNumber: prescriptionNumber || undefined,
    });

    // Reset form
    setSelectedCustomer(null);
    setCartItems([]);
    setPrescriptionNumber('');
    setDiscount(0);
    
    // Generate and download invoice
    generateInvoice(sale);
  };

  const generateInvoice = (sale: Sale) => {
    const invoiceContent = `
PHARMACY MANAGEMENT SYSTEM - INVOICE

Invoice #: ${sale.id}
Date: ${new Date(sale.createdAt).toLocaleDateString()}
Customer: ${sale.customerName}
${sale.prescriptionNumber ? `Prescription #: ${sale.prescriptionNumber}` : ''}

ITEMS:
${sale.items.map(item => 
  `${item.medicineName} - Qty: ${item.quantity} - Price: $${item.unitPrice} - Total: $${item.total.toFixed(2)}`
).join('\n')}

Subtotal: $${sale.subtotal.toFixed(2)}
Discount: $${sale.discount.toFixed(2)}
Tax (18%): $${sale.tax.toFixed(2)}
TOTAL: $${sale.total.toFixed(2)}

Payment Method: ${sale.paymentMethod.toUpperCase()}

Thank you for your business!
    `;

    const blob = new Blob([invoiceContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${sale.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Sales Management</h1>
        
        {/* Tab Navigation */}
        <div className="flex space-x-4 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('new-sale')}
            className={`pb-2 px-1 ${
              activeTab === 'new-sale'
                ? 'border-b-2 border-blue-600 text-blue-600 font-medium'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            New Sale
          </button>
          <button
            onClick={() => setActiveTab('sales-history')}
            className={`pb-2 px-1 ${
              activeTab === 'sales-history'
                ? 'border-b-2 border-blue-600 text-blue-600 font-medium'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Sales History
          </button>
        </div>
      </div>

      {activeTab === 'new-sale' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Medicine Selection */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Select Medicines</h2>
              <div className="mt-3 relative">
                <Search className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search medicines..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div className="p-4 max-h-96 overflow-y-auto">
              <div className="space-y-2">
                {filteredMedicines.map((medicine) => (
                  <div key={medicine.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{medicine.name}</h3>
                      <p className="text-sm text-gray-500">{medicine.genericName}</p>
                      <p className="text-sm text-blue-600 font-medium">${medicine.sellingPrice}</p>
                      {medicine.prescriptionRequired && (
                        <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">Rx Required</span>
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-500">Stock: {medicine.quantity}</span>
                      <button
                        onClick={() => addToCart(medicine, 1)}
                        disabled={medicine.quantity === 0}
                        className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 disabled:bg-gray-300"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Cart and Checkout */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <ShoppingCart className="h-5 w-5 mr-2" />
                Cart ({cartItems.length})
              </h2>
            </div>

            <div className="p-4">
              {/* Customer Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Customer</label>
                <select
                  value={selectedCustomer?.id || ''}
                  onChange={(e) => {
                    const customer = customers.find(c => c.id === e.target.value);
                    setSelectedCustomer(customer || null);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select customer</option>
                  {customers.map(customer => (
                    <option key={customer.id} value={customer.id}>{customer.name}</option>
                  ))}
                </select>
              </div>

              {/* Prescription Number */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Prescription Number (Optional)</label>
                <input
                  type="text"
                  value={prescriptionNumber}
                  onChange={(e) => setPrescriptionNumber(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Cart Items */}
              <div className="mb-4 max-h-48 overflow-y-auto">
                {cartItems.map((item) => (
                  <div key={item.medicineId} className="flex items-center justify-between p-2 border-b border-gray-100">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{item.medicineName}</p>
                      <p className="text-xs text-gray-500">${item.unitPrice} each</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateCartQuantity(item.medicineId, parseInt(e.target.value) || 0)}
                        className="w-16 px-2 py-1 border border-gray-300 rounded text-center"
                      />
                      <button
                        onClick={() => removeFromCart(item.medicineId)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {cartItems.length === 0 && (
                  <p className="text-gray-500 text-sm text-center py-4">No items in cart</p>
                )}
              </div>

              {/* Discount and Payment */}
              {cartItems.length > 0 && (
                <>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Discount ($)</label>
                    <input
                      type="number"
                      min="0"
                      max={subtotal}
                      step="0.01"
                      value={discount}
                      onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as 'cash' | 'card' | 'upi')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="cash">Cash</option>
                      <option value="card">Card</option>
                      <option value="upi">UPI</option>
                    </select>
                  </div>

                  {/* Total Summary */}
                  <div className="border-t border-gray-200 pt-4 mb-4">
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Subtotal:</span>
                        <span>${subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Discount:</span>
                        <span>-${discount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tax (18%):</span>
                        <span>${tax.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-semibold text-lg border-t border-gray-200 pt-2">
                        <span>Total:</span>
                        <span>${total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleCheckout}
                    disabled={!selectedCustomer}
                    className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-300 flex items-center justify-center"
                  >
                    <DollarSign className="h-5 w-5 mr-2" />
                    Complete Sale
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'sales-history' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-900">Sales History</h2>
              <div className="relative">
                <Search className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search sales..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Invoice #</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Date</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Customer</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Items</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Payment</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-600">Total</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSales.map((sale) => (
                  <tr key={sale.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-4">
                      <div className="flex items-center">
                        <FileText className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="font-medium">#{sale.id.slice(-6)}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                        <span>{new Date(sale.createdAt).toLocaleDateString()}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center">
                        <User className="h-4 w-4 text-gray-400 mr-2" />
                        <span>{sale.customerName}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span>{sale.items.length} items</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                        {sale.paymentMethod.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right font-medium">
                      ${sale.total.toFixed(2)}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <button
                        onClick={() => generateInvoice(sale)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                        title="Download Invoice"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredSales.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No sales records found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};