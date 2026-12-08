import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { CheckCircle2, Info, X } from 'lucide-react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useCareer } from '../context/CareerContext';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { toast, dismissToast } = useCareer();

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="app-shell__main">
        <Navbar variant="app" onMenuToggle={() => setSidebarOpen((prev) => !prev)} />

        <main className="app-shell__content">
          <Outlet />
        </main>
      </div>

      {toast && (
        <div
          className={`toast toast--${toast.type}`}
          role="status"
          aria-live="polite"
        >
          {toast.type === 'success' ? (
            <CheckCircle2 size={18} />
          ) : (
            <Info size={18} />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            className="toast__close"
            onClick={dismissToast}
            aria-label="Dismiss notification"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
