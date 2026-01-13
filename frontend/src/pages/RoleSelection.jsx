import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import { Shield, Briefcase } from 'lucide-react';

const RoleSelection = () => {
    const navigate = useNavigate();

    const roles = [
        {
            id: 'enterprise',
            title: 'FedEx Enterprise',
            subtitle: 'Executive, Ops Manager, Auditor',
            icon: Shield,
            path: '/login/enterprise',
            iconBg: 'bg-primary-100',
            iconColor: 'text-primary',
            hoverBorder: 'hover:border-primary-300',
        },
        {
            id: 'partner',
            title: 'DCA Partner',
            subtitle: 'External Collection Agency',
            icon: Briefcase,
            path: '/login/partner',
            iconBg: 'bg-accent-50',
            iconColor: 'text-accent',
            hoverBorder: 'hover:border-accent-300',
        }
    ];

    return (
        <div className="min-h-screen bg-surface flex flex-col justify-center items-center p-6">
            <div className="max-w-3xl w-full space-y-10">
                {/* Header */}
                <div className="text-center space-y-2">
                    <h1 className="text-3xl font-bold text-primary">DCAx Enterprise</h1>
                    <p className="text-lg text-text-secondary">Select your role to continue</p>
                </div>

                {/* Role Cards */}
                <div className="grid md:grid-cols-2 gap-6">
                    {roles.map((role) => (
                        <Card
                            key={role.id}
                            hoverable={true}
                            onClick={() => navigate(role.path)}
                            className={`flex flex-col items-center text-center space-y-5 group border-2 border-transparent ${role.hoverBorder} cursor-pointer`}
                            padding="p-8"
                        >
                            <div className={`p-4 rounded-2xl ${role.iconBg} ${role.iconColor} transition-transform group-hover:scale-105 duration-200`}>
                                <role.icon size={40} strokeWidth={1.5} />
                            </div>

                            <div className="space-y-1">
                                <h3 className="text-xl font-semibold text-text-primary">{role.title}</h3>
                                <p className="text-sm text-text-muted">{role.subtitle}</p>
                            </div>

                            <div className="pt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                <span className={`text-sm font-medium ${role.iconColor} flex items-center gap-1`}>
                                    Continue <span aria-hidden="true">&rarr;</span>
                                </span>
                            </div>
                        </Card>
                    ))}
                </div>

                {/* Footer */}
                <div className="text-center">
                    <p className="text-xs text-text-muted">
                        &copy; {new Date().getFullYear()} DCAx Enterprise. Secure Access Required.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default RoleSelection;
