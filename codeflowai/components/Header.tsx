
import React from 'react';
import { Link, NavLink } from 'react-router-dom';

const Header: React.FC = () => {
  return (
    <header className="bg-dark-card/50 backdrop-blur-sm sticky top-0 z-50 border-b border-gray-800">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-2xl font-bold text-white">
            CodeFlow<span className="text-primary">AI</span>
          </Link>
          <nav className="space-x-6 flex items-center">
            <NavLink to="/" className={({ isActive }) => isActive ? "text-primary font-semibold" : "text-dark-subtle hover:text-white"}>
              Home
            </NavLink>
            <NavLink to="/generate" className="bg-primary text-white font-semibold py-2 px-4 rounded-md text-sm hover:bg-indigo-500 transition-colors">
              Generator
            </NavLink>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
