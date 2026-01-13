import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Brain,
    Clock,
    BarChart3,
    Users,
    Settings,
    LogOut,
    Bell
} from 'lucide-react';

const SidebarItem = ({ icon: Icon, label, href, active }) => (
    <Link
        to={href}
        className={`
            flex items-center gap-3 px-4 py-2.5 rounded-lg cursor-pointer transition-colors text-sm font-medium
            ${active
                ? 'bg-primary-100 text-primary border-l-2 border-primary -ml-0.5 pl-[14px]'
                : 'text-text-secondary hover:bg-gray-100 hover:text-text-primary'
            }
        `}
    >
        <Icon size={18} strokeWidth={active ? 2 : 1.5} />
        <span>{label}</span>
    </Link>
);

const Layout = ({ children }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const currentPath = location.pathname;

    const mainNavItems = [
        { icon: LayoutDashboard, label: 'Executive Dashboard', href: '/dashboard' },
        { icon: Brain, label: 'AI Case Prioritization', href: '/ai-prioritization' },
        { icon: Clock, label: 'SLA & Workflow Automation', href: '/sla-workflow' },
        { icon: BarChart3, label: 'Analytics & Performance', href: '/analytics' },
        { icon: Users, label: 'Partner Portal (External)', href: '/partner' },
    ];

    const handleLogout = () => {
        navigate('/');
    };

    return (
        <div className="flex min-h-screen bg-surface">
            {/* Sidebar */}
            <aside className="w-56 bg-surface-card border-r border-surface-border flex flex-col fixed h-full">
                {/* Logo */}
                <div className="p-5 border-b border-surface-divider">
                    <h1 className="text-xl font-bold text-primary">DCAx Enterprise</h1>
                </div>

                {/* Main Navigation */}
                <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                    {mainNavItems.map((item) => (
                        <SidebarItem
                            key={item.href}
                            icon={item.icon}
                            label={item.label}
                            href={item.href}
                            active={currentPath === item.href}
                        />
                    ))}
                </nav>

                {/* Footer Navigation */}
                <div className="p-3 border-t border-surface-divider space-y-1">
                    <SidebarItem icon={Settings} label="Settings" href="/settings" active={currentPath === '/settings'} />
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg cursor-pointer transition-colors text-sm font-medium text-accent hover:bg-orange-50"
                    >
                        <LogOut size={18} strokeWidth={1.5} />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 ml-56 flex flex-col">
                {/* Top Header Bar */}
                <header className="h-14 bg-surface-card border-b border-surface-border flex items-center justify-end px-6 sticky top-0 z-10">
                    <div className="flex items-center gap-4">
                        <button className="relative p-2 text-text-muted hover:text-text-primary hover:bg-gray-100 rounded-full transition-colors">
                            <Bell size={20} />
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-accent rounded-full"></span>
                        </button>
                        <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                            <span className="text-sm font-semibold text-primary">JD</span>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-6 overflow-auto">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default Layout;
