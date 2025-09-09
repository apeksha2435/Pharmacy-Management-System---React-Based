import { useState, useEffect } from 'react';
import { Medicine, Customer, Supplier, Sale, Alert, User, Prescription, Order } from '../types';
import { StorageService } from '../utils/storage';
import { sampleMedicines, sampleCustomers, sampleSuppliers } from '../utils/sampleData';
import { AuthService } from '../utils/auth';

export const usePharmacyData = () => {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    AuthService.initializeUsers();
    initializeData();
    generateAlerts();
  }, []);

  const initializeData = () => {
    let storedMedicines = StorageService.getMedicines();
    let storedCustomers = StorageService.getCustomers();
    let storedSuppliers = StorageService.getSuppliers();
    const storedSales = StorageService.getSales();
    const storedUsers = AuthService.getAllUsers();
    const storedPrescriptions = getPrescriptions();
    const storedOrders = getOrders();

    // Initialize with sample data if storage is empty
    if (storedMedicines.length === 0) {
      StorageService.setMedicines(sampleMedicines);
      storedMedicines = sampleMedicines;
    }
    if (storedCustomers.length === 0) {
      StorageService.setCustomers(sampleCustomers);
      storedCustomers = sampleCustomers;
    }
    if (storedSuppliers.length === 0) {
      StorageService.setSuppliers(sampleSuppliers);
      storedSuppliers = sampleSuppliers;
    }

    setMedicines(storedMedicines);
    setCustomers(storedCustomers);
    setSuppliers(storedSuppliers);
    setSales(storedSales);
    setUsers(storedUsers);
    setPrescriptions(storedPrescriptions);
    setOrders(storedOrders);
  };

  // Prescription management
  const getPrescriptions = (): Prescription[] => {
    try {
      const data = localStorage.getItem('pharmacy_prescriptions');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error reading prescriptions:', error);
      return [];
    }
  };

  const savePrescriptions = (prescriptions: Prescription[]) => {
    try {
      localStorage.setItem('pharmacy_prescriptions', JSON.stringify(prescriptions));
    } catch (error) {
      console.error('Error saving prescriptions:', error);
    }
  };

  const addPrescription = (prescription: Omit<Prescription, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newPrescription: Prescription = {
      ...prescription,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updatedPrescriptions = [...prescriptions, newPrescription];
    setPrescriptions(updatedPrescriptions);
    savePrescriptions(updatedPrescriptions);
  };

  const updatePrescription = (id: string, updates: Partial<Prescription>) => {
    const updatedPrescriptions = prescriptions.map(prescription =>
      prescription.id === id
        ? { ...prescription, ...updates, updatedAt: new Date().toISOString() }
        : prescription
    );
    setPrescriptions(updatedPrescriptions);
    savePrescriptions(updatedPrescriptions);
  };

  // Order management
  const getOrders = (): Order[] => {
    try {
      const data = localStorage.getItem('pharmacy_orders');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error reading orders:', error);
      return [];
    }
  };

  const saveOrders = (orders: Order[]) => {
    try {
      localStorage.setItem('pharmacy_orders', JSON.stringify(orders));
    } catch (error) {
      console.error('Error saving orders:', error);
    }
  };

  const addOrder = (order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newOrder: Order = {
      ...order,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updatedOrders = [...orders, newOrder];
    setOrders(updatedOrders);
    saveOrders(updatedOrders);
    return newOrder;
  };

  const updateOrder = (id: string, updates: Partial<Order>) => {
    const updatedOrders = orders.map(order =>
      order.id === id
        ? { ...order, ...updates, updatedAt: new Date().toISOString() }
        : order
    );
    setOrders(updatedOrders);
    saveOrders(updatedOrders);
  };

  // User management
  const refreshUsers = () => {
    setUsers(AuthService.getAllUsers());
  };

  const generateAlerts = () => {
    const storedMedicines = StorageService.getMedicines();
    const newAlerts: Alert[] = [];
    const today = new Date();
    const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

    storedMedicines.forEach(medicine => {
      const expiryDate = new Date(medicine.expiryDate);
      
      // Check for expired medicines
      if (expiryDate < today) {
        newAlerts.push({
          id: `exp-${medicine.id}`,
          type: 'expired',
          message: `${medicine.name} has expired on ${medicine.expiryDate}`,
          medicineId: medicine.id,
          medicineName: medicine.name,
          createdAt: new Date().toISOString(),
        });
      }
      
      // Check for medicines expiring soon
      else if (expiryDate <= thirtyDaysFromNow) {
        newAlerts.push({
          id: `exp-soon-${medicine.id}`,
          type: 'expiring-soon',
          message: `${medicine.name} expires on ${medicine.expiryDate}`,
          medicineId: medicine.id,
          medicineName: medicine.name,
          createdAt: new Date().toISOString(),
        });
      }

      // Check for low stock
      if (medicine.quantity <= medicine.reorderLevel) {
        newAlerts.push({
          id: `low-stock-${medicine.id}`,
          type: 'low-stock',
          message: `${medicine.name} is running low (${medicine.quantity} units remaining)`,
          medicineId: medicine.id,
          medicineName: medicine.name,
          createdAt: new Date().toISOString(),
        });
      }
    });

    StorageService.setAlerts(newAlerts);
    setAlerts(newAlerts);
  };

  // CRUD operations for medicines
  const addMedicine = (medicine: Omit<Medicine, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newMedicine: Medicine = {
      ...medicine,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updatedMedicines = [...medicines, newMedicine];
    setMedicines(updatedMedicines);
    StorageService.setMedicines(updatedMedicines);
    generateAlerts();
  };

  const updateMedicine = (id: string, updates: Partial<Medicine>) => {
    const updatedMedicines = medicines.map(medicine =>
      medicine.id === id
        ? { ...medicine, ...updates, updatedAt: new Date().toISOString() }
        : medicine
    );
    setMedicines(updatedMedicines);
    StorageService.setMedicines(updatedMedicines);
    generateAlerts();
  };

  const deleteMedicine = (id: string) => {
    const updatedMedicines = medicines.filter(medicine => medicine.id !== id);
    setMedicines(updatedMedicines);
    StorageService.setMedicines(updatedMedicines);
    generateAlerts();
  };

  // CRUD operations for customers
  const addCustomer = (customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newCustomer: Customer = {
      ...customer,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updatedCustomers = [...customers, newCustomer];
    setCustomers(updatedCustomers);
    StorageService.setCustomers(updatedCustomers);
  };

  const updateCustomer = (id: string, updates: Partial<Customer>) => {
    const updatedCustomers = customers.map(customer =>
      customer.id === id
        ? { ...customer, ...updates, updatedAt: new Date().toISOString() }
        : customer
    );
    setCustomers(updatedCustomers);
    StorageService.setCustomers(updatedCustomers);
  };

  const deleteCustomer = (id: string) => {
    const updatedCustomers = customers.filter(customer => customer.id !== id);
    setCustomers(updatedCustomers);
    StorageService.setCustomers(updatedCustomers);
  };

  // CRUD operations for suppliers
  const addSupplier = (supplier: Omit<Supplier, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newSupplier: Supplier = {
      ...supplier,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updatedSuppliers = [...suppliers, newSupplier];
    setSuppliers(updatedSuppliers);
    StorageService.setSuppliers(updatedSuppliers);
  };

  const updateSupplier = (id: string, updates: Partial<Supplier>) => {
    const updatedSuppliers = suppliers.map(supplier =>
      supplier.id === id
        ? { ...supplier, ...updates, updatedAt: new Date().toISOString() }
        : supplier
    );
    setSuppliers(updatedSuppliers);
    StorageService.setSuppliers(updatedSuppliers);
  };

  const deleteSupplier = (id: string) => {
    const updatedSuppliers = suppliers.filter(supplier => supplier.id !== id);
    setSuppliers(updatedSuppliers);
    StorageService.setSuppliers(updatedSuppliers);
  };

  // Sales operations
  const addSale = (sale: Omit<Sale, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newSale: Sale = {
      ...sale,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Update medicine quantities
    const updatedMedicines = medicines.map(medicine => {
      const saleItem = sale.items.find(item => item.medicineId === medicine.id);
      if (saleItem) {
        return {
          ...medicine,
          quantity: medicine.quantity - saleItem.quantity,
          updatedAt: new Date().toISOString(),
        };
      }
      return medicine;
    });

    const updatedSales = [...sales, newSale];
    setSales(updatedSales);
    setMedicines(updatedMedicines);
    StorageService.setSales(updatedSales);
    StorageService.setMedicines(updatedMedicines);
    generateAlerts();

    return newSale;
  };

  return {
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
    generateAlerts,
  };
};