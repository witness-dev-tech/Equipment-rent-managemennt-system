import React, { useState, useEffect } from 'react';
import { 
  FileEdit, 
  Trash2, 
  PlusCircle, 
  History, 
  DollarSign, 
  Calendar, 
  User, 
  Layers 
} from 'lucide-react';
import API from '../api/axiosConfig';

const Rentals = () => {
  const [rentals, setRentals] = useState([]);
  const [clients, setClients] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // 1. Core structural form map aligned with MySQL payload expectations
  const [formData, setFormData] = useState({
    rentalId: '', 
    startDate: '', 
    endDate: '', 
    totalCost: '', 
    depositPaid: '', 
    status: 'Active', 
    client_table_id: '', 
    equipment_table_id: '' 
  });

  const fetchData = async () => {
    try {
      const [rRes, cRes, eRes] = await Promise.all([
        API.get('/rentals'), 
        API.get('/clients'), 
        API.get('/equipment')
      ]);
      setRentals(rRes.data);
      setClients(cRes.data);
      setEquipment(eRes.data);
    } catch (err) { 
      console.error('Error fetching system data layers:', err); 
    }
  };

  useEffect(() => { 
    fetchData(); 
  }, []);

  // 2. Intercepts customer choice and can support dynamic calculation lookups
  const handleSelectClient = (e) => {
    const selectedClientId = e.target.value;
    setFormData(prev => ({
      ...prev,
      client_table_id: selectedClientId 
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEditing) {
        await API.put(`/rentals/${currentId}`, formData);
      } else {
        await API.post('/rentals', formData);
      }
      resetForm();
      await fetchData();
    } catch (err) { 
      const errMsg = err.response?.data?.message || err.message;
      alert('Error saving rental record: ' + errMsg); 
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (r) => {
    setIsEditing(true);
    const databaseId = r.id || r._id;
    setCurrentId(databaseId);
    
    // 3. Fallbacks extract database schema values cleanly regardless of engine type
    setFormData({
      rentalId: r.rental_id || r.rentalId,
      startDate: r.start_date ? r.start_date.split('T')[0] : r.startDate?.split('T')[0] || '',
      endDate: r.end_date ? r.end_date.split('T')[0] : r.endDate?.split('T')[0] || '',
      totalCost: r.total_cost !== undefined ? r.total_cost : r.totalCost,
      depositPaid: r.deposit_paid !== undefined ? r.deposit_paid : r.depositPaid,
      status: r.status,
      client_table_id: r.client_table_id || r.clientId?.id || r.clientId?._id || r.clientId || '',
      equipment_table_id: r.equipment_table_id || r.equipmentId?.id || r.equipmentId?._id || r.equipmentId || ''
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you absolutely sure you want to delete this rental record?')) {
      try { 
        await API.delete(`/rentals/${id}`); 
        await fetchData(); 
      } catch (err) { 
        const errMsg = err.response?.data?.message || err.message;
        alert('Error removing rental asset: ' + errMsg); 
      }
    }
  };

  const resetForm = () => {
    setFormData({ 
      rentalId: '', startDate: '', endDate: '', totalCost: '', depositPaid: '', status: 'Active', 
      client_table_id: '', equipment_table_id: '' 
    });
    setIsEditing(false);
    setCurrentId(null);
  };

  const getStatusBadgeClass = (status) => {
    const base = "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ";
    switch (status) {
      case 'Returned': return base + "bg-green-50 text-green-700 border-green-200";
      case 'Overdue': return base + "bg-red-50 text-red-700 border-red-200";
      case 'Cancelled': return base + "bg-gray-50 text-gray-700 border-gray-200";
      default: return base + "bg-blue-50 text-blue-700 border-blue-200";
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-6xl space-y-8 animate-fade-in">
      
      {/* Transaction Entry Form */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
        <h2 className="text-xl font-bold mb-6 text-blue-600 flex items-center space-x-2">
          <PlusCircle className="w-5 h-5" />
          <span>{isEditing ? 'Modify Rental Order' : 'New Equipment Lease Order'}</span>
        </h2>
        
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input 
            type="text" placeholder="Rental Contract ID" className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" required
            disabled={isEditing}
            value={formData.rentalId} onChange={(e) => setFormData({...formData, rentalId: e.target.value})} 
          />
          
          {/* Client Dropdown Form Input */}
          <select 
            className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white transition-all" required
            value={formData.client_table_id} 
            onChange={handleSelectClient}
          >
            <option value="">Assign Customer / Client</option>
            {clients.map(c => (
              <option key={c.id || c._id} value={c.id || c._id}>
                {c.first_name || c.firstName} {c.last_name || c.lastName} {c.company_name ? `(${c.company_name})` : ''}
              </option>
            ))}
          </select>

          {/* Equipment Dropdown Form Input */}
          <select 
            className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white transition-all" required
            value={formData.equipment_table_id} 
            onChange={(e) => setFormData({...formData, equipment_table_id: e.target.value})}
          >
            <option value="">Assign Equipment Asset</option>
            {equipment.map(eq => (
              <option key={eq.id || eq._id} value={eq.id || eq._id}>
                {eq.equipment_name || eq.equipmentName} — {eq.brand}
              </option>
            ))}
          </select>

          <select 
            className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white transition-all" required
            value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})}
          >
            <option value="Active">Active</option>
            <option value="Returned">Returned</option>
            <option value="Overdue">Overdue</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <div className="flex flex-col space-y-1">
            <label className="text-xs font-semibold text-gray-500 flex items-center space-x-1">
              <Calendar className="w-3.5 h-3.5" /> <span>Lease Start Date</span>
            </label>
            <input type="date" className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" required
              value={formData.startDate} onChange={(e) => setFormData({...formData, startDate: e.target.value})} />
          </div>

          <div className="flex flex-col space-y-1">
            <label className="text-xs font-semibold text-gray-500 flex items-center space-x-1">
              <Calendar className="w-3.5 h-3.5" /> <span>Expected Return Date</span>
            </label>
            <input type="date" className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" required
              value={formData.endDate} onChange={(e) => setFormData({...formData, endDate: e.target.value})} />
          </div>

          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 text-xs font-bold">RWF</span>
            <input type="number" placeholder="Total Cost Valuation" className="w-full border border-gray-300 p-2.5 pl-12 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" required
              value={formData.totalCost} onChange={(e) => setFormData({...formData, totalCost: e.target.value})} />
          </div>

          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 text-xs font-bold">RWF</span>
            <input type="number" placeholder="Security Deposit Paid" className="w-full border border-gray-300 p-2.5 pl-12 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" required
              value={formData.depositPaid} onChange={(e) => setFormData({...formData, depositPaid: e.target.value})} />
          </div>

          <div className="md:col-span-2 flex gap-3 pt-2">
            <button 
              type="submit" 
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold p-3 rounded-lg transition-colors shadow-sm cursor-pointer"
            >
              {loading ? 'Processing...' : isEditing ? 'Save Manifest Update' : 'Commit Rental Contract'}
            </button>
            {isEditing && (
              <button type="button" onClick={resetForm} className="bg-gray-100 hover:bg-gray-200 text-gray-600 font-medium px-5 py-3 rounded-lg transition-colors">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Main Ledger Records Table */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
        <h2 className="text-xl font-bold mb-6 text-blue-600 flex items-center space-x-2">
          <History className="w-5 h-5" />
          <span>Active Operations Ledger ({rentals.length})</span>
        </h2>
        
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-700 font-semibold text-sm border-b border-gray-200">
                <th className="p-3">Lease ID</th>
                <th className="p-3">Client / Beneficiary</th>
                <th className="p-3">Assigned Asset</th>
                <th className="p-3">Timeline Duration</th>
                <th className="p-3">Financial Total</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 text-sm divide-y divide-gray-100">
              {rentals.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-gray-400 font-medium">
                    No historic or current lease logs on file.
                  </td>
                </tr>
              ) : (
                rentals.map((r) => {
                  const rowId = r.id || r._id;
                  const rentId = r.rental_id || r.rentalId;
                  const cName = r.client_name || (r.clientId ? `${r.clientId.firstName || ''} ${r.clientId.lastName || ''}` : 'Unknown Client');
                  const eName = r.equipment_name || r.equipmentId?.equipmentName || 'Unknown Asset';
                  const tCost = r.total_cost !== undefined ? r.total_cost : r.totalCost;
                  const sDate = r.start_date || r.startDate;
                  const eDate = r.end_date || r.endDate;

                  return (
                    <tr key={rowId} className="hover:bg-gray-50/70 transition-colors">
                      <td className="p-3 font-semibold text-gray-800">{rentId}</td>
                      <td className="p-3 font-medium text-gray-900">
                        <span className="flex items-center space-x-1.5">
                          <User className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span className="truncate max-w-[160px]">{cName}</span>
                        </span>
                      </td>
                      <td className="p-3">
                        <span className="flex items-center space-x-1.5">
                          <Layers className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span className="truncate max-w-[160px]">{eName}</span>
                        </span>
                      </td>
                      <td className="p-3 text-xs text-gray-500 whitespace-nowrap">
                        {sDate ? new Date(sDate).toLocaleDateString() : '—'} to {eDate ? new Date(eDate).toLocaleDateString() : '—'}
                      </td>
                      <td className="p-3 font-semibold text-gray-900">
                        <span className="inline-flex items-center text-emerald-600">
                          <DollarSign className="w-3 h-3" />
                          <span>{Number(tCost).toLocaleString()} RWF</span>
                        </span>
                      </td>
                      <td className="p-3">
                        <span className={getStatusBadgeClass(r.status)}>
                          {r.status}
                        </span>
                      </td>
                      <td className="p-3 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center space-x-3">
                          <button 
                            onClick={() => handleEdit(r)} 
                            className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50 transition-colors"
                            title="Edit Record"
                          >
                            <FileEdit className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(rowId)} 
                            className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition-colors"
                            title="Delete Record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Rentals;