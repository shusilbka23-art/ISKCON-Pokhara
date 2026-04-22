import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, Users, CheckCircle, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import axios from 'axios';

const Events = () => {
  const { user } = useAuth();
  const { toastSuccess, toastError, toastInfo } = useToast();
  const [events, setEvents] = useState([]);
  const [myRegistrations, setMyRegistrations] = useState([]);

  useEffect(() => {
    fetchEvents();
    if (user) {
      fetchMyRegistrations();
    }
  }, [user]);

  const fetchEvents = async () => {
    try {
      const response = await axios.get('/api/events');
      setEvents(response.data);
    } catch (error) {
      console.error('Error fetching events:', error);
    }
  };

  const fetchMyRegistrations = async () => {
    try {
      const response = await axios.get('/api/events/my-registrations');
      setMyRegistrations(response.data);
    } catch (error) {
      console.error('Error fetching registrations:', error);
    }
  };

  const toggleRegistration = async (eventId) => {
    if (!user) {
      toastError('Please log in to register for events.');
      return;
    }
    try {
      const response = await axios.post(`/api/events/${eventId}/register`);
      const isNowRegistered = !myRegistrations.includes(eventId);
      
      if (isNowRegistered) {
        setMyRegistrations([...myRegistrations, eventId]);
        toastSuccess('Successfully registered for the event!');
      } else {
        setMyRegistrations(myRegistrations.filter(id => id !== eventId));
        toastInfo('Registration cancelled.');
      }
      
      setEvents(events.map(ev => ev.id === eventId ? response.data : ev));
    } catch (error) {
      toastError('Failed to update registration.');
    }
  };

  const getImageUrl = (url) => {
    if (!url) return '';
    return url.startsWith('http') ? url : `http://localhost:8081${url}`;
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingEvents = events.filter(event => {
    const eventDate = new Date(event.eventDate);
    // Ignore time zone nuances by comparing strictly the YYYY-MM-DD
    eventDate.setHours(0,0,0,0);
    return eventDate >= today;
  }).sort((a, b) => {
    const dateTimeA = new Date(`${a.eventDate}T${a.eventTime || '00:00'}`);
    const dateTimeB = new Date(`${b.eventDate}T${b.eventTime || '00:00'}`);
    return dateTimeA.getTime() - dateTimeB.getTime();
  });

  return (
    <div style={{ padding: '2rem 1rem', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* Header & Notice */}
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <h1 style={{ fontSize: '3.5rem', fontWeight: '900', color: 'var(--primary)', marginBottom: '1rem' }}>Temple Events</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', maxWidth: '700px', margin: '0 auto' }}>
          Join our upcoming spiritual gatherings, festivals, and classes.
        </p>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass"
          style={{ 
            maxWidth: '800px', 
            margin: '2rem auto 0 auto', 
            padding: '1.5rem 2rem', 
            background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.05), rgba(26, 75, 132, 0.1))',
            borderLeft: '4px solid var(--primary)',
            textAlign: 'left',
            display: 'flex',
            gap: '1.5rem',
            alignItems: 'center'
          }}
        >
          <AlertTriangle size={40} color="var(--primary)" style={{ flexShrink: 0 }} />
          <div>
            <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-primary)', fontSize: '1.2rem' }}>Please RSVP for Important Preparation</h3>
            <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              We humbly request all devotees to <strong>Register</strong> if they plan to attend. 
              Knowing the accurate attendee count allows our kitchen sevaks to prepare exactly enough <em>Prasadam</em>, 
              ensuring that everyone is fed while preventing any valuable resources or food from going to waste.
            </p>
          </div>
        </motion.div>
      </div>

      {/* Events Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '2.5rem' }}>
        {upcomingEvents.map((event, index) => {
          const isRegistered = myRegistrations.includes(event.id);
          
          return (
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              key={event.id}
              className="glass"
              style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
            >
              <div style={{ height: '200px', position: 'relative' }}>
                {event.imageUrl ? (
                  <img src={getImageUrl(event.imageUrl)} alt={event.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ width: '100%', height: '100%', background: 'var(--primary)', opacity: 0.1 }} />
                )}
                {isRegistered && (
                  <div style={{ position: 'absolute', top: '15px', right: '15px', background: '#10b981', color: '#fff', padding: '6px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 4px 10px rgba(0,0,0,0.2)' }}>
                    <CheckCircle size={14} /> Registered
                  </div>
                )}
              </div>

              <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                <h3 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '1rem', color: 'var(--text-primary)' }}>{event.title}</h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-secondary)' }}>
                    <Calendar size={18} color="var(--primary)" /> 
                    <span style={{ fontWeight: '500' }}>{event.eventDate}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-secondary)' }}>
                    <Clock size={18} color="var(--primary)" /> 
                    <span style={{ fontWeight: '500' }}>{event.eventTime}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-secondary)' }}>
                    <MapPin size={18} color="var(--primary)" /> 
                    <span style={{ fontWeight: '500' }}>ISKCON Center</span>
                  </div>
                </div>

                <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: '2rem', flexGrow: 1 }}>
                  {event.description}
                </p>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--glass-border)', paddingTop: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontWeight: '600' }}>
                    <Users size={20} color="var(--text-secondary)" />
                    <span>{event.registrationCount} Attending</span>
                  </div>
                  <button 
                    onClick={() => toggleRegistration(event.id)}
                    style={{ 
                      padding: '10px 20px', 
                      borderRadius: '8px', 
                      background: isRegistered ? 'rgba(239, 68, 68, 0.1)' : 'var(--primary)', 
                      color: isRegistered ? '#ef4444' : '#fff', 
                      border: 'none', 
                      fontWeight: '700', 
                      cursor: 'pointer',
                      transition: 'var(--transition)',
                      boxShadow: isRegistered ? 'none' : '0 4px 10px var(--primary-glow)'
                    }}
                  >
                    {isRegistered ? 'Cancel RSVP' : 'Register Now'}
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
      
      {upcomingEvents.length === 0 && (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
          <Calendar size={48} style={{ opacity: 0.5, marginBottom: '1rem' }} />
          <h3>No events currently scheduled</h3>
          <p>Please check back later for upcoming spiritual programs.</p>
        </div>
      )}
    </div>
  );
};

export default Events;
