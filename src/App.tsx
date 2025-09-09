import React, { useState, useEffect } from 'react';
import { LoginPage } from './components/LoginPage';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { MedicineManager } from './components/MedicineManager';
import { CustomerManager } from './components/CustomerManager';
import { SupplierManager } from './components/SupplierManager';
import { SalesManager } from './components/SalesManager';
import { Reports } from './components/Reports';
import { UserManager } from './components/UserManager';
import { PrescriptionManager } from './components/PrescriptionManager';
import { OrderManager } from './components/OrderManager';
import { usePharmacyData } from './hooks/usePharmacyData';
import { AuthService } from './utils/auth';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeView, setActiveView] = useState('dashboard');
  
  const {
    medicines,
    customers,
    suppliers,
    sales,
    alerts,
    users,
    prescriptions,
    orders,
    addMedicine,
    updateMedicine,
    deleteMedicine,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    addSale,
    addPrescription,
    updatePrescription,
    addOrder,
    updateOrder,
    refreshUsers,
  } = usePharmacyData();

  useEffect(() => {
    setIsAuthenticated(AuthService.isAuthenticated());
  }, []);

  const handleLogin = () => {
    setIsAuthenticated(true);
    refreshUsers();
  };

  const handleLogout = () => {
    AuthService.logout();
    setIsAuthenticated(false);
    setActiveView('dashboard');
  };

  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const currentUser = AuthService.getCurrentUser();
  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return (
          <Dashboard
            medicines={medicines}
            customers={customers}
            suppliers={suppliers}
            sales={sales}
            alerts={alerts}
          />
        );
      case 'medicines':
        if (!AuthService.canAccess(['admin', 'pharmacist'])) {
          return <div className="p-6 text-center text-red-600">Access denied</div>;
        }
        return (
          <MedicineManager
            medicines={medicines}
            suppliers={suppliers}
            onAdd={addMedicine}
            onUpdate={updateMedicine}
            onDelete={deleteMedicine}
          />
        );
      case 'customers':
        if (!AuthService.canAccess(['admin', 'pharmacist'])) {
          return <div className="p-6 text-center text-red-600">Access denied</div>;
        }
        return (
          <CustomerManager
            customers={customers}
            onAdd={addCustomer}
            onUpdate={updateCustomer}
            onDelete={deleteCustomer}
          />
        );
      case 'suppliers':
        if (!AuthService.canAccess(['admin', 'pharmacist'])) {
          return <div className="p-6 text-center text-red-600">Access denied</div>;
        }
        return (
          <SupplierManager
            suppliers={suppliers}
            onAdd={addSupplier}
            onUpdate={updateSupplier}
            onDelete={deleteSupplier}
          />
        );
      case 'sales':
        if (!AuthService.canAccess(['admin', 'pharmacist'])) {
          return <div className="p-6 text-center text-red-600">Access denied</div>;
        }
        return (
          <SalesManager
            medicines={medicines}
            customers={customers}
            sales={sales}
            onAddSale={addSale}
          />
        );
      case 'prescriptions':
        if (!AuthService.canAccess(['admin', 'pharmacist', 'doctor'])) {
          return <div className="p-6 text-center text-red-600">Access denied</div>;
        }
        return (
          <PrescriptionManager
            prescriptions={prescriptions}
            users={users}
            onAdd={addPrescription}
            onUpdate={updatePrescription}
          />
        );
      case 'orders':
        if (!AuthService.canAccess(['admin', 'pharmacist', 'customer'])) {
          return <div className="p-6 text-center text-red-600">Access denied</div>;
        }
        return (
          <OrderManager
            orders={orders}
            users={users}
            onUpdate={updateOrder}
          />
        );
      case 'reports':
        if (!AuthService.canAccess(['admin', 'pharmacist'])) {
          return <div className="p-6 text-center text-red-600">Access denied</div>;
        }
        return (
          <Reports
            medicines={medicines}
            sales={sales}
            customers={customers}
            suppliers={suppliers}
          />
        );
      case 'users':
        if (!AuthService.canAccess(['admin'])) {
          return <div className="p-6 text-center text-red-600">Access denied</div>;
        }
        return (
          <UserManager
            users={users}
            onRefresh={refreshUsers}
          />
        );
      default:
        return (
          <Dashboard
            medicines={medicines}
            customers={customers}
            suppliers={suppliers}
            sales={sales}
            alerts={alerts}
          />
        );
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar 
        activeView={activeView} 
        onViewChange={setActiveView}
        onLogout={handleLogout}
      />
      <main className="flex-1 overflow-y-auto">
        {renderActiveView()}
      </main>
    </div>
  );
}

export default App;