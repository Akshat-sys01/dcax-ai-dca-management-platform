import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import OpsDashboard from './pages/OpsDashboard';

const App = () => {
    return (
        <BrowserRouter>
            <Layout>
                <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/ops" element={<OpsDashboard />} />
                </Routes>
            </Layout>
        </BrowserRouter>
    );
};

export default App;
