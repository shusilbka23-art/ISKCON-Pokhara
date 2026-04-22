import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { LogOut, User, Home, BookOpen, Heart, ShieldCheck, CalendarRange } from 'lucide-react';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <motion.header 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: 'rgba(255, 255, 255, 0.8)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid var(--glass-border)',
        padding: '0.8rem 2rem'
      }}
    >
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            background: 'var(--primary)',
            borderRadius: '10px',
            display: 'grid',
            placeItems: 'center',
            boxShadow: '0 4px 12px var(--primary-glow)'
          }}>
            <Heart color="#fff" size={24} />
          </div>
          <span style={{ 
            fontSize: '1.4rem', 
            fontWeight: '800', 
            background: 'linear-gradient(135deg, var(--primary), var(--accent))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            ISKCON Portal
          </span>
        </Link>

        <nav style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <Link to="/home" style={navLinkStyle}><Home size={18} /> Home</Link>
            <Link to="/events" style={navLinkStyle}><CalendarRange size={18} /> Events</Link>
            <Link to="/blogs" style={navLinkStyle}><BookOpen size={18} /> Community</Link>
            <Link to="/donations" style={navLinkStyle}><Heart size={18} color="var(--accent)" /> Donate</Link>
            {user && user.role === 'ADMIN' && (
               <Link to="/admin" style={navLinkStyle}><ShieldCheck size={18} /> Dashboard</Link>
            )}
          </div>
          
          {user ? (
            <>
              <div style={{ height: '24px', width: '1px', background: 'var(--glass-border)' }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ textAlign: 'right', display: 'none', md: 'block' }}>
                  <p style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-primary)' }}>{user.fullName}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{user.role}</p>
                </div>
                <div style={{ 
                  width: '40px', 
                  height: '40px', 
                  borderRadius: '12px', 
                  background: 'var(--bg-color)',
                  display: 'grid',
                  placeItems: 'center',
                  border: '1px solid var(--glass-border)'
                }}>
                  <User size={20} color="var(--primary)" />
                </div>
                
                <button 
                  onClick={handleLogout}
                  style={{
                    background: 'rgba(239, 68, 68, 0.1)',
                    color: '#ef4444',
                    border: 'none',
                    padding: '8px 12px',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontWeight: '500',
                    transition: 'var(--transition)'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'}
                >
                  <LogOut size={16} /> Logout
                </button>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '1rem' }}>
              <Link to="/login" style={{ ...navLinkStyle, color: 'var(--primary)' }}>Login</Link>
              <Link to="/register" className="btn-primary" style={{ padding: '8px 20px', fontSize: '0.9rem', textDecoration: 'none' }}>Register</Link>
            </div>
          )}
        </nav>
      </div>
    </motion.header>
  );
};

const navLinkStyle = {
  textDecoration: 'none',
  color: 'var(--text-secondary)',
  fontSize: '0.95rem',
  fontWeight: '500',
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  transition: 'var(--transition)'
};

export default Header;
