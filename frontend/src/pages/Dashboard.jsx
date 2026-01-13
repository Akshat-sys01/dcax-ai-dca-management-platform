import React, { useEffect, useState } from 'react';
import { getCases } from '../api/client';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import {
    DollarSign,
    TrendingUp,
    CheckCircle2,
    Clock,
    AlertTriangle,
    Brain,
    ArrowRight
} from 'lucide-react';
import {
    LineChart, Line, BarChart, Bar, XAxis, YAxis,
    CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

// KPI Card Component
const KPICard = ({ title, value, subtitle, icon: Icon, trend, link }) => (
    <Card className="flex flex-col" padding="p-5">
        <div className="flex items-start justify-between mb-2">
            <p className="text-sm font-medium text-text-muted">{title}</p>
            {Icon && <Icon size={18} className="text-text-muted" />}
        </div>
        <p className="text-2xl font-bold text-text-primary">{value}</p>
        <p className={`text-sm mt-1 ${trend?.includes('+') ? 'text-status-success' : trend?.includes('-') ? 'text-status-danger' : 'text-text-muted'}`}>
            {subtitle}
        </p>
        {link && (
            <a href="#" className="text-sm font-medium text-primary mt-2 hover:underline">{link}</a>
        )}
    </Card>
);

// Overdue Bucket Row
const OverdueBucketRow = ({ label, amount }) => (
    <div className="flex items-center justify-between py-3 border-b border-surface-divider last:border-b-0">
        <span className="text-sm text-text-secondary">{label}</span>
        <span className="text-sm font-semibold text-text-primary">${amount}</span>
    </div>
);

// Alert Item
const AlertItem = ({ icon: Icon, text, time, variant = 'default' }) => (
    <div className="flex items-start gap-3 py-3 border-b border-surface-divider last:border-b-0">
        <Icon size={16} className={variant === 'danger' ? 'text-accent mt-0.5' : 'text-text-muted mt-0.5'} />
        <div className="flex-1 min-w-0">
            <p className={`text-sm ${variant === 'danger' ? 'text-accent' : 'text-text-secondary'}`}>{text}</p>
        </div>
        <span className="text-xs text-text-muted whitespace-nowrap">{time}</span>
    </div>
);

// Activity Item
const ActivityItem = ({ icon: Icon, text, time }) => (
    <div className="flex items-start gap-3 py-3 border-b border-surface-divider last:border-b-0">
        <Icon size={16} className="text-text-muted mt-0.5" />
        <div className="flex-1 min-w-0">
            <p className="text-sm text-text-secondary">{text}</p>
        </div>
        <span className="text-xs text-text-muted whitespace-nowrap">{time}</span>
    </div>
);

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalExposure: 1200000,
        recoveryRate: 72,
        slaCompliance: 95,
        casesInProgress: 1245
    });

    // Mock recovery trend data
    const recoveryTrendData = [
        { month: 'Jan', recovered: 95, target: 110 },
        { month: 'Feb', recovered: 130, target: 120 },
        { month: 'Mar', recovered: 110, target: 130 },
        { month: 'Apr', recovered: 160, target: 140 },
        { month: 'May', recovered: 180, target: 150 },
        { month: 'Jun', recovered: 175, target: 160 },
    ];

    // Mock DCA performance data
    const dcaPerformanceData = [
        { name: 'DCA Alpha', active: 220, underperforming: 45 },
        { name: 'DCA Beta', active: 180, underperforming: 60 },
        { name: 'DCA Gamma', active: 280, underperforming: 30 },
        { name: 'DCA Delta', active: 150, underperforming: 55 },
    ];

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <h1 className="text-page-title text-text-primary">Executive Control Dashboard</h1>

            <div className="grid grid-cols-12 gap-6">
                {/* Main Content - Left Side */}
                <div className="col-span-12 lg:col-span-8 space-y-6">
                    {/* KPI Row */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <KPICard
                            title="Total Outstanding Receivables"
                            value="$1.2M"
                            subtitle="+5% vs Last Month"
                            icon={DollarSign}
                        />
                        <KPICard
                            title="Recovery Rate (YTD)"
                            value="72%"
                            subtitle="+3% vs Last Year"
                            icon={TrendingUp}
                            link="View Details"
                        />
                        <KPICard
                            title="SLA Compliance"
                            value="95%"
                            subtitle="-1% vs Last Month"
                            icon={CheckCircle2}
                            link="View Details"
                        />
                        <KPICard
                            title="Cases in Progress"
                            value="1,245"
                            subtitle="+10% vs Last Week"
                            icon={Clock}
                            link="View Details"
                        />
                    </div>

                    {/* Overdue Ageing Buckets */}
                    <Card padding="p-6">
                        <h2 className="text-section-title text-text-primary mb-4">Overdue Ageing Buckets</h2>
                        <OverdueBucketRow label="0-30 Days Overdue" amount="450K" />
                        <OverdueBucketRow label="31-60 Days Overdue" amount="320K" />
                        <OverdueBucketRow label="61-90 Days Overdue" amount="180K" />
                        <OverdueBucketRow label="90+ Days Overdue" amount="150K" />
                    </Card>

                    {/* Recovery Trend Chart */}
                    <Card padding="p-6">
                        <h2 className="text-section-title text-text-primary mb-4">Recovery Trend</h2>
                        <ResponsiveContainer width="100%" height={280}>
                            <LineChart data={recoveryTrendData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#9CA3AF" />
                                <YAxis tick={{ fontSize: 12 }} stroke="#9CA3AF" />
                                <Tooltip />
                                <Legend />
                                <Line type="monotone" dataKey="recovered" stroke="#4A1D96" strokeWidth={2} name="Recovered Amount" dot={{ fill: '#4A1D96' }} />
                                <Line type="monotone" dataKey="target" stroke="#FF6200" strokeWidth={2} name="Target Amount" dot={{ fill: '#FF6200' }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </Card>

                    {/* DCA Performance Summary */}
                    <Card padding="p-6">
                        <h2 className="text-section-title text-text-primary mb-4">DCA Performance Summary</h2>
                        <ResponsiveContainer width="100%" height={260}>
                            <BarChart data={dcaPerformanceData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                                <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#9CA3AF" />
                                <YAxis tick={{ fontSize: 12 }} stroke="#9CA3AF" />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="active" fill="#4A1D96" name="Active Cases" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="underperforming" fill="#FF6200" name="Underperforming Cases" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                        <div className="flex justify-center mt-4">
                            <Button variant="outline" size="sm">View Full Analytics</Button>
                        </div>
                    </Card>
                </div>

                {/* Right Sidebar */}
                <div className="col-span-12 lg:col-span-4 space-y-6">
                    {/* AI Recovery Predictability */}
                    <Card className="bg-insight-panel border-0" padding="p-6">
                        <h2 className="text-section-title text-text-primary mb-3">AI Recovery Predictability</h2>
                        <div className="flex items-center gap-3 mb-4">
                            <Brain size={24} className="text-accent" />
                            <span className="text-4xl font-bold text-accent">78%</span>
                        </div>
                        <Button variant="primary" size="sm" className="w-full">
                            View AI Insights
                        </Button>
                    </Card>

                    {/* SLA Breach Alerts */}
                    <Card padding="p-6">
                        <h2 className="text-section-title text-text-primary mb-3">SLA Breach Alerts</h2>
                        <AlertItem
                            icon={AlertTriangle}
                            text="Case #1023: SLA breached by 2 days"
                            time="2 min ago"
                            variant="danger"
                        />
                        <AlertItem
                            icon={AlertTriangle}
                            text="Case #1045: Approaching SLA deadline"
                            time="1 hr ago"
                        />
                        <AlertItem
                            icon={AlertTriangle}
                            text="Case #1011: Escalation required for high-risk account"
                            time="3 hrs ago"
                            variant="danger"
                        />
                        <Button variant="outline" size="sm" className="w-full mt-4">View All Alerts</Button>
                    </Card>

                    {/* Recent Activity */}
                    <Card padding="p-6">
                        <h2 className="text-section-title text-text-primary mb-3">Recent Activity</h2>
                        <ActivityItem
                            icon={Clock}
                            text="Case #1073 status updated to 'Follow-up'"
                            time="5 min ago"
                        />
                        <ActivityItem
                            icon={DollarSign}
                            text="Payment received for Case #1001"
                            time="30 min ago"
                        />
                        <ActivityItem
                            icon={CheckCircle2}
                            text="DCA Alpha assigned 5 new cases"
                            time="2 hrs ago"
                        />
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
