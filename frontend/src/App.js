//frontend\src\App.js

import React, { useState } from 'react';
import './App.css';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/DashboardPage';
import NeuroPage from './pages/NeuroPage';
import BioPage from './pages/BioPage';
import DigitalPage from './pages/DigitalPage';
import ExperimentsPage from './pages/ExperimentsPage';

function App() {
  const [activePage, setActivePage] = useState('dashboard');

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard': return <DashboardPage />;
      case 'neuro': return <NeuroPage />;
      case 'bio': return <BioPage />;
      case 'digital': return <DigitalPage />;
      case 'experiments': return <ExperimentsPage />;
      default: return <DashboardPage />;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
}

export default App;
