import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Menu, Search, Bell, Sun, Moon } from 'lucide-react';

const Header = ({ title }) => {
  const { user } = useAuth();
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('light');
    } else {
      document.body.classList.remove('light');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const getUserInitials = (username) => {
    if (!username) return 'AU';
    return username.slice(0, 2).toUpperCase();
  };

  // Determine breadcrumb structure
  const pageName = title === 'Executive Overview' ? 'Dashboard' : (title || 'Dashboard');
  const subtitle = title === 'Executive Overview' 
    ? "Welcome back! Here's an overview of your CRM." 
    : `Manage your CRM ${pageName.toLowerCase()} details.`;

  return (
    <header className="header">
      <div className="header-left">
        <button className="header-toggle-btn" title="Toggle Sidebar">
          <Menu size={18} />
        </button>
        <div className="header-breadcrumb">
          <span className="breadcrumb-path">
            {pageName} <span>/ CRM</span>
          </span>
          <span className="breadcrumb-subtitle">{subtitle}</span>
        </div>
      </div>

      <div className="header-center">
        <div className="header-search-bar">
          <Search size={16} style={{ color: 'var(--text-muted)' }} />
          <input type="text" placeholder="Search..." />
        </div>
      </div>

      <div className="header-right">
        <button 
          onClick={toggleTheme}
          className="icon-button"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button className="icon-button" title="Notifications">
          <Bell size={18} />
        </button>

        <div className="user-avatar-badge" title={user?.username || 'Admin User'}>
          {getUserInitials(user?.username)}
        </div>
      </div>
    </header>
  );
};

export default Header;

