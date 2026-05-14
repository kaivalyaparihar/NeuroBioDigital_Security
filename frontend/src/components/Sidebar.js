//frontend\src\components\Sidebar.js

import React from 'react';

const navItems = [
  { id: 'dashboard', icon: '🛡️', label: 'Dashboard' },
  { id: 'neuro', icon: '🧠', label: 'Neuro Engine' },
  { id: 'bio', icon: '🧬', label: 'Bio Engine' },
  { id: 'digital', icon: '💻', label: 'Digital Engine' },
  { id: 'experiments', icon: '🧪', label: 'Experiments' },
];

const Sidebar = ({ activePage, onNavigate }) => {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🛡️</div>
          <div className="sidebar-logo-text">
            <span className="sidebar-logo-title">NBDS</span>
            <span className="sidebar-logo-subtitle">Threat Intelligence v2.1</span>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <div
            key={item.id}
            className={`sidebar-nav-item ${activePage === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="sidebar-nav-icon">{item.icon}</span>
            <span className="sidebar-nav-label">{item.label}</span>
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-status">
          <span className="sidebar-status-dot"></span>
          <span>System Online — Research Mode</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
