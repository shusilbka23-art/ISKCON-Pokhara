import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Compass, BookOpen, Users, Sun, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const features = [
    {
      title: "The Bhagavad Gita",
      description: "The core spiritual text of ISKCON, offering profound wisdom on life, duty, and devotion to the Supreme.",
      icon: BookOpen,
      delay: 0.1
    },
    {
      title: "Maha Mantra",
      description: "Chanting 'Hare Krishna, Hare Rama' cleanses the heart and awakens pure spiritual consciousness.",
      icon: Heart,
      delay: 0.2
    },
    {
      title: "Temple Worship",
      description: "Deity worship in our temples allows devotees to serve the Lord personally and lovingly every day.",
      icon: Compass,
      delay: 0.3
    },
    {
      title: "Global Community",
      description: "Connect with the worldwide Sangha, where millions of devotees share their spiritual journey and growth.",
      icon: Users,
      delay: 0.4
    }
  ];

  return (
    <div style={{ padding: '0', maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '4rem' }}>
      
      {/* Hero Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass"
        style={{ 
          position: 'relative',
          overflow: 'hidden',
          borderRadius: '24px',
          minHeight: '600px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '4rem 2rem'
        }}
      >
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'url(/images/krishna-hero.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center 20%',
          opacity: 0.2,
          zIndex: 0
        }} />
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to top, var(--bg-color) 0%, rgba(255,255,255,0.1) 100%)',
          zIndex: 0
        }} />
        
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', maxWidth: '800px' }}>
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            style={{ 
              display: 'inline-flex', 
              padding: '1.2rem', 
              borderRadius: '50%', 
              background: 'var(--primary)',
              boxShadow: '0 10px 25px var(--primary-glow)',
              marginBottom: '1.5rem'
            }}
          >
            <Sun size={48} color="#fff" />
          </motion.div>
          <h1 style={{ fontSize: '4rem', fontWeight: '900', marginBottom: '1rem', lineHeight: '1.1', color: 'var(--primary)' }}>
            Hare Krishna
          </h1>
          <h2 style={{ fontSize: '1.8rem', color: 'var(--text-primary)', fontWeight: '700', marginBottom: '1.5rem' }}>
            International Society for Krishna Consciousness
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.25rem', margin: '0 auto 2.5rem auto', lineHeight: '1.8', fontWeight: '500' }}>
            A spiritual journey of a lifetime begins here. Dedicated to the teachings of Lord Krishna as presented in the Bhagavad-gita As It Is.
          </p>
          
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button 
              onClick={() => navigate('/blogs')}
              className="btn-primary" 
              style={{ width: 'auto', padding: '14px 36px', fontSize: '1.1rem', borderRadius: '30px', boxShadow: '0 8px 20px rgba(26, 75, 132, 0.4)' }}
            >
              Explore Community
            </button>
          </div>
        </div>
      </motion.div>

      {/* Lesson Section 1: Who is Krishna? */}
      <div style={{ display: 'flex', flexDirection: 'column', md: {flexDirection: 'row'}, gap: '4rem', alignItems: 'center' }}>
         <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--primary)', marginBottom: '1.5rem' }}>Who is Supreme Lord Krishna?</h2>
            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: '1.8', marginBottom: '1.5rem' }}>
              According to the ancient Vedic texts of India, Krishna is not merely a historical figure or mythological character, but the Supreme Personality of Godhead. The name <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>"Krishna" means "The All-Attractive One."</span> He possesses all opulences in full—wealth, power, fame, beauty, knowledge, and renunciation.
            </p>
            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: '1.8' }}>
              He is the absolute truth, the source of all material and spiritual worlds. When darkness and chaos arise, Krishna descends to protect the righteous, annihilate the wicked, and reestablish the principles of religion, just as He did over 5,000 years ago when He spoke the Bhagavad Gita.
            </p>
         </div>
         <div style={{ flex: 1, padding: '2rem' }}>
            <img 
              src="/images/krishna-hero.png" 
              alt="Lord Krishna" 
              style={{ width: '100%', borderRadius: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }} 
            />
         </div>
      </div>

      {/* Lesson Section 2: Teachings of Gita */}
      <div style={{ display: 'flex', flexDirection: 'column', md: {flexDirection: 'row-reverse'}, gap: '4rem', alignItems: 'center', background: 'var(--glass-bg)', padding: '4rem', borderRadius: '30px', border: '1px solid var(--glass-border)' }}>
         <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--accent)', marginBottom: '1.5rem' }}>The Knowledge of the Gita</h2>
            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: '1.8', marginBottom: '1.5rem' }}>
              Spoken on the battlefield of Kurukshetra, the Bhagavad Gita is the essence of all Vedic wisdom. Krishna explains that we are not these temporary material bodies, but eternal spirit souls part and parcel of the Supreme.
            </p>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <li style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                   <CheckCircle color="var(--primary)" style={{ flexShrink: 0, marginTop: '4px' }} />
                   <span><strong>Karma (Action):</strong> Understanding the intricate laws of action and reaction, and how to perform our prescribed duty without attachment to the results.</span>
                </li>
                <li style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                   <CheckCircle color="var(--primary)" style={{ flexShrink: 0, marginTop: '4px' }} />
                   <span><strong>Reincarnation:</strong> "As the embodied soul continuously passes, in this body, from boyhood to youth to old age, the soul similarly passes into another body at death." (Bg 2.13)</span>
                </li>
                <li style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                   <CheckCircle color="var(--primary)" style={{ flexShrink: 0, marginTop: '4px' }} />
                   <span><strong>Bhakti Yoga (Devotion):</strong> The ultimate conclusion of the Gita—that the highest path is loving devotional service to the Lord.</span>
                </li>
            </ul>
         </div>
         <div style={{ flex: 1 }}>
            <img 
              src="/images/gita-hero.png" 
              alt="Bhagavad Gita Teachings" 
              style={{ width: '100%', borderRadius: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.15)' }} 
            />
         </div>
      </div>

      {/* Lesson Section 3: Benefits */}
      <div style={{ textAlign: 'center', maxWidth: '900px', margin: '0 auto', paddingTop: '2rem' }}>
         <h2 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '1.5rem', color: 'var(--primary)' }}>The Peace Formula</h2>
         <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', lineHeight: '1.8', marginBottom: '3rem' }}>
           Following Krishna's teachings brings immense practical benefits to daily life. By taking up the chanting of the Maha Mantra and adhering to a pure lifestyle, devotees experience complete mental peace, freedom from material anxieties, and eternal transcendental bliss. You learn to live in the world without being affected by its chaotic waves.
         </p>
      </div>

      {/* Teachings Features Grid */}
      <div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
          {features.map((feature, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: feature.delay }}
              whileHover={{ y: -10 }}
              className="glass" 
              style={{ 
                padding: '2rem', 
                textAlign: 'center', 
                background: 'rgba(255, 255, 255, 0.8)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
              }}
            >
              <div style={{ 
                width: '60px', 
                height: '60px', 
                borderRadius: '50%', 
                background: 'linear-gradient(135deg, rgba(26, 75, 132, 0.1), rgba(255, 215, 0, 0.1))',
                display: 'grid',
                placeItems: 'center',
                marginBottom: '1.5rem'
              }}>
                <feature.icon size={28} color="var(--primary)" />
              </div>
              <h4 style={{ fontSize: '1.3rem', fontWeight: '700', marginBottom: '1rem' }}>{feature.title}</h4>
              <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '1rem' }}>
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Daily Quote Section */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="glass"
        style={{ 
          padding: '4rem 3rem', 
          textAlign: 'center',
          background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
          color: '#fff',
          borderRadius: '30px',
          marginBottom: '2rem'
        }}
      >
        <Compass size={48} color="#fff" style={{ marginBottom: '2rem', opacity: 0.8 }} />
        <h3 style={{ fontSize: '2rem', fontWeight: '600', fontStyle: 'italic', maxWidth: '800px', margin: '0 auto 1.5rem auto', lineHeight: '1.6' }}>
          "Abandon all varieties of religion and just surrender unto Me. I shall deliver you from all sinful reactions. Do not fear."
        </h3>
        <p style={{ color: 'rgba(255,255,255,0.8)', fontWeight: '700', fontSize: '1.2rem', letterSpacing: '2px', textTransform: 'uppercase' }}>
          — Supreme Lord Krishna (Bhagavad Gita 18.66)
        </p>
      </motion.div>

    </div>
  );
};

export default Dashboard;
