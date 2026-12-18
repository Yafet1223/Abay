import React, { useState, useEffect } from 'react';
import { MainLayout } from './components/layout/MainLayout';
import { Dashboard } from './pages/Dashboard';
import { Customers } from './pages/Customers';
import { Employees } from './pages/Employees';
import { Products } from './pages/Products';
import { Packages } from './pages/Packages';
import { Policies } from './pages/Policies';
import { Payments } from './pages/Payments';
import { Claims } from './pages/Claims';
import { api } from './services/api';

export function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [dbStatus, setDbStatus] = useState<'connected' | 'offline' | 'checking'>('checking');
  const [refreshKey, setRefreshKey] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const checkDb = async () => {
    try {
      setIsRefreshing(true);
      await api.checkDbHealth();
      setDbStatus('connected');
    } catch (err) {
      setDbStatus('offline');
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    checkDb();
    const interval = setInterval(checkDb, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    checkDb();
    setRefreshKey(prev => prev + 1);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard key={refreshKey} onNavigate={setCurrentPage} />;
      case 'customers':
        return <Customers key={refreshKey} />;
      case 'employees':
        return <Employees key={refreshKey} />;
      case 'products':
        return <Products key={refreshKey} />;
      case 'packages':
        return <Packages key={refreshKey} />;
      case 'policies':
        return <Policies key={refreshKey} />;
      case 'payments':
        return <Payments key={refreshKey} />;
      case 'claims':
        return <Claims key={refreshKey} />;
      default:
        return <Dashboard key={refreshKey} onNavigate={setCurrentPage} />;
    }
  };

  return (
    <MainLayout
      currentPage={currentPage}
      onNavigate={setCurrentPage}
      onRefresh={handleRefresh}
      isRefreshing={isRefreshing}
      dbStatus={dbStatus}
    >
      {renderPage()}
    </MainLayout>
  );
}

export default App;

