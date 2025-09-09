import React, { useState } from 'react';
import { Plus, Search, FileText, User, Calendar, CheckCircle, XCircle, Clock, Upload } from 'lucide-react';
import { Prescription, User as UserType } from '../types';
import { AuthService } from '../utils/auth';

interface PrescriptionManagerProps {
  prescriptions: Prescription[];
  users: UserType[];
  onAdd: (prescription: Omit<Prescription, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdate: (id: string, updates: Partial<Prescription>) => void;
}

export const PrescriptionManager: React.FC<PrescriptionManagerProps> = ({
  prescriptions,
  users,
  onAdd,
  onUpdate,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null);
  const [formData, setFormData] = useState({
    patientId: '',
    patientName: '',
    doctorId: '',
    doctorName: '',
    medicines: [{ medicineId: '', medicineName: '', dosage: '', frequency: '', duration: '', quantity: 1 }],
    diagnosis: '',
    notes: '',
    status: 'pending' as Prescription['status'],
  });

  const currentUser = AuthService.getCurrentUser();
  const isDoctor = currentUser?.role === 'doctor';
  const isPharmacist = currentUser?.role === 'pharmacist' || currentUser?.role === 'admin';

  const filteredPrescriptions = prescriptions.filter(prescription => {
    const matchesSearch = prescription.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         prescription.doctorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         prescription.diagnosis.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || prescription.status === statusFilter;
    const matchesUser = !isDoctor || prescription.doctorId === currentUser?.id;
    return matchesSearch && matchesStatus && matchesUser;
  });

  const doctors = users.filter(user => user.role === 'doctor');
  const customers = users.filter(user => user.role === 'customer');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd(formData);
    resetForm();
  };

  const resetForm = () => {
    setShowForm(false);
    setFormData({
      patientId: '',
      patientName: '',
      doctorId: currentUser?.role === 'doctor' ? currentUser.id : '',
      doctorName: currentUser?.role === 'doctor' ? currentUser.fullName : '',
      medicines: [{ medicineId: '', medicineName: '', dosage: '', frequency: '', duration: '', quantity: 1 }],
      diagnosis: '',
      notes: '',
      status: 'pending',
    });
  };

  const addMedicine = () => {
    setFormData({
      ...formData,
      medicines: [...formData.medicines, { medicineId: '', medicineName: '', dosage: '', frequency: '', duration: '', quantity: 1 }]
    });
  };

  const removeMedicine = (index: number) => {
    setFormData({
      ...formData,
      medicines: formData.medicines.filter((_, i) => i !== index)
    });
  };

  const updateMedicine = (index: number, field: string, value: string | number) => {
    const updatedMedicines = [...formData.medicines];
    updatedMedicines[index] = { ...updatedMedicines[index], [field]: value };
    setFormData({ ...formData, medicines: updatedMedicines });
  };

  const updatePrescriptionStatus = (id: string, status: Prescription['status']) => {
    onUpdate(id, { status });
  };

  const getStatusColor = (status: Prescription['status']) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'dispensed': return 'bg-blue-100 text-blue-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: Prescription['status']) => {
    switch (status) {
      case 'pending': return Clock;
      case 'approved': return CheckCircle;
      case 'dispensed': return CheckCircle;
      case 'rejected': return XCircle;
      default: return Clock;
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold text-gray-900">Prescription Management</h1>
          {isDoctor && (
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
            >
              <Plus className="h-5 w-5 mr-2" />
              New Prescription
            </button>
          )}
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search prescriptions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="dispensed">Dispensed</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Prescriptions List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredPrescriptions.map((prescription) => {
          const StatusIcon = getStatusIcon(prescription.status);
          return (
            <div key={prescription.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <FileText className="h-6 w-6 text-blue-600 mr-2" />
                  <span className="font-medium text-gray-900">#{prescription.id.slice(-6)}</span>
                </div>
                <div className="flex items-center">
                  <StatusIcon className="h-4 w-4 mr-1" />
                  <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(prescription.status)}`}>
                    {prescription.status.charAt(0).toUpperCase() + prescription.status.slice(1)}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center text-sm">
                  <User className="h-4 w-4 text-gray-400 mr-2" />
                  <span className="text-gray-600">Patient:</span>
                  <span className="ml-1 font-medium">{prescription.patientName}</span>
                </div>
                <div className="flex items-center text-sm">
                  <User className="h-4 w-4 text-gray-400 mr-2" />
                  <span className="text-gray-600">Doctor:</span>
                  <span className="ml-1 font-medium">{prescription.doctorName}</span>
                </div>
                <div className="flex items-center text-sm">
                  <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                  <span className="text-gray-600">Date:</span>
                  <span className="ml-1">{new Date(prescription.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-sm font-medium text-gray-700 mb-2">Diagnosis:</p>
                <p className="text-sm text-gray-600">{prescription.diagnosis}</p>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-sm font-medium text-gray-700 mb-2">Medicines ({prescription.medicines.length}):</p>
                <div className="space-y-1">
                  {prescription.medicines.slice(0, 2).map((medicine, index) => (
                    <div key={index} className="text-sm text-gray-600">
                      {medicine.medicineName} - {medicine.dosage}
                    </div>
                  ))}
                  {prescription.medicines.length > 2 && (
                    <div className="text-sm text-gray-500">
                      +{prescription.medicines.length - 2} more medicines
                    </div>
                  )}
                </div>
              </div>

              {isPharmacist && prescription.status === 'pending' && (
                <div className="mt-4 pt-4 border-t border-gray-200 flex space-x-2">
                  <button
                    onClick={() => updatePrescriptionStatus(prescription.id, 'approved')}
                    className="flex-1 bg-green-600 text-white py-2 px-3 rounded-lg hover:bg-green-700 text-sm"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => updatePrescriptionStatus(prescription.id, 'rejected')}
                    className="flex-1 bg-red-600 text-white py-2 px-3 rounded-lg hover:bg-red-700 text-sm"
                  >
                    Reject
                  </button>
                </div>
              )}

              {isPharmacist && prescription.status === 'approved' && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => updatePrescriptionStatus(prescription.id, 'dispensed')}
                    className="w-full bg-blue-600 text-white py-2 px-3 rounded-lg hover:bg-blue-700 text-sm"
                  >
                    Mark as Dispensed
                  </button>
                </div>
              )}

              <button
                onClick={() => setSelectedPrescription(prescription)}
                className="mt-4 w-full text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                View Details
              </button>
            </div>
          );
        })}
      </div>

      {filteredPrescriptions.length === 0 && (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No prescriptions found</h3>
          <p className="text-gray-500">
            {isDoctor ? 'Create your first prescription to get started.' : 'No prescriptions match your search criteria.'}
          </p>
        </div>
      )}

      {/* Add Prescription Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold">New Prescription</h2>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Patient*</label>
                  <select
                    required
                    value={formData.patientId}
                    onChange={(e) => {
                      const patient = customers.find(c => c.id === e.target.value);
                      setFormData({
                        ...formData,
                        patientId: e.target.value,
                        patientName: patient?.fullName || ''
                      });
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select patient</option>
                    {customers.map(customer => (
                      <option key={customer.id} value={customer.id}>{customer.fullName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis*</label>
                  <input
                    type="text"
                    required
                    value={formData.diagnosis}
                    onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-4">
                  <label className="block text-sm font-medium text-gray-700">Medicines*</label>
                  <button
                    type="button"
                    onClick={addMedicine}
                    className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                  >
                    Add Medicine
                  </button>
                </div>
                <div className="space-y-4">
                  {formData.medicines.map((medicine, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Medicine Name*</label>
                          <input
                            type="text"
                            required
                            value={medicine.medicineName}
                            onChange={(e) => updateMedicine(index, 'medicineName', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Dosage*</label>
                          <input
                            type="text"
                            required
                            value={medicine.dosage}
                            onChange={(e) => updateMedicine(index, 'dosage', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., 500mg"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Frequency*</label>
                          <input
                            type="text"
                            required
                            value={medicine.frequency}
                            onChange={(e) => updateMedicine(index, 'frequency', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., 3 times daily"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Duration*</label>
                          <input
                            type="text"
                            required
                            value={medicine.duration}
                            onChange={(e) => updateMedicine(index, 'duration', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., 7 days"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Quantity*</label>
                          <input
                            type="number"
                            required
                            min="1"
                            value={medicine.quantity}
                            onChange={(e) => updateMedicine(index, 'quantity', parseInt(e.target.value))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div className="flex items-end">
                          {formData.medicines.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeMedicine(index)}
                              className="w-full bg-red-600 text-white py-2 px-3 rounded-lg hover:bg-red-700"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Additional notes or instructions..."
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Create Prescription
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Prescription Details Modal */}
      {selectedPrescription && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">Prescription Details</h2>
                <button
                  onClick={() => setSelectedPrescription(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Prescription ID</label>
                  <p className="text-gray-900">#{selectedPrescription.id.slice(-8)}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <span className={`inline-block px-2 py-1 text-xs rounded-full ${getStatusColor(selectedPrescription.status)}`}>
                    {selectedPrescription.status.charAt(0).toUpperCase() + selectedPrescription.status.slice(1)}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Patient</label>
                  <p className="text-gray-900">{selectedPrescription.patientName}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Doctor</label>
                  <p className="text-gray-900">{selectedPrescription.doctorName}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Date</label>
                  <p className="text-gray-900">{new Date(selectedPrescription.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Diagnosis</label>
                  <p className="text-gray-900">{selectedPrescription.diagnosis}</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Prescribed Medicines</label>
                <div className="space-y-3">
                  {selectedPrescription.medicines.map((medicine, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-gray-500">Medicine</label>
                          <p className="text-gray-900">{medicine.medicineName}</p>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-500">Dosage</label>
                          <p className="text-gray-900">{medicine.dosage}</p>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-500">Frequency</label>
                          <p className="text-gray-900">{medicine.frequency}</p>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-500">Duration</label>
                          <p className="text-gray-900">{medicine.duration}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {selectedPrescription.notes && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Notes</label>
                  <p className="text-gray-900">{selectedPrescription.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};