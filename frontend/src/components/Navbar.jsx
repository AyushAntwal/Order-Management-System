import React, { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { LayoutDashboard, Package, Users, ShoppingCart, Menu, X } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const tabs = [
    { id: 'dashboard', path: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'products', path: '/products', label: 'Products', icon: <Package size={18} /> },
    { id: 'customers', path: '/customers', label: 'Customers', icon: <Users size={18} /> },
    { id: 'orders', path: '/orders', label: 'Orders', icon: <ShoppingCart size={18} /> },
  ];

  const currentPath = location.pathname;

  return (
    <>
      {/* DESKTOP SIDENAV (Visible on screens >= md) */}
      <aside className="hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 bg-foreground border-r border-brand/10 shadow-sm z-30">
        {/* Brand Header */}
        <div className="flex items-center gap-2.5 px-6 py-6 border-b border-brand/10 shrink-0">
          <div className="bg-brand p-1.5 rounded-custom flex items-center justify-center text-foreground">
            <Package size={22} />
          </div>
          <span className="font-bold text-xl text-textMain tracking-tight">Inventory</span>
        </div>

        {/* Links Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {tabs.map((tab) => {
            const isActive = currentPath === tab.path || (tab.path === '/dashboard' && currentPath === '/');
            return (
              <Link
                key={tab.id}
                to={tab.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-custom text-base font-bold transition-all duration-200 ${
                  isActive
                    ? 'bg-brand text-white shadow-sm'
                    : 'text-textMain/80 hover:text-textMain hover:bg-brand/10'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer info */}
        <div className="p-4 border-t border-brand/10 text-center shrink-0">
          <p className="text-sm font-semibold text-textMain/60">&copy; 2026 StockFlow System</p>
        </div>
      </aside>

      {/* MOBILE HEADER & NAVIGATION (Visible on screens < md) */}
      <header className="md:hidden w-full bg-foreground border-b border-brand/10 px-4 py-3 flex items-center justify-between shadow-sm sticky top-0 z-40 shrink-0">
        <div className="flex items-center gap-2">
          <div className="bg-brand p-1.5 rounded-custom flex items-center justify-center text-foreground">
            <Package size={18} />
          </div>
          <span className="font-bold text-lg text-textMain tracking-tight">StockFlow</span>
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="text-textMain hover:bg-brand/10 p-1.5 rounded-custom transition-all"
          title="Toggle Navigation Menu"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* MOBILE DROPDOWN NAVIGATION OVERLAY */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed top-[53px] left-0 w-full bg-foreground border-b border-brand/10 shadow-lg z-30 py-4 px-4 space-y-2 animate-slide-in">
          {tabs.map((tab) => {
            const isActive = currentPath === tab.path || (tab.path === '/dashboard' && currentPath === '/');
            return (
              <Link
                key={tab.id}
                to={tab.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-custom text-base font-bold transition-all duration-150 ${
                  isActive
                    ? 'bg-brand text-white shadow-sm'
                    : 'text-textMain/80 hover:text-textMain hover:bg-brand/10'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
};

export default Navbar;
