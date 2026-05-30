import { useLocation } from 'react-router-dom';
import './Navbar.css';

function Navbar() {
  const location = useLocation();
  const path = location.pathname;

  // decide role based on route
  const isAdmin = path.startsWith('/admin');
  const role = isAdmin ? 'Admin' : 'Owner';

  // decide panel name
  const getPanelName = () => {
    if (path.startsWith('/onboarding')) return 'Menu Upload';
    if (path.startsWith('/admin/review')) return 'Admin Review';
    if (path.startsWith('/dashboard')) return 'Owner Dashboard';
    if (path.startsWith('/admin/final')) return 'Final Approval';
    return 'Bridge';
  };

  return (
    <nav className='navbar'>
      <div className='navbar-logo'>
        Bridge <span>by Fitshield</span>
      </div>
      <div className='navbar-center'>{getPanelName()}</div>
      <div className={`navbar-role ${isAdmin ? 'admin' : 'owner'}`}>{role}</div>
    </nav>
  );
}

export default Navbar;
