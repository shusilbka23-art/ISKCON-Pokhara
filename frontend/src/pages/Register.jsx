import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { UserPlus, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const { register } = useAuth();
  const { toastError, toastSuccess } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      toastError('Passwords do not match');
      return;
    }
    
    setLoading(true);
    const result = await register(email, fullName, password);
    if (result.success) {
      toastSuccess('Successfully registered as a devotee!');
      const storedUser = JSON.parse(localStorage.getItem('temple_user'));
      if (storedUser?.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/home');
      }
    } else {
      toastError(result.message || 'Registration failed.');
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="bg-mandala"></div>
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="glass"
        style={{ width: '100%', maxWidth: '450px', padding: '3rem' }}
      >
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <motion.div
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            style={{ 
              display: 'inline-flex', 
              padding: '1rem', 
              borderRadius: '50%', 
              background: 'linear-gradient(135deg, rgba(255, 153, 51, 0.1), rgba(255, 204, 0, 0.1))',
              marginBottom: '1rem'
            }}
          >
            <UserPlus size={40} color="#FF9933" />
          </motion.div>
          <h1>Join the Community</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Sign up as a devotee today</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <span className="input-label">Full Name</span>
            <div style={{ position: 'relative' }}>
              <UserPlus 
                size={18} 
                className="input-icon" 
                style={{ position: 'absolute', left: '12px', top: '15px', color: 'var(--text-secondary)' }} 
              />
              <input 
                type="text" 
                className="input-field" 
                placeholder="Guru Prasad Das"
                style={{ paddingLeft: '40px' }}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <span className="input-label">Email Address</span>
            <div style={{ position: 'relative' }}>
              <Mail 
                size={18} 
                className="input-icon" 
                style={{ position: 'absolute', left: '12px', top: '15px', color: 'var(--text-secondary)' }} 
              />
              <input 
                type="email" 
                className="input-field" 
                placeholder="devotee@example.com"
                style={{ paddingLeft: '40px' }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <span className="input-label">Password</span>
            <div style={{ position: 'relative' }}>
              <Lock 
                size={18} 
                className="input-icon" 
                style={{ position: 'absolute', left: '12px', top: '15px', color: 'var(--text-secondary)' }} 
              />
              <input 
                type={showPassword ? "text" : "password"} 
                className="input-field" 
                placeholder="••••••••"
                style={{ paddingLeft: '40px', paddingRight: '40px' }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: 'absolute', right: '12px', top: '15px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="input-group">
            <span className="input-label">Confirm Password</span>
            <div style={{ position: 'relative' }}>
              <Lock 
                size={18} 
                className="input-icon" 
                style={{ position: 'absolute', left: '12px', top: '15px', color: 'var(--text-secondary)' }} 
              />
              <input 
                type={showConfirmPassword ? "text" : "password"} 
                className="input-field" 
                placeholder="••••••••"
                style={{ paddingLeft: '40px', paddingRight: '40px' }}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                style={{ position: 'absolute', right: '12px', top: '15px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
                aria-label="Toggle confirm password visibility"
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit" 
            className="btn-primary"
            disabled={loading}
          >
            {loading ? 'Registering...' : 'Register'}
          </motion.button>
        </form>

        <p style={{ marginTop: '2rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
          Already a devotee? <Link to="/login" className="auth-link">Sign In Here</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
