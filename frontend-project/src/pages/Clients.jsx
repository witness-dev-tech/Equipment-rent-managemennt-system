import React, { useState, useEffect } from 'react';
import { UserPlus, Users, Phone, Building2, MapPin, UserCheck } from 'lucide-react';
import API from '../api/axiosConfig'; // Adjust path if necessary

const Clients = () => {
  const [clients, setClients] = useState([]);
  const [formData, setFormData] = useState({
    clientId: '', firstName: '', lastName: '', companyName: '', telephone: '', address: '', gender: 'Male'
  });
  const [loading, setLoading] = useState(false);

  const fetchClients = async () => {
    try {
      const res = await API.get('/clients');
      setClients(res.data);
    } catch (err) {
      console.error('Error fetching clients:', err);
    }
  };

  useEffect(() => { 
    fetchClients(); 
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post('/clients', formData);
      setFormData({ clientId: '', firstName: '', lastName: '', companyName: '', telephone: '', address: '', gender: 'Male' });
      await fetchClients();
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message;
      alert('Error adding client: ' + errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-6xl space-y-8 animate-fade-in">
      
      {/* Add New Client Card */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
        <h2 className="text-xl font-bold mb-6 text-blue-600 flex items-center space-x-2">
          <UserPlus className="w-5 h-5" />
          <span>Add New Client</span>
        </h2>
        
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <input type="text" placeholder="Client ID" className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" required
              value={formData.clientId} onChange={(e) => setFormData({...formData, clientId: e.target.value})} />
          </div>
          <div className="relative">
            <input type="text" placeholder="First Name" className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" required
              value={formData.firstName} onChange={(e) => setFormData({...formData, firstName: e.target.value})} />
          </div>
          <div className="relative">
            <input type="text" placeholder="Last Name" className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" required
              value={formData.lastName} onChange={(e) => setFormData({...formData, lastName: e.target.value})} />
          </div>
          <div className="relative">
            <input type="text" placeholder="Company Name" className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              value={formData.companyName} onChange={(e) => setFormData({...formData, companyName: e.target.value})} />
          </div>
          <div className="relative">
            <input type="text" placeholder="Telephone" className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" required
              value={formData.telephone} onChange={(e) => setFormData({...formData, telephone: e.target.value})} />
          </div>
          <div className="relative">
            <select className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white transition-all" required
              value={formData.gender} onChange={(e) => setFormData({...formData, gender: e.target.value})}>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>
          <div className="relative md:col-span-2">
            <input type="text" placeholder="Address" className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" required
              value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} />
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="md:col-span-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold p-3 rounded-lg transition-colors flex items-center justify-center space-x-2 shadow-sm cursor-pointer"
          >
            <UserCheck className="w-5 h-5" />
            <span>{loading ? 'Registering...' : 'Register Client'}</span>
          </button>
        </form>
      </div>

      {/* Client List Card */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
        <h2 className="text-xl font-bold mb-6 text-blue-600 flex items-center space-x-2">
          <Users className="w-5 h-5" />
          <span>Client List ({clients.length})</span>
        </h2>
        
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-700 font-semibold text-sm border-b border-gray-200">
                <th className="p-3">ID</th>
                <th className="p-3">Name</th>
                <th className="p-3">Company</th>
                <th className="p-3">Phone</th>
                <th className="p-3">Address</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 text-sm divide-y divide-gray-100">
              {clients.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-gray-400 font-medium">
                    No clients registered yet.
                  </td>
                </tr>
              ) : (
                clients.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="p-3 font-semibold text-gray-800">{c.client_id || c.clientId}</td>
                    <td className="p-3 font-medium text-gray-900">{c.first_name || c.firstName} {c.last_name || c.lastName}</td>
                    <td className="p-3 flex items-center space-x-1.5 pt-4">
                      <Building2 className="w-4 h-4 text-gray-400 shrink-0" />
                      <span>{(c.company_name || c.companyName) || '—'}</span>
                    </td>
                    <td className="p-3">
                      <span className="inline-flex items-center space-x-1">
                        <Phone className="w-3.5 h-3.5 text-gray-400" />
                        <span>{c.telephone}</span>
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="inline-flex items-center space-x-1 max-w-xs truncate">
                        <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="truncate">{c.address}</span>
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Clients;