import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';
import { ArrowLeft, Lock } from 'lucide-react';

const Login = () => {
    const { role } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const isEnterprise = role === 'enterprise';

    const config = isEnterprise ? {
        title: 'FedEx Enterprise Login',
        subtitle: 'Secure access for internal teams',
        accentColor: 'text-primary',
        iconBg: 'bg-primary-100',
        bgGradient: 'from-primary-50 to-surface'
    } : {
        title: 'DCA Partner Portal',
        subtitle: 'External Agency Access',
        accentColor: 'text-accent',
        iconBg: 'bg-accent-50',
        bgGradient: 'from-accent-50 to-surface'
    };

    const handleLogin = (e) => {
        e.preventDefault();
        setLoading(true);

        setTimeout(() => {
            setLoading(false);
            const targetPath = isEnterprise ? '/dashboard' : '/partner';
            navigate(targetPath);
        }, 800);
    };

    return (
        <div className={`min-h-screen flex items-center justify-center p-6 bg-gradient-to-br ${config.bgGradient}`}>
            <Card className="w-full max-w-md" padding="p-8">
                {/* Back Link */}
                <Link
                    to="/"
                    className="inline-flex items-center text-sm text-text-muted hover:text-text-primary transition-colors mb-8"
                >
                    <ArrowLeft size={16} className="mr-1.5" /> Back to Role Selection
                </Link>

                {/* Logo & Title */}
                <div className="flex items-center gap-3 mb-6">
                    <div className={`p-2.5 rounded-xl ${config.iconBg} ${config.accentColor}`}>
                        <Lock size={22} />
                    </div>
                    <span className="text-xl font-bold text-primary">DCAx</span>
                </div>

                <div className="mb-8">
                    <h2 className="text-xl font-semibold text-text-primary">{config.title}</h2>
                    <p className="text-text-muted mt-1">{config.subtitle}</p>
                </div>

                {/* Form */}
                <form onSubmit={handleLogin} className="space-y-5">
                    <Input
                        id="email"
                        type="email"
                        label="Email Address"
                        placeholder="name@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <div className="space-y-1.5">
                        <Input
                            id="password"
                            type="password"
                            label="Password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                        <div className="flex justify-end">
                            <a href="#" className="text-sm font-medium text-text-muted hover:text-primary transition-colors">
                                Forgot password?
                            </a>
                        </div>
                    </div>

                    <Button
                        type="submit"
                        variant={isEnterprise ? 'primary' : 'accent'}
                        fullWidth
                        loading={loading}
                    >
                        Sign In
                    </Button>
                </form>

                {/* Footer */}
                <div className="mt-8 pt-6 border-t border-surface-divider text-center">
                    <p className="text-xs text-text-muted">
                        Authorized personnel only. All activities are monitored.
                    </p>
                </div>
            </Card>
        </div>
    );
};

export default Login;
