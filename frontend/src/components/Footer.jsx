import React from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Camera, Video, MessageSquare, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer style={{
      background: 'rgba(255, 153, 51, 0.05)',
      padding: '4rem 2rem 2rem',
      borderTop: '1px solid var(--glass-border)',
      marginTop: 'auto'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '3rem'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
             <Heart color="var(--primary)" size={32} />
             <span style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--primary)' }}>ISKCON</span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: '1.7', width: '90%' }}>
            Spreading the divine name and wisdom of Lord Krishna across the globe. Join our community for spiritual growth and devotional service.
          </p>
          <div style={{ display: 'flex', gap: '1rem' }}>
             {[Camera, Video, MessageSquare].map((Icon, i) => (
                <motion.div 
                    whileHover={{ scale: 1.1, y: -2 }}
                    key={i} 
                    style={{ 
                        width: '40px', 
                        height: '40px', 
                        borderRadius: '50%', 
                        background: 'rgba(255, 153, 51, 0.1)',
                        display: 'grid',
                        placeItems: 'center',
                        color: 'var(--primary)',
                        cursor: 'pointer'
                    }}>
                    <Icon size={20} />
                </motion.div>
             ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-primary)' }}>Quick Links</h3>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {['Home', 'About Us', 'Daily Puja', 'Spiritual Blogs', 'Contact Us'].map((link, i) => (
               <li key={i}>
                 <a href="#" style={{ 
                   textDecoration: 'none', 
                   color: 'var(--text-secondary)', 
                   fontSize: '1rem',
                   transition: 'var(--transition)'
                 }}
                 onMouseOver={(e) => e.currentTarget.style.color = 'var(--primary)'}
                 onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                 >
                   {link}
                 </a>
               </li>
            ))}
          </ul>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-primary)' }}>Visit Us</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
             <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <MapPin size={22} color="var(--primary)" style={{ flexShrink: 0 }} />
                <span style={{ color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  Pokhara Lakeside <br />Street number 5
                </span>
             </div>
             <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Phone size={20} color="var(--primary)" />
                <span style={{ color: 'var(--text-secondary)' }}>9708721764</span>
             </div>
             <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Mail size={20} color="var(--primary)" />
                <span style={{ color: 'var(--text-secondary)' }}>pokhara@iskcon.org.np</span>
             </div>
          </div>
        </div>
      </div>

      <div style={{ 
        maxWidth: '1200px', 
        margin: '3rem auto 0', 
        paddingTop: '2rem', 
        borderTop: '1px solid var(--glass-border)',
        textAlign: 'center',
        color: 'var(--text-secondary)',
        fontSize: '0.9rem'
      }}>
        © {new Date().getFullYear()} ISKCON Temple Management. All rights reserved. | 
        <a href="#" style={{ marginLeft: '8px', color: 'var(--text-primary)', textDecoration: 'none' }}> Privacy Policy</a>
      </div>
    </footer>
  );
};

export default Footer;
