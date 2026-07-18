import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  Target, 
  CheckSquare, 
  User, 
  LogOut 
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();

  const getUserInitials = (username) => {
    if (!username) return 'AU';
    return username.slice(0, 2).toUpperCase();
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="logo-circle">CX</div>
        <div className="brand-name-container">
          <span className="brand-name">CoreCRM</span>
          <span className="brand-subtitle">COMMAND CENTER</span>
        </div>
      </div>

      <div className="sidebar-section-title">Workspace</div>

      <ul className="sidebar-menu">
        <li className="sidebar-item">
          <NavLink 
            to="/" 
            className={({ isActive }) => isActive ? 'active' : ''}
            end
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </NavLink>
        </li>
        <li className="sidebar-item">
          <NavLink 
            to="/customers" 
            className={({ isActive }) => isActive ? 'active' : ''}
          >
            <Users size={18} />
            <span>Customers</span>
          </NavLink>
        </li>
        <li className="sidebar-item">
          <NavLink 
            to="/leads" 
            className={({ isActive }) => isActive ? 'active' : ''}
          >
            <Target size={18} />
            <span>Leads</span>
          </NavLink>
        </li>
        <li className="sidebar-item">
          <NavLink 
            to="/tasks" 
            className={({ isActive }) => isActive ? 'active' : ''}
          >
            <CheckSquare size={18} />
            <span>Tasks</span>
          </NavLink>
        </li>
        {user?.role === 'ROLE_ADMIN' && (
          <li className="sidebar-item">
            <NavLink 
              to="/users" 
              className={({ isActive }) => isActive ? 'active' : ''}
            >
              <User size={18} />
              <span>Users</span>
            </NavLink>
          </li>
        )}
      </ul>

      <div className="sidebar-user">
        <div className="sidebar-user-card">
          <div className="sidebar-user-avatar">
            {getUserInitials(user?.username)}
          </div>
          <div className="sidebar-user-info">
            <span className="sidebar-user-name">{user?.username || 'Admin User'}</span>
            <span className="sidebar-user-role">
              {user?.role === 'ROLE_ADMIN' ? 'ADMIN' : 'SALES REP'}
            </span>
          </div>
        </div>
        <button className="sidebar-logout-btn" onClick={logout}>
          <LogOut size={14} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

