import { useContext, useEffect, useState, type ReactNode } from 'react';
import { useNavigate, useLocation, NavLink } from 'react-router-dom';
import { FaHome, FaPlus, FaUsers, FaCalendarAlt, FaRupeeSign, FaUserCircle, FaBars, FaTimes, FaArrowLeft } from 'react-icons/fa';
import AuthContext from '../contexts/AuthContext';
import logoImg from '../assets/image/cb7.png';
import './AppLayout.css';

// Update these paths to match your existing React Router configuration.
const links = [
  { label: 'Dashboard', short: 'Home', path: '/', Icon: FaHome },
  { label: 'New Entry', short: 'Entry', path: '/add-record', Icon: FaPlus },
  { label: 'Guest Record', short: 'Guests', path: '/guest-history', Icon: FaUsers },
  { label: 'Events', short: 'Events', path: '/events', Icon: FaCalendarAlt },
  { label: 'Expenses', short: 'Expenses', path: '/expenses', Icon: FaRupeeSign },
  { label: 'Profile', short: 'Profile', path: '/profile', Icon: FaUserCircle },
];
type AppLayoutProps = {
  title: string; subtitle?: string; showBack?: boolean; showProfile?: boolean;
  summaryCards?: ReactNode; children: ReactNode; onBackClick?: () => void;
  hideNavigation?: boolean;
};
export default function AppLayout({ title, subtitle, showBack, summaryCards, children, onBackClick, hideNavigation }: AppLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useContext(AuthContext);
  const [drawer, setDrawer] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const showNav = !!user && !hideNavigation;
  useEffect(() => { setDrawer(false); }, [location.pathname]);
  useEffect(() => {
    const close = (e: KeyboardEvent) => { if (e.key === 'Escape') setDrawer(false); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);
  const toggleMenu = () => window.matchMedia('(min-width: 992px)').matches ? setCollapsed(v => !v) : setDrawer(v => !v);
  return <div className={`cb-layout ${showNav ? 'cb-with-nav' : ''} ${collapsed ? 'cb-collapsed' : ''}`}>
    {showNav && <>
      {drawer && <button className="cb-overlay" aria-label="Close menu" onClick={() => setDrawer(false)} />}
      <aside id="cb-sidebar" className={`cb-sidebar ${drawer ? 'cb-open' : ''}`}>
        <div className="cb-brand"><img src={logoImg} alt="ChandlaBook logo"/><div><strong>ChandlaBook</strong><small>Event &amp; Gift Ledger</small></div><button className="cb-close" aria-label="Close menu" onClick={() => setDrawer(false)}><FaTimes/></button></div>
        <nav aria-label="Main navigation">{links.map(({label,path,Icon}) => <NavLink key={path} to={path} end={path === '/'} title={label} className={({isActive}) => `cb-nav-link ${isActive ? 'cb-active' : ''}`}><Icon/><span>{label}</span></NavLink>)}</nav>
      </aside>
    </>}
    <div className="cb-main">
      <header className="cb-header">
        <div className="cb-header-left">
          {showNav && <button className="cb-icon-button" aria-label="Toggle navigation" aria-controls="cb-sidebar" onClick={toggleMenu}><FaBars/></button>}
          {showBack && <button className="cb-icon-button" aria-label="Go back" onClick={() => onBackClick ? onBackClick() : navigate(-1)}><FaArrowLeft/></button>}
          {!showNav && !showBack && <img className="cb-header-logo" src={logoImg} alt="ChandlaBook"/>}
          <div className="cb-heading"><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
        </div>
        {/* {showProfile && <button className="cb-profile" onClick={() => navigate('/profile')} aria-label="Open profile"><span>{user?.first_name?.charAt(0)?.toUpperCase() || 'U'}</span><strong>{user?.first_name || 'Profile'}</strong></button>} */}
      </header>
      <main className="cb-content">{summaryCards && <div className="cb-summary">{summaryCards}</div>}{children}</main>
      {showNav && <nav className="cb-bottom" aria-label="Mobile navigation">{links.slice(0,5).map(({short,path,Icon}) => <NavLink key={path} to={path} end={path === '/'} className={({isActive}) => isActive ? 'cb-active' : ''}><Icon/><span>{short}</span></NavLink>)}</nav>}
    </div>
  </div>;
}
