import React from 'react';
import { Home, List, Shield, Settings, Database, LogOut } from 'lucide-react';

const SidebarItem = ({ icon, label, active }) => (
    <div className={`flex items-center space-x-3 px-4 py-3 rounded-lg cursor-pointer ${active ? 'bg-purple-100 text-purple-700' : 'text-slate-600 hover:bg-slate-100'}`}>
        {icon}
        <span className="font-medium">{label}</span>
    </div>
);

const Layout = ({ children }) => {
    return (
        <div className="flex min-h-screen bg-slate-50">
            {/* Sidebar */}
            <div className="w-64 bg-white border-r border-slate-200 flex flex-col">
                <div className="p-6 border-b border-slate-100">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-orange-500 bg-clip-text text-transparent">DCAx</h1>
                    <p className="text-xs text-slate-400 mt-1">Enterprise Recovery</p>
                </div>

                <div className="flex-1 p-4 space-y-2">
                    <SidebarItem icon={<Home size={20} />} label="Executive View" active />
                    <SidebarItem icon={<List size={20} />} label="Operations" />
                    <SidebarItem icon={<Database size={20} />} label="DCA Portal" />
                    <SidebarItem icon={<Shield size={20} />} label="Compliance S.O.P" />
                </div>

                <div className="p-4 border-t border-slate-100">
                    <SidebarItem icon={<LogOut size={20} />} label="Sign Out" />
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-auto">
                {children}
            </div>
        </div>
    );
};

export default Layout;
