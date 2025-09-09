import { Medicine, Customer, Supplier, Sale, Alert } from '../types';

const STORAGE_KEYS = {
  MEDICINES: 'pharmacy_medicines',
  CUSTOMERS: 'pharmacy_customers',
  SUPPLIERS: 'pharmacy_suppliers',
  SALES: 'pharmacy_sales',
  ALERTS: 'pharmacy_alerts',
};

export class StorageService {
  static get<T>(key: string): T[] {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error reading from storage:', error);
      return [];
    }
  }

  static set<T>(key: string, data: T[]): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error('Error writing to storage:', error);
    }
  }

  static getMedicines(): Medicine[] {
    return this.get<Medicine>(STORAGE_KEYS.MEDICINES);
  }

  static setMedicines(medicines: Medicine[]): void {
    this.set(STORAGE_KEYS.MEDICINES, medicines);
  }

  static getCustomers(): Customer[] {
    return this.get<Customer>(STORAGE_KEYS.CUSTOMERS);
  }

  static setCustomers(customers: Customer[]): void {
    this.set(STORAGE_KEYS.CUSTOMERS, customers);
  }

  static getSuppliers(): Supplier[] {
    return this.get<Supplier>(STORAGE_KEYS.SUPPLIERS);
  }

  static setSuppliers(suppliers: Supplier[]): void {
    this.set(STORAGE_KEYS.SUPPLIERS, suppliers);
  }

  static getSales(): Sale[] {
    return this.get<Sale>(STORAGE_KEYS.SALES);
  }

  static setSales(sales: Sale[]): void {
    this.set(STORAGE_KEYS.SALES, sales);
  }

  static getAlerts(): Alert[] {
    return this.get<Alert>(STORAGE_KEYS.ALERTS);
  }

  static setAlerts(alerts: Alert[]): void {
    this.set(STORAGE_KEYS.ALERTS, alerts);
  }
}