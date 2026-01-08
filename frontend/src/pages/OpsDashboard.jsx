import React, { useEffect, useState } from 'react';
import { getCases } from '../api/client';

const OpsDashboard = () => {
    const [cases, setCases] = useState([]);

    useEffect(() => {
        getCases().then(res => setCases(res.data));
    }, []);

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-4">Operations Queue</h1>
            <div className="bg-white rounded-lg shadow border border-slate-200 overflow-hidden">
                <table className="w-full text-left bg-white">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-3 text-sm font-semibold text-slate-700">Case ID</th>
                            <th className="px-6 py-3 text-sm font-semibold text-slate-700">State</th>
                            <th className="px-6 py-3 text-sm font-semibold text-slate-700">Priority</th>
                            <th className="px-6 py-3 text-sm font-semibold text-slate-700">DCA Assigned</th>
                            <th className="px-6 py-3 text-sm font-semibold text-slate-700">Est. Recovery</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {cases.map((c) => (
                            <tr key={c.id} className="hover:bg-slate-50">
                                <td className="px-6 py-4 text-sm font-medium">#{c.id}</td>
                                <td className="px-6 py-4"><span className={`px-2 py-1 rounded text-xs font-bold ${c.state === 'ESCALATED' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>{c.state}</span></td>
                                <td className="px-6 py-4 text-sm">{c.priority}</td>
                                <td className="px-6 py-4 text-sm text-slate-500">{c.dca_id ? `DCA #${c.dca_id}` : 'Pending'}</td>
                                <td className="px-6 py-4 text-sm">{c.predicted_recovery_prob ? `${(c.predicted_recovery_prob * 100).toFixed(0)}%` : '-'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default OpsDashboard;
