import { Outlet, Link } from 'react-router-dom';
import { useAppStore } from '../../stores';
import { Menu, X, Plus, Settings, Moon, Sun } from 'lucide-react';
import { useState } from 'react';

export default function MainLayout() {
  const { theme, setTheme, toggleSidebar, sidebarCollapsed } = useAppStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center">
              <Link to="/" className="text-xl font-bold text-primary-600">
                VibePPT
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-4">
              <Link
                to="/create"
                className="btn-primary"
              >
                <Plus className="w-4 h-4 mr-1" />
                新建
              </Link>
              <button
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                className="btn-ghost p-2"
              >
                {theme === 'light' ? (
                  <Moon className="w-5 h-5" />
                ) : (
                  <Sun className="w-5 h-5" />
                )}
              </button>
              <button className="btn-ghost p-2">
                <Settings className="w-5 h-5" />
              </button>
            </nav>

            {/* Mobile menu button */}
            <button
              className="md:hidden btn-ghost p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            <div className="px-4 space-y-2">
              <Link
                to="/create"
                className="block btn-primary text-center"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Plus className="w-4 h-4 mr-1" />
                新建项目
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-500">
          © 2026 VibePPT. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
