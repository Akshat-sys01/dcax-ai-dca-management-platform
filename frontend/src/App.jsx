import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import OpsDashboard from './pages/OpsDashboard';
import RoleSelection from './pages/RoleSelection';
import Login from './pages/Login';
import PartnerDashboard from './pages/PartnerDashboard';

// Custom wrapper to conditionalize the main layout
const RouteWrapper = ({ children, withLayout = true }) => {
    return withLayout ? <Layout>{children}</Layout> : children;
};

const App = () => {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public Auth Routes (No Layout) */}
                <Route path="/" element={
                    <RouteWrapper withLayout={false}>
                        <RoleSelection />
                    </RouteWrapper>
                } />
                <Route path="/login/:role" element={
                    <RouteWrapper withLayout={false}>
                        <Login />
                    </RouteWrapper>
                } />

                {/* Protected Routes (With Layout) */}
                <Route path="/dashboard" element={
                    <RouteWrapper withLayout={true}>
                        <Dashboard />
                    </RouteWrapper>
                } />
                <Route path="/ops" element={
                    <RouteWrapper withLayout={true}>
                        <OpsDashboard />
                    </RouteWrapper>
                } />
                <Route path="/partner" element={
                    <RouteWrapper withLayout={false}>
                        {/* Partner dashboard usually has its own layout or full screen, assuming no shared Layout for now or it's built-in */}
                        <PartnerDashboard />
                    </RouteWrapper>
                } />
            </Routes>
        </BrowserRouter>
    );
};

export default App;
