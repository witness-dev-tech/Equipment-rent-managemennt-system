import React, { useState, useEffect } from 'react';
import { PlusCircle, Wrench, ShieldAlert, DollarSign, Tag, Disc } from 'lucide-react';
import API from '../api/axiosConfig';

const Equipment = () => {
  const [equipment, setEquipment] = useState([]);
  const [formData, setFormData] = useState({
    equipmentId: '', equipmentName: '', brand: '', condition: 'New', dailyRate: ''
  });
  const [loading, setLoading] = useState(false);

  const fetchEquipment = async () => {
    try {
      const res = await API.get('/equipment');
      setEquipment(res.data);
    } catch (err) { 
      console.error('Error fetching equipment:', err); 
    }
  };

  useEffect(() => { 
    fetchEquipment(); 
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post('/equipment', formData);
      setFormData({ equipmentId: '', equipmentName: '', brand: '', condition: 'New', dailyRate: '' });
      await fetchEquipment();
    } catch (err) { 
      const errMsg = err.response?.data?.message || err.message;
      alert('Error adding equipment: ' + errMsg); 
    } finally {
      setLoading(false);
    }
  };

  // Helper helper function to return specific badge styles based on equipment condition
  const getConditionStyle = (condition) => {
    const base = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ";
    switch (condition?.toLowerCase()) {
      case 'new':
        return base + "bg-green-50 text-green-700 border-green-200";
      case 'good':
        return base + "bg-blue-50 text-blue-700 border-blue-200";
      case 'fair':
        return base + "bg-amber-50 text-amber-700 border-amber-200";
      case 'maintenance':
        return base + "bg-red-50 text-red-700 border-red-200";
      default:
        return base + "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-6xl space-y-8 animate-fade-in">
      
      {/* Add New Equipment Section */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
        <h2 className="text-xl font-bold mb-6 text-blue-600 flex items-center space-x-2">
          <PlusCircle className="w-5 h-5" />
          <span>Add New Equipment</span>
        </h2>
        
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input 
            type="text" placeholder="Equipment ID (e.g. EQ-001)" className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" required
            value={formData.equipmentId} onChange={(e) => setFormData({...formData, equipmentId: e.target.value})} 
          />
          <input 
            type="text" placeholder="Equipment Name" className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" required
            value={formData.equipmentName} onChange={(e) => setFormData({...formData, equipmentName: e.target.value})} 
          />
          <input 
            type="text" placeholder="Brand" className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" required
            value={formData.brand} onChange={(e) => setFormData({...formData, brand: e.target.value})} 
          />
          <select 
            className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white transition-all" required
            value={formData.condition} onChange={(e) => setFormData({...formData, condition: e.target.value})}
          >
            <option value="New">New</option>
            <option value="Good">Good</option>
            <option value="Fair">Fair</option>
            <option value="Maintenance">Maintenance</option>
          </select>
          <div className="relative md:col-span-2">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 pointer-events-none text-sm font-semibold">RWF</span>
            <input 
              type="number" placeholder="Daily Rental Rate" className="w-full border border-gray-300 p-2.5 pl-12 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" required
              value={formData.dailyRate} onChange={(e) => setFormData({...formData, dailyRate: e.target.value})} 
            />
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="md:col-span-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold p-3 rounded-lg transition-colors flex items-center justify-center space-x-2 shadow-sm cursor-pointer"
          >
            <Wrench className="w-5 h-5" />
            <span>{loading ? 'Adding Asset...' : 'Add Equipment'}</span>
          </button>
        </form>
      </div>

      {/* Inventory List Section */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
        <h2 className="text-xl font-bold mb-6 text-blue-600 flex items-center space-x-2">
          <Tag className="w-5 h-5" />
          <span>Equipment Fleet Inventory ({equipment.length})</span>
        </h2>
        
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-700 font-semibold text-sm border-b border-gray-200">
                <th className="p-3">Asset ID</th>
                <th className="p-3">Item Details</th>
                <th className="p-3">Brand</th>
                <th className="p-3">Daily Valuation</th>
                <th className="p-3">Condition Status</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 text-sm divide-y divide-gray-100">
              {equipment.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-gray-400 font-medium">
                    No active inventory or machinery logged.
                  </td>
                </tr>
              ) : (
                equipment.map((e) => {
                  // Standardizes snake_case fallback variables directly from MySQL
                  const currentRate = e.daily_rate !== undefined ? e.daily_rate : e.dailyRate;
                  const currentName = e.equipment_name || e.equipmentName;
                  const currentId = e.equipment_id || e.equipmentId;
                  
                  return (
                    <tr key={e.id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="p-3 font-semibold text-gray-800">{currentId}</td>
                      <td className="p-3 font-medium text-gray-900">{currentName}</td>
                      <td className="p-3">{e.brand}</td>
                      <td className="p-3 font-medium text-gray-900">
                        <span className="inline-flex items-center text-blue-600">
                          <DollarSign className="w-3.5 h-3.5 shrink-0" />
                          <span>{Number(currentRate).toLocaleString()} RWF</span>
                        </span>
                      </td>
                      <td className="p-3">
                        <span className={getConditionStyle(e.condition)}>
                          <Disc className="w-2 h-2 mr-1.5 fill-current shrink-0" />
                          {e.condition}
                        </span>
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

export default Equipment;