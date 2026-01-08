import React, { useEffect, useState } from 'react';
import { getCases } from '../api/client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Building, DollarSign, AlertTriangle } from 'lucide-react';

const Dashboard = () => {
    const [stats, setStats] = useState({ totalExposure: 0, activeCases: 0, slaBreaches: 0 });
    const [data, setData] = useState([]);

    useEffect(() => {
        getCases().then(res => {
            const cases = res.data;
            const exposure = cases.reduce((acc, c) => acc + (c.invoice?.amount_due || 0), 0);
            const breaches = cases.filter(c => c.state === 'ESCALATED').length; // Simplified
            setStats({ totalExposure: exposure, activeCases: cases.length, slaBreaches: breaches });

            // Mock chart data
            setData([
                { name: 'New', count: cases.filter(c => c.state === 'NEW').length },
                { name: 'In Progress', count: cases.filter(c => c.state === 'IN_PROGRESS').length },
                { name: 'Paid', count: cases.filter(c => c.state === 'RESOLVED').length }
            ]);
        });
    }, []);

    return (
        <div className="p-6 bg-slate-50 min-h-screen">
            <h1 className="text-3xl font-bold text-slate-800 mb-6">Executive Control Center</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <StatCard
                    title="Total Exposure"
                    value={`$${stats.totalExposure.toLocaleString()}`}
                    icon={<DollarSign className="text-purple-600" />}
                    color="border-purple-600"
                />
                <StatCard
                    title="Active Cases"
                    value={stats.activeCases}
                    icon={<Building className="text-orange-500" />}
                    color="border-orange-500"
                />
                <StatCard
                    title="SLA Alerts"
                    value={stats.slaBreaches}
                    icon={<AlertTriangle className="text-red-500" />}
                    color="border-red-500"
                />
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm">
                <h2 className="text-xl font-semibold mb-4">Case Funnel</h2>
                <BarChart width={600} height={300} data={data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#4f46e5" />
                </BarChart>
            </div>
        </div>
    );
};

const StatCard = ({ title, value, icon, color }) => (
    <div className={`bg-white p-6 rounded-lg shadow-sm border-l-4 ${color} flex items-center justify-between`}>
        <div>
            <p className="text-slate-500 text-sm font-medium">{title}</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
        </div>
        <div className="bg-slate-100 p-3 rounded-full">{icon}</div>
    </div>
);

export default Dashboard;
