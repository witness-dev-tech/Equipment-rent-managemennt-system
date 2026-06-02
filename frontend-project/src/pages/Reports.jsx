import React, { useState, useEffect } from 'react';
import { FileBarChart, Printer, TrendingUp, Briefcase, PiggyBank, Calendar } from 'lucide-react';
import API from '../api/axiosConfig';

const Reports = () => {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRentals = async () => {
      try {
        const res = await API.get('/rentals');
        setRentals(res.data);
      } catch (err) { 
        console.error('Error compiling analytical aggregates:', err); 
      } finally {
        setLoading(false);
      }
    };
    fetchRentals();
  }, []);

  // --- Financial & Operational KPI Aggregates ---
  const totalRevenue = rentals.reduce((acc, curr) => {
    const cost = curr.total_cost !== undefined ? curr.total_cost : curr.totalCost;
    return curr.status !== 'Cancelled' ? acc + Number(cost || 0) : acc;
  }, 0);

  const activeLeasesCount = rentals.filter(r => r.status === 'Active' || r.status === 'Overdue').length;

  const totalPendingDeposits = rentals.reduce((acc, curr) => {
    const cost = curr.total_cost !== undefined ? curr.total_cost : curr.totalCost;
    const deposit = curr.deposit_paid !== undefined ? curr.deposit_paid : curr.depositPaid;
    if (curr.status === 'Active' || curr.status === 'Overdue') {
      const remainingBalance = Number(cost || 0) - Number(deposit || 0);
      return acc + (remainingBalance > 0 ? remainingBalance : 0);
    }
    return acc;
  }, 0);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 max-w-6xl space-y-8 animate-fade-in">
      
      {/* Action Header Block */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
            <FileBarChart className="w-6 h-6 text-blue-600" />
            <span>Management Metrics Engine</span>
          </h1>
          <p className="text-sm text-gray-500">Overview of operational throughput and platform financial ledgers.</p>
        </div>
        <button 
          onClick={handlePrint}
          className="bg-gray-800 hover:bg-gray-900 text-white font-medium px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 text-sm shadow-sm cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Export Document (Print)</span>
        </button>
      </div>

      {/* Analytics KPI Dashboard Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-xl shadow-md border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Gross Booked Revenue</p>
            <p className="text-xl font-bold text-gray-900">{totalRevenue.toLocaleString()} RWF</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-md border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Active Deployments</p>
            <p className="text-xl font-bold text-gray-900">{activeLeasesCount} Live Contracts</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-md border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-amber-50 rounded-lg text-amber-600">
            <PiggyBank className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Outstanding Receivables</p>
            <p className="text-xl font-bold text-gray-900">{totalPendingDeposits.toLocaleString()} RWF</p>
          </div>
        </div>
      </div>

      {/* Printable Comprehensive Audit Ledger */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 print:shadow-none print:border-none">
        <div className="text-center mb-6 hidden print:block">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">ERMS Monthly Operation Manifest</h1>
          <p className="text-sm text-gray-500 mt-1">Generated on {new Date().toLocaleDateString()} — Confidential Internal Use Only</p>
          <div className="mt-4 grid grid-cols-3 gap-2 border border-gray-200 rounded p-2 text-xs">
            <div><strong>Total Realized:</strong> {totalRevenue.toLocaleString()} RWF</div>
            <div><strong>Active Assets Out:</strong> {activeLeasesCount}</div>
            <div><strong>Awaiting Collection:</strong> {totalPendingDeposits.toLocaleString()} RWF</div>
          </div>
        </div>

        <h2 className="text-xl font-bold mb-6 text-blue-600 flex items-center space-x-2 print:hidden">
          <Calendar className="w-5 h-5" />
          <span>Monthly Rental Manifest</span>
        </h2>
        
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-700 font-semibold text-sm border-b border-gray-200 print:bg-gray-100">
                <th className="p-3">Client Identity</th>
                <th className="p-3">Allocated Equipment</th>
                <th className="p-3">Start Date</th>
                <th className="p-3">End Date</th>
                <th className="p-3 text-right">Contract Value</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 text-sm divide-y divide-gray-100">
              {rentals.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-gray-400 font-medium">
                    No matching rental transactional entities populated for this sequence.
                  </td>
                </tr>
              ) : (
                rentals.map((r) => {
                  const databaseId = r.id || r._id;
                  
                  // Maps names cleanly from SQL JOIN responses (first_name + last_name) or raw aliases
                  const cName = r.client_name || 
                                (r.first_name || r.last_name ? `${r.first_name || ''} ${r.last_name || ''}`.trim() : '') ||
                                (r.clientId ? `${r.clientId.firstName || ''} ${r.clientId.lastName || ''}`.trim() : 'Unknown Client');
                  
                  const eName = r.equipment_name || r.equipmentId?.equipmentName || 'Unknown Asset';
                  const tCost = r.total_cost !== undefined ? r.total_cost : r.totalCost;
                  const sDate = r.start_date || r.startDate;
                  const eDate = r.end_date || r.endDate;

                  return (
                    <tr key={databaseId} className="hover:bg-gray-50/70 transition-colors print:hover:bg-transparent">
                      <td className="p-3 font-medium text-gray-900">{cName}</td>
                      <td className="p-3">{eName} {r.brand ? `(${r.brand})` : ''}</td>
                      <td className="p-3 text-gray-500 whitespace-nowrap">{sDate ? new Date(sDate).toLocaleDateString() : '—'}</td>
                      <td className="p-3 text-gray-500 whitespace-nowrap">{eDate ? new Date(eDate).toLocaleDateString() : '—'}</td>
                      <td className="p-3 font-semibold text-gray-900 text-right whitespace-nowrap">
                        {Number(tCost || 0).toLocaleString()} RWF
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

export default Reports;