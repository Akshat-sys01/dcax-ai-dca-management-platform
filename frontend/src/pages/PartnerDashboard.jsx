import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Table from '../components/Table';
import {
    Briefcase,
    Clock,
    CheckCircle2,
    TrendingUp,
    Shield,
    FileText
} from 'lucide-react';

// KPI Card for Partner Portal
const KPICard = ({ title, value, subtitle, icon: Icon }) => (
    <Card className="flex items-start gap-4" padding="p-5">
        <div>
            <div className="flex items-center gap-2 mb-1">
                <p className="text-sm font-medium text-text-muted">{title}</p>
                {Icon && <Icon size={16} className="text-text-muted" />}
            </div>
            <p className="text-3xl font-bold text-text-primary">{value}</p>
            <p className="text-sm text-text-muted mt-1">{subtitle}</p>
        </div>
    </Card>
);

const PartnerDashboard = () => {
    const navigate = useNavigate();

    // Mock case data
    const caseData = [
        { id: 'ACC78901', client: 'Global Logistics Co.', original: '$5,200.00', balance: '$4,800.00', status: 'Negotiating', dueDate: '2024-07-15', risk: 'Medium' },
        { id: 'ACC78902', client: 'Rapid Transit Inc.', original: '$12,500.00', balance: '$12,500.00', status: 'New', dueDate: '2024-07-20', risk: 'High' },
        { id: 'ACC78903', client: 'Express Parcel Svcs.', original: '$1,800.00', balance: '$0.00', status: 'Closed', dueDate: '2024-06-25', risk: 'Low' },
        { id: 'ACC78904', client: 'Freight Forwarders LLC', original: '$8,900.00', balance: '$8,900.00', status: 'Contacted', dueDate: '2024-07-10', risk: 'Medium' },
        { id: 'ACC78905', client: 'Logistics Solutions Inc.', original: '$3,100.00', balance: '$2,900.00', status: 'Payment Pending', dueDate: '2024-07-01', risk: 'Low' },
    ];

    const columns = [
        { header: 'Account ID', accessor: 'id' },
        { header: 'Client Name', accessor: 'client' },
        { header: 'Original Amt.', accessor: 'original' },
        { header: 'Balance', accessor: 'balance' },
        {
            header: 'Status',
            accessor: 'status',
            render: (value) => {
                const variantMap = {
                    'New': 'new',
                    'Negotiating': 'negotiating',
                    'Contacted': 'contacted',
                    'Closed': 'closed',
                    'Payment Pending': 'paymentPending'
                };
                return <Badge variant={variantMap[value] || 'default'}>{value}</Badge>;
            }
        },
        { header: 'Due Date', accessor: 'dueDate' },
        {
            header: 'AI Risk Score',
            accessor: 'risk',
            render: (value) => {
                const variantMap = { 'High': 'high', 'Medium': 'medium', 'Low': 'low' };
                return <Badge variant={variantMap[value]}>{value}</Badge>;
            }
        },
        {
            header: 'Actions',
            accessor: 'id',
            render: () => (
                <button className="text-sm font-medium text-primary hover:underline">View Details</button>
            )
        }
    ];

    const handleLogout = () => {
        navigate('/');
    };

    return (
        <div className="min-h-screen bg-surface">
            {/* Header */}
            <header className="bg-surface-card border-b border-surface-border px-6 py-4 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-primary">DCAx Enterprise</h1>
                </div>
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="sm">Settings</Button>
                    <Button variant="ghost" size="sm" className="text-accent" onClick={handleLogout}>Logout</Button>
                </div>
            </header>

            {/* Sidebar + Content */}
            <div className="flex">
                {/* Mini Sidebar */}
                <aside className="w-48 bg-surface-card border-r border-surface-border p-4 space-y-2 min-h-[calc(100vh-65px)]">
                    <button className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg text-text-muted hover:bg-gray-100">
                        <FileText size={16} /> Settings
                    </button>
                    <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg text-accent hover:bg-orange-50">
                        <Shield size={16} /> Logout
                    </button>
                </aside>

                {/* Main Content */}
                <main className="flex-1 p-6 space-y-6">
                    {/* Page Title */}
                    <div>
                        <h2 className="text-page-title text-text-primary">DCAx Partner Portal</h2>
                        <p className="text-sm text-text-muted flex items-center gap-1.5 mt-1">
                            <Briefcase size={14} /> External Agency Access (Admin Role)
                        </p>
                    </div>

                    {/* Overview Section */}
                    <div>
                        <h3 className="text-section-title text-text-primary mb-4">Overview</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <KPICard
                                title="Assigned Cases"
                                value="2,105"
                                subtitle="Total cases for the current quarter"
                                icon={Briefcase}
                            />
                            <KPICard
                                title="Cases In Progress"
                                value="876"
                                subtitle="Currently being worked on"
                                icon={Clock}
                            />
                            <KPICard
                                title="Cases Completed"
                                value="1,229"
                                subtitle="Successfully recovered this quarter"
                                icon={CheckCircle2}
                            />
                            <KPICard
                                title="Recovery Rate"
                                value="82.5%"
                                subtitle="Compared to previous quarter"
                                icon={TrendingUp}
                            />
                        </div>
                    </div>

                    {/* Assigned Cases Table */}
                    <Card padding="p-0">
                        <div className="p-5 border-b border-surface-divider">
                            <h3 className="text-section-title text-text-primary">Assigned Cases</h3>
                            <p className="text-sm text-text-muted mt-0.5">Manage and update the status of your assigned collection cases.</p>
                        </div>
                        <div className="p-5 border-b border-surface-divider flex items-center gap-3">
                            <input
                                type="text"
                                placeholder="Search by account or client..."
                                className="flex-1 max-w-sm px-3.5 py-2 border border-surface-border rounded-lg text-sm placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary-500"
                            />
                            <Button variant="outline" size="sm">Filter</Button>
                            <Button variant="outline" size="sm">Sort</Button>
                        </div>
                        <Table columns={columns} data={caseData} />
                    </Card>

                    {/* Bottom Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Performance Score */}
                        <Card padding="p-6">
                            <h3 className="text-section-title text-text-primary mb-1">Performance Score</h3>
                            <p className="text-sm text-text-muted mb-4">Your agency's current recovery and compliance rating.</p>
                            <div className="flex items-center gap-3 mb-3">
                                <Shield size={24} className="text-accent" />
                                <span className="text-4xl font-bold text-text-primary">92%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                                <div className="bg-gradient-to-r from-accent to-primary h-2 rounded-full" style={{ width: '92%' }}></div>
                            </div>
                            <p className="text-sm text-status-success mb-4">Excellent performance, exceeding quarterly targets.</p>
                            <Button variant="outline" size="sm">View Detailed Report</Button>
                        </Card>

                        {/* Audit Log Access */}
                        <Card padding="p-6">
                            <h3 className="text-section-title text-text-primary mb-1">Audit Log Access</h3>
                            <p className="text-sm text-text-muted mb-4">Review all actions taken within the portal.</p>
                            <div className="flex items-center gap-2 mb-4 p-3 bg-green-50 rounded-lg">
                                <CheckCircle2 size={18} className="text-status-success" />
                                <span className="text-sm font-medium text-status-success">Your activity is securely logged.</span>
                            </div>
                            <p className="text-sm text-text-muted mb-4">Full transparency on case updates, document uploads, and notes.</p>
                            <Button variant="outline" size="sm">Access Full Audit Trail</Button>
                        </Card>
                    </div>

                    {/* Footer */}
                    <div className="text-center pt-6 border-t border-surface-divider">
                        <p className="text-xs text-text-muted">&copy; 2026 DCAx Enterprise 2026. All rights reserved.</p>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default PartnerDashboard;
