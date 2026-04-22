import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart3, Users, FileText, LogOut, Search, Plus, Trash2, Calendar, User, ShieldCheck, 
  Image as ImageIcon, X, Send, Edit, Heart, MessageSquare, Home, CalendarRange, Clock, MapPin,
  Filter, UserPlus, Mail, IndianRupee, TrendingUp, Gift, CalendarCheck, Newspaper, ThumbsUp, MessageCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ConfirmModal from '../components/ConfirmModal';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const { toastSuccess, toastError, toastInfo } = useToast();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('analytics');
  
  // Dashboard Data
  const [blogs, setBlogs] = useState([]);
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState({ 
    devotees: 0, admins: 0, totalUsers: 0,
    donationToday: 0, donationThisMonth: 0, donationLifetime: 0,
    eventRegistrationsToday: 0, eventRegistrationsThisMonth: 0,
    upcomingEventsCount: 0,
    totalBlogs: 0, totalLikes: 0, totalComments: 0
  });
  const [registrations, setRegistrations] = useState([]);
  const [devotees, setDevotees] = useState([]);
  const [devoteeSearchTerm, setDevoteeSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  // Forms and Modals
  const [newBlog, setNewBlog] = useState({ title: '', content: '' });
  const [editingBlog, setEditingBlog] = useState(null);
  const [selectedImages, setSelectedImages] = useState([]);
  const [previews, setPreviews] = useState([]);

  const [newEvent, setNewEvent] = useState({ title: '', description: '', eventDate: '', eventTime: '' });
  const [editingEvent, setEditingEvent] = useState(null);
  const [eventImage, setEventImage] = useState(null);
  const [eventPreview, setEventPreview] = useState(null);

  const [loading, setLoading] = useState(false);
  const [modalConfig, setModalConfig] = useState({ isOpen: false, title: '', message: '', onConfirm: null });
  const [viewingRegistrationsEventId, setViewingRegistrationsEventId] = useState(null);

  useEffect(() => {
    fetchBlogs();
    fetchStats();
    fetchEvents();
    fetchDevotees();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchBlogs = async () => {
    try {
      const response = await axios.get('/api/blogs');
      setBlogs(response.data);
    } catch (error) {
      console.error('Error fetching blogs:', error);
    }
  };

  const fetchEvents = async () => {
    try {
      const response = await axios.get('/api/events');
      setEvents(response.data);
    } catch (error) {
      console.error('Error fetching events:', error);
    }
  };

  const fetchEventRegistrations = async (eventId) => {
    try {
      const response = await axios.get(`/api/events/${eventId}/registrations`);
      setRegistrations(response.data);
      setViewingRegistrationsEventId(eventId);
    } catch (error) {
      toastError('Failed to fetch event registrations');
    }
  };

  const fetchDevotees = async () => {
    try {
      const response = await axios.get('/api/users');
      setDevotees(response.data);
    } catch (error) {
      console.error('Error fetching devotees:', error);
    }
  };

  const executePromoteUser = async (userToPromote) => {
    setModalConfig({ ...modalConfig, isOpen: false });
    try {
      await axios.put(`/api/users/${userToPromote.id}/role`, "ADMIN", {
        headers: { 'Content-Type': 'application/json' }
      });
      toastSuccess(`${userToPromote.fullName} is now an Admin!`);
      fetchDevotees();
      fetchStats();
    } catch (error) {
      toastError('Failed to promote user');
    }
  };

  const handlePromoteUser = (devotee) => {
    setModalConfig({
      isOpen: true,
      title: 'Promote to Admin?',
      message: `Are you sure you want to promote ${devotee.fullName} to Administrator? This will give them full access to manage the temple portal.`,
      onConfirm: () => executePromoteUser(devotee)
    });
  };

  const executeDeleteUser = async (userId) => {
    setModalConfig({ ...modalConfig, isOpen: false });
    try {
      await axios.delete(`/api/users/${userId}`);
      toastSuccess('Devotee removed successfully');
      fetchDevotees();
      fetchStats();
    } catch (error) {
      const msg = error.response?.data || 'Failed to delete user';
      toastError(msg);
    }
  };

  const handleDeleteUser = (devotee) => {
    if (devotee.role === 'ADMIN') {
        toastError("Safety Policy: Other administrators cannot be deleted.");
        return;
    }
    setModalConfig({
      isOpen: true,
      title: 'Remove Devotee?',
      message: `Are you sure you want to remove ${devotee.fullName} from the system? This action cannot be undone.`,
      onConfirm: () => executeDeleteUser(devotee.id)
    });
  };

  // ----- Blog Handlers -----
  const handleBlogImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (selectedImages.length + files.length > 10) {
      toastError('You can only upload up to 10 images.');
      return;
    }
    const newSelected = [...selectedImages, ...files];
    setSelectedImages(newSelected);
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setPreviews([...previews, ...newPreviews]);
    e.target.value = '';
  };

  const removeBlogImage = (index) => {
    setSelectedImages(selectedImages.filter((_, i) => i !== index));
    setPreviews(previews.filter((_, i) => i !== index));
  };

  const removeExistingBlogImage = (url) => {
    setEditingBlog({ ...editingBlog, imageUrls: editingBlog.imageUrls.filter(u => u !== url) });
  };

  const executeSaveBlog = async () => {
    setModalConfig({ ...modalConfig, isOpen: false });
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', newBlog.title);
      formData.append('content', newBlog.content);
      
      if (editingBlog) {
        editingBlog.imageUrls?.forEach(url => formData.append('keepImages', url));
        selectedImages.forEach(image => formData.append('newImages', image));
        await axios.put(`/api/blogs/${editingBlog.id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' }});
        toastSuccess('Post updated successfully!');
      } else {
        formData.append('author', user?.fullName || 'Admin');
        selectedImages.forEach(image => formData.append('images', image));
        await axios.post('/api/blogs', formData, { headers: { 'Content-Type': 'multipart/form-data' }});
        toastSuccess('Post published successfully!');
      }
      setNewBlog({ title: '', content: '' }); setEditingBlog(null); setSelectedImages([]); setPreviews([]);
      fetchBlogs(); fetchStats();
    } catch (error) {
      toastError('Failed to save post.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBlog = (e) => {
    e.preventDefault();
    if (!newBlog.title || !newBlog.content) return;
    setModalConfig({
      isOpen: true,
      title: editingBlog ? 'Update Post?' : 'Publish Post?',
      message: editingBlog ? 'Are you sure you want to update this post?' : 'Are you sure you want to publish this post to the community?',
      onConfirm: executeSaveBlog
    });
  };

  const executeDeleteBlog = async (id) => {
    setModalConfig({ ...modalConfig, isOpen: false });
    try {
      await axios.delete(`/api/blogs/${id}`);
      toastSuccess('Post deleted successfully!');
      fetchBlogs();
    } catch (error) { toastError('Failed to delete post.'); }
  };

  const handleDeleteBlog = (id) => {
    setModalConfig({
      isOpen: true, title: 'Delete Post?', message: 'Are you sure you want to permanently delete this post?',
      onConfirm: () => executeDeleteBlog(id)
    });
  };

  // ----- Event Handlers -----
  const handleEventImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEventImage(file);
      setEventPreview(URL.createObjectURL(file));
    }
    e.target.value = '';
  };

  const executeSaveEvent = async () => {
    setModalConfig({ ...modalConfig, isOpen: false });
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', newEvent.title);
      formData.append('description', newEvent.description);
      formData.append('eventDate', newEvent.eventDate);
      formData.append('eventTime', newEvent.eventTime);
      if (eventImage) formData.append('image', eventImage);

      if (editingEvent) {
        if (!eventImage && editingEvent.imageUrl) formData.append('keepImage', editingEvent.imageUrl);
        await axios.put(`/api/events/${editingEvent.id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' }});
        toastSuccess('Event updated successfully!');
      } else {
        await axios.post('/api/events', formData, { headers: { 'Content-Type': 'multipart/form-data' }});
        toastSuccess('Event created successfully!');
      }
      setNewEvent({ title: '', description: '', eventDate: '', eventTime: '' });
      setEditingEvent(null); setEventImage(null); setEventPreview(null);
      fetchEvents();
    } catch (error) { toastError('Failed to save event.'); } 
    finally { setLoading(false); }
  };

  const handleCreateEvent = (e) => {
    e.preventDefault();
    if (!newEvent.title || !newEvent.description || !newEvent.eventDate || !newEvent.eventTime) {
      toastError("Please fill out all event fields.");
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(newEvent.eventDate);
    // Add offset for timezone differences since input type="date" parses as UTC
    selectedDate.setMinutes(selectedDate.getMinutes() + selectedDate.getTimezoneOffset());
    selectedDate.setHours(0, 0, 0, 0);
    
    // Only check past date limitation if creating a brand new event, not when editing
    if (!editingEvent && selectedDate < today) {
      toastError("Events cannot be scheduled in the past.");
      return;
    }

    setModalConfig({
      isOpen: true,
      title: editingEvent ? 'Update Event?' : 'Create Event?',
      message: editingEvent ? 'Are you sure you want to update this event details?' : 'Are you sure you want to create and publish this new event?',
      onConfirm: executeSaveEvent
    });
  };

  const executeDeleteEvent = async (id) => {
    setModalConfig({ ...modalConfig, isOpen: false });
    try {
      await axios.delete(`/api/events/${id}`);
      toastSuccess('Event deleted successfully!');
      fetchEvents();
    } catch (error) { toastError('Failed to delete event.'); }
  };

  const handleDeleteEvent = (id) => {
    setModalConfig({
      isOpen: true, title: 'Delete Event?', message: 'Are you sure you want to permanently delete this event?',
      onConfirm: () => executeDeleteEvent(id)
    });
  };

  const handleEditEvent = (event) => {
    setEditingEvent(event);
    setNewEvent({ title: event.title, description: event.description, eventDate: event.eventDate, eventTime: event.eventTime });
    setEventPreview(null);
    setEventImage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };


  const getImageUrl = (url) => {
    if (!url) return '';
    return url.startsWith('http') ? url : `http://localhost:8081${url}`;
  };

  const SidebarItem = ({ icon: Icon, label, id }) => (
    <div 
      onClick={() => setActiveTab(id)}
      style={{
        display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 20px', cursor: 'pointer', borderRadius: '14px', marginBottom: '8px',
        backgroundColor: activeTab === id ? 'var(--primary)' : 'transparent',
        color: activeTab === id ? '#fff' : 'var(--text-secondary)',
        transition: 'all 0.3s ease', fontWeight: activeTab === id ? '700' : '500',
        boxShadow: activeTab === id ? '0 10px 20px rgba(26,75,132, 0.4)' : 'none'
      }}
    >
      <Icon size={20} /> <span>{label}</span>
    </div>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f0f4f8' }}>
      
      {/* Sidebar - Theme matches ISKCON Vibe */}
      <div style={{ 
        width: '300px', backgroundColor: 'var(--glass-bg)', borderRight: '1px solid var(--glass-border)', padding: '2rem', display: 'flex', flexDirection: 'column', position: 'fixed', height: '100vh', zIndex: 10,
        boxShadow: '4px 0 24px rgba(0,0,0,0.05)'
      }}>
        <div style={{ marginBottom: '3rem', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '45px', height: '45px', background: 'linear-gradient(135deg, var(--primary), var(--accent))', borderRadius: '14px', display: 'grid', placeItems: 'center', boxShadow: '0 8px 16px rgba(26,75,132, 0.3)' }}>
            <ShieldCheck color="#fff" size={24} />
          </div>
          <div>
             <span style={{ fontSize: '1.2rem', fontWeight: '900', color: 'var(--primary)', display: 'block' }}>Admin Portal</span>
             <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>ISKCON Management</span>
          </div>
        </div>

        <nav style={{ flex: 1 }}>
          <SidebarItem icon={BarChart3} label="Dashboard" id="analytics" />
          <SidebarItem icon={FileText} label="Manage Blogs" id="blogs" />
          <SidebarItem icon={CalendarRange} label="Manage Events" id="events" />
          <SidebarItem icon={Users} label="Devotees" id="devotees" />
        </nav>

        <button 
          onClick={() => navigate('/home')}
          style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 20px', cursor: 'pointer', border: '1px solid var(--glass-border)', background: '#fff', color: 'var(--text-secondary)', marginBottom: '12px', width: '100%', fontWeight: '600', borderRadius: '14px', transition: 'var(--transition)' }}
        >
          <Home size={20} color="var(--primary)" /> <span>Return to Home</span>
        </button>
        <button 
          onClick={logout}
          style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 20px', cursor: 'pointer', border: 'none', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', width: '100%', borderRadius: '14px', fontWeight: '600', transition: 'var(--transition)' }}
        >
          <LogOut size={20} /> <span>Logout</span>
        </button>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, marginLeft: '300px', padding: '3rem 4rem' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
          <div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: '800', marginBottom: '8px', color: 'var(--text-primary)' }}>
              {activeTab === 'analytics' ? 'Dashboard Overview' : activeTab === 'blogs' ? 'Community Blogs' : activeTab === 'events' ? 'Temple Events' : 'Manage Devotees'}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>Welcome back to the spiritual hub, <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{user?.fullName || 'Admin'}</span></p>
          </div>
        </header>

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            
            {/* Section: Donation Overview */}
            <div style={{ marginBottom: '2.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
                <div style={{ width: '4px', height: '28px', background: 'linear-gradient(180deg, #f59e0b, #d97706)', borderRadius: '4px' }} />
                <h2 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>Donation Overview</h2>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
                {/* Today */}
                <div className="glass" style={{ padding: '2rem', position: 'relative', overflow: 'hidden', borderTop: '4px solid #f59e0b', transition: 'transform 0.3s ease, box-shadow 0.3s ease' }}
                  onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(245, 158, 11, 0.2)'; }}
                  onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                >
                  <div style={{ position: 'absolute', top: '15px', right: '15px', width: '48px', height: '48px', background: 'linear-gradient(135deg, #fef3c7, #fde68a)', borderRadius: '14px', display: 'grid', placeItems: 'center' }}>
                    <IndianRupee size={22} color="#d97706" />
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Today's Donations</span>
                  <div style={{ fontSize: '2.5rem', fontWeight: '900', color: 'var(--text-primary)', marginTop: '10px', display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                    <span style={{ fontSize: '1.2rem', color: '#d97706' }}>Rs.</span>
                    {Number(stats.donationToday).toLocaleString()}
                  </div>
                </div>

                {/* This Month */}
                <div className="glass" style={{ padding: '2rem', position: 'relative', overflow: 'hidden', borderTop: '4px solid #10b981', transition: 'transform 0.3s ease, box-shadow 0.3s ease' }}
                  onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(16, 185, 129, 0.2)'; }}
                  onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                >
                  <div style={{ position: 'absolute', top: '15px', right: '15px', width: '48px', height: '48px', background: 'linear-gradient(135deg, #d1fae5, #a7f3d0)', borderRadius: '14px', display: 'grid', placeItems: 'center' }}>
                    <TrendingUp size={22} color="#059669" />
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>This Month</span>
                  <div style={{ fontSize: '2.5rem', fontWeight: '900', color: 'var(--text-primary)', marginTop: '10px', display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                    <span style={{ fontSize: '1.2rem', color: '#059669' }}>Rs.</span>
                    {Number(stats.donationThisMonth).toLocaleString()}
                  </div>
                </div>

                {/* Lifetime */}
                <div className="glass" style={{ padding: '2rem', position: 'relative', overflow: 'hidden', borderTop: '4px solid #8b5cf6', transition: 'transform 0.3s ease, box-shadow 0.3s ease' }}
                  onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(139, 92, 246, 0.2)'; }}
                  onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                >
                  <div style={{ position: 'absolute', top: '15px', right: '15px', width: '48px', height: '48px', background: 'linear-gradient(135deg, #ede9fe, #ddd6fe)', borderRadius: '14px', display: 'grid', placeItems: 'center' }}>
                    <Gift size={22} color="#7c3aed" />
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Lifetime Total</span>
                  <div style={{ fontSize: '2.5rem', fontWeight: '900', color: 'var(--text-primary)', marginTop: '10px', display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                    <span style={{ fontSize: '1.2rem', color: '#7c3aed' }}>Rs.</span>
                    {Number(stats.donationLifetime).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Section: Users & Community */}
            <div style={{ marginBottom: '2.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
                <div style={{ width: '4px', height: '28px', background: 'linear-gradient(180deg, var(--primary), var(--accent))', borderRadius: '4px' }} />
                <h2 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>Users & Community</h2>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
                {/* Total Users */}
                <div className="glass" style={{ padding: '2rem', position: 'relative', overflow: 'hidden', borderTop: '4px solid var(--primary)', transition: 'transform 0.3s ease, box-shadow 0.3s ease' }}
                  onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(26, 75, 132, 0.2)'; }}
                  onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                >
                  <div style={{ position: 'absolute', top: '15px', right: '15px', width: '48px', height: '48px', background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)', borderRadius: '14px', display: 'grid', placeItems: 'center' }}>
                    <Users size={22} color="var(--primary)" />
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Users</span>
                  <div style={{ fontSize: '2.8rem', fontWeight: '900', color: 'var(--text-primary)', marginTop: '10px' }}>
                    {stats.totalUsers}
                  </div>
                </div>

                {/* Devotees */}
                <div className="glass" style={{ padding: '2rem', position: 'relative', overflow: 'hidden', borderTop: '4px solid #06b6d4', transition: 'transform 0.3s ease, box-shadow 0.3s ease' }}
                  onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(6, 182, 212, 0.2)'; }}
                  onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                >
                  <div style={{ position: 'absolute', top: '15px', right: '15px', width: '48px', height: '48px', background: 'linear-gradient(135deg, #cffafe, #a5f3fc)', borderRadius: '14px', display: 'grid', placeItems: 'center' }}>
                    <User size={22} color="#0891b2" />
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Devotees (Users)</span>
                  <div style={{ fontSize: '2.8rem', fontWeight: '900', color: 'var(--text-primary)', marginTop: '10px' }}>
                    {stats.devotees}
                  </div>
                </div>

                {/* Admins */}
                <div className="glass" style={{ padding: '2rem', position: 'relative', overflow: 'hidden', borderTop: '4px solid #ec4899', transition: 'transform 0.3s ease, box-shadow 0.3s ease' }}
                  onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(236, 72, 153, 0.2)'; }}
                  onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                >
                  <div style={{ position: 'absolute', top: '15px', right: '15px', width: '48px', height: '48px', background: 'linear-gradient(135deg, #fce7f3, #fbcfe8)', borderRadius: '14px', display: 'grid', placeItems: 'center' }}>
                    <ShieldCheck size={22} color="#db2777" />
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>System Admins</span>
                  <div style={{ fontSize: '2.8rem', fontWeight: '900', color: 'var(--text-primary)', marginTop: '10px' }}>
                    {stats.admins}
                  </div>
                </div>
              </div>
            </div>

            {/* Section: Events & Registrations */}
            <div style={{ marginBottom: '2.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
                <div style={{ width: '4px', height: '28px', background: 'linear-gradient(180deg, #f97316, #ea580c)', borderRadius: '4px' }} />
                <h2 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>Events & Registrations</h2>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
                {/* Registrations Today */}
                <div className="glass" style={{ padding: '2rem', position: 'relative', overflow: 'hidden', borderTop: '4px solid #f97316', transition: 'transform 0.3s ease, box-shadow 0.3s ease' }}
                  onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(249, 115, 22, 0.2)'; }}
                  onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                >
                  <div style={{ position: 'absolute', top: '15px', right: '15px', width: '48px', height: '48px', background: 'linear-gradient(135deg, #ffedd5, #fed7aa)', borderRadius: '14px', display: 'grid', placeItems: 'center' }}>
                    <CalendarCheck size={22} color="#ea580c" />
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Registrations Today</span>
                  <div style={{ fontSize: '2.8rem', fontWeight: '900', color: 'var(--text-primary)', marginTop: '10px' }}>
                    {stats.eventRegistrationsToday}
                  </div>
                </div>

                {/* Registrations This Month */}
                <div className="glass" style={{ padding: '2rem', position: 'relative', overflow: 'hidden', borderTop: '4px solid #14b8a6', transition: 'transform 0.3s ease, box-shadow 0.3s ease' }}
                  onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(20, 184, 166, 0.2)'; }}
                  onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                >
                  <div style={{ position: 'absolute', top: '15px', right: '15px', width: '48px', height: '48px', background: 'linear-gradient(135deg, #ccfbf1, #99f6e4)', borderRadius: '14px', display: 'grid', placeItems: 'center' }}>
                    <CalendarRange size={22} color="#0d9488" />
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Registrations This Month</span>
                  <div style={{ fontSize: '2.8rem', fontWeight: '900', color: 'var(--text-primary)', marginTop: '10px' }}>
                    {stats.eventRegistrationsThisMonth}
                  </div>
                </div>

                {/* Upcoming Events */}
                <div className="glass" style={{ padding: '2rem', position: 'relative', overflow: 'hidden', borderTop: '4px solid #6366f1', transition: 'transform 0.3s ease, box-shadow 0.3s ease' }}
                  onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(99, 102, 241, 0.2)'; }}
                  onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                >
                  <div style={{ position: 'absolute', top: '15px', right: '15px', width: '48px', height: '48px', background: 'linear-gradient(135deg, #e0e7ff, #c7d2fe)', borderRadius: '14px', display: 'grid', placeItems: 'center' }}>
                    <Calendar size={22} color="#4f46e5" />
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Upcoming Events</span>
                  <div style={{ fontSize: '2.8rem', fontWeight: '900', color: 'var(--text-primary)', marginTop: '10px' }}>
                    {stats.upcomingEventsCount}
                  </div>
                </div>
              </div>
            </div>

            {/* Section: Blog Engagement */}
            <div style={{ marginBottom: '2.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
                <div style={{ width: '4px', height: '28px', background: 'linear-gradient(180deg, #ef4444, #dc2626)', borderRadius: '4px' }} />
                <h2 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>Blog Engagement</h2>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
                {/* Total Blogs */}
                <div className="glass" style={{ padding: '2rem', position: 'relative', overflow: 'hidden', borderTop: '4px solid #3b82f6', transition: 'transform 0.3s ease, box-shadow 0.3s ease' }}
                  onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(59, 130, 246, 0.2)'; }}
                  onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                >
                  <div style={{ position: 'absolute', top: '15px', right: '15px', width: '48px', height: '48px', background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)', borderRadius: '14px', display: 'grid', placeItems: 'center' }}>
                    <Newspaper size={22} color="#2563eb" />
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Blogs</span>
                  <div style={{ fontSize: '2.8rem', fontWeight: '900', color: 'var(--text-primary)', marginTop: '10px' }}>
                    {stats.totalBlogs}
                  </div>
                </div>

                {/* Total Likes */}
                <div className="glass" style={{ padding: '2rem', position: 'relative', overflow: 'hidden', borderTop: '4px solid #ef4444', transition: 'transform 0.3s ease, box-shadow 0.3s ease' }}
                  onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(239, 68, 68, 0.2)'; }}
                  onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                >
                  <div style={{ position: 'absolute', top: '15px', right: '15px', width: '48px', height: '48px', background: 'linear-gradient(135deg, #fee2e2, #fecaca)', borderRadius: '14px', display: 'grid', placeItems: 'center' }}>
                    <ThumbsUp size={22} color="#dc2626" />
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Likes</span>
                  <div style={{ fontSize: '2.8rem', fontWeight: '900', color: 'var(--text-primary)', marginTop: '10px' }}>
                    {stats.totalLikes}
                  </div>
                </div>

                {/* Total Comments */}
                <div className="glass" style={{ padding: '2rem', position: 'relative', overflow: 'hidden', borderTop: '4px solid #a855f7', transition: 'transform 0.3s ease, box-shadow 0.3s ease' }}
                  onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(168, 85, 247, 0.2)'; }}
                  onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                >
                  <div style={{ position: 'absolute', top: '15px', right: '15px', width: '48px', height: '48px', background: 'linear-gradient(135deg, #f3e8ff, #e9d5ff)', borderRadius: '14px', display: 'grid', placeItems: 'center' }}>
                    <MessageCircle size={22} color="#9333ea" />
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Comments</span>
                  <div style={{ fontSize: '2.8rem', fontWeight: '900', color: 'var(--text-primary)', marginTop: '10px' }}>
                    {stats.totalComments}
                  </div>
                </div>
              </div>
            </div>

          </motion.div>
        )}

        {/* Events Tab */}
        {activeTab === 'events' && (
          <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
             {/* Event Creation Form */}
             <div className="glass" style={{ padding: '2rem', border: editingEvent ? '2px solid var(--primary)' : '1px solid var(--glass-border)' }}>
               {editingEvent && (
                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', background: 'rgba(26, 75, 132, 0.1)', padding: '12px 20px', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                       <Edit size={20} color="var(--primary)" />
                       <span style={{ fontWeight: '700', color: 'var(--primary)', fontSize: '1.1rem' }}>Editing Event</span>
                    </div>
                    <button onClick={() => { setEditingEvent(null); setNewEvent({ title: '', description: '', eventDate: '', eventTime: '' }); setEventPreview(null); }} className="btn-primary" style={{ background: '#ef4444', padding: '6px 16px', fontSize: '0.9rem' }}>Cancel</button>
                 </div>
               )}
               
               <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <input type="text" placeholder="Event Title (e.g. Sunday Love Feast)" style={{ width: '100%', border: 'none', background: 'rgba(0,0,0,0.03)', padding: '16px 20px', borderRadius: '12px', fontSize: '1.3rem', fontWeight: '800', outline: 'none' }} value={newEvent.title} onChange={(e) => setNewEvent({...newEvent, title: e.target.value})} />
                  <textarea placeholder="Event Description and Details..." style={{ width: '100%', border: 'none', background: 'rgba(0,0,0,0.03)', padding: '16px 20px', borderRadius: '12px', fontSize: '1.1rem', outline: 'none', resize: 'none', minHeight: '120px' }} value={newEvent.description} onChange={(e) => setNewEvent({...newEvent, description: e.target.value})} />
                  
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <div style={{ flex: 1 }}>
                       <label style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 'bold', marginBottom: '8px', display: 'block' }}>Date</label>
                       <input 
                         type="date" 
                         min={new Date().toISOString().split('T')[0]}
                         style={{ width: '100%', border: 'none', background: 'rgba(0,0,0,0.03)', padding: '14px', borderRadius: '12px', outline: 'none', fontSize: '1rem' }} 
                         value={newEvent.eventDate} 
                         onChange={(e) => setNewEvent({...newEvent, eventDate: e.target.value})} 
                       />
                    </div>
                    <div style={{ flex: 1 }}>
                       <label style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 'bold', marginBottom: '8px', display: 'block' }}>Time</label>
                       <input type="time" style={{ width: '100%', border: 'none', background: 'rgba(0,0,0,0.03)', padding: '14px', borderRadius: '12px', outline: 'none', fontSize: '1rem' }} value={newEvent.eventTime} onChange={(e) => setNewEvent({...newEvent, eventTime: e.target.value})} />
                    </div>
                  </div>

                  {/* Image Upload Area */}
                  {eventPreview || (editingEvent && editingEvent.imageUrl) ? (
                    <div style={{ position: 'relative', height: '250px', borderRadius: '12px', overflow: 'hidden' }}>
                       <img src={eventPreview || getImageUrl(editingEvent.imageUrl)} alt="event preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                       <button onClick={() => { setEventImage(null); setEventPreview(null); if(editingEvent) setEditingEvent({...editingEvent, imageUrl: null}); }} style={{ position: 'absolute', top: '10px', right: '10px', background: 'rgba(239, 68, 68, 0.9)', color: '#fff', border: 'none', padding: '8px', borderRadius: '50%', cursor: 'pointer' }}>
                         <X size={20} />
                       </button>
                    </div>
                  ) : (
                    <label style={{ height: '150px', borderRadius: '12px', border: '2px dashed var(--glass-border)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', background: 'rgba(0,0,0,0.02)', color: 'var(--text-secondary)' }}>
                       <ImageIcon size={32} style={{ marginBottom: '10px' }} />
                       <span style={{ fontWeight: '600' }}>Upload Cover Image</span>
                       <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleEventImageChange} />
                    </label>
                  )}

                  <button onClick={handleCreateEvent} disabled={loading} className="btn-primary" style={{ padding: '14px', fontSize: '1.1rem', marginTop: '1rem' }}>
                    {loading ? 'Saving...' : editingEvent ? 'Update Event' : 'Publish Event'}
                  </button>
               </div>
             </div>

             {/* Events List */}
             <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--text-primary)', borderBottom: '3px solid var(--primary)', paddingBottom: '10px', width: 'fit-content' }}>Scheduled Events</h2>
                
                {events.map((event) => (
                  <div key={event.id} className="glass" style={{ padding: '0', display: 'flex', overflow: 'hidden', alignItems: 'stretch' }}>
                     <div style={{ width: '200px', background: '#eee' }}>
                       {event.imageUrl ? <img src={getImageUrl(event.imageUrl)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '100%', background: 'var(--primary)', opacity: 0.1 }} />}
                     </div>
                     <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <h3 style={{ fontSize: '1.4rem', fontWeight: '800', margin: '0 0 10px 0' }}>{event.title}</h3>
                          <div style={{ display: 'flex', gap: '10px' }}>
                            <button onClick={() => handleEditEvent(event)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)' }}><Edit size={20} /></button>
                            <button onClick={() => handleDeleteEvent(event.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}><Trash2 size={20} /></button>
                          </div>
                       </div>
                       
                       <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', flex: 1 }}>{event.description}</p>
                       
                       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.03)', padding: '10px 15px', borderRadius: '10px' }}>
                          <div style={{ display: 'flex', gap: '15px', fontWeight: '600', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Calendar size={16} color="var(--primary)" /> {event.eventDate}</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Clock size={16} color="var(--primary)" /> {event.eventTime}</span>
                          </div>
                          
                          <button onClick={() => fetchEventRegistrations(event.id)} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--primary)', color: '#fff', border: 'none', padding: '6px 14px', borderRadius: '20px', cursor: 'pointer', fontWeight: 'bold' }}>
                            <Users size={16} /> View Registrations ({event.registrationCount})
                          </button>
                       </div>

                       {/* Expanded Registrations View */}
                       {viewingRegistrationsEventId === event.id && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ marginTop: '1.5rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1.5rem' }}>
                             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <h4 style={{ fontWeight: '700' }}>Registered Devotees</h4>
                                <button onClick={() => setViewingRegistrationsEventId(null)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}><X size={20} /></button>
                             </div>
                             {registrations.length === 0 ? (
                               <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>No one has registered yet.</p>
                             ) : (
                               <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                 {registrations.map(reg => (
                                   <div key={reg.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 15px', background: '#fff', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                                      <div>
                                        <p style={{ margin: '0 0 4px 0', fontWeight: 'bold' }}>{reg.fullName}</p>
                                        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{reg.email}</p>
                                      </div>
                                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>RSVPed on: {new Date(reg.registeredAt).toLocaleDateString()}</span>
                                   </div>
                                 ))}
                               </div>
                             )}
                          </motion.div>
                       )}

                     </div>
                  </div>
                ))}
             </div>
          </div>
        )}

        {/* Blogs Tab (Kept simplified for brevity, utilizing same aesthetic structures) */}
        {activeTab === 'blogs' && (
           <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
              <div className="glass" style={{ padding: '2rem', border: editingBlog ? '2px solid var(--primary)' : '1px solid var(--glass-border)' }}>
                 {/* Existing Blog Form UI */}
                 {editingBlog && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', background: 'rgba(26, 75, 132, 0.1)', padding: '12px 20px', borderRadius: '12px' }}>
                       <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><Edit size={20} color="var(--primary)" /><span style={{ fontWeight: '700', color: 'var(--primary)', fontSize: '1.1rem' }}>Editing Post</span></div>
                       <button onClick={() => { setEditingBlog(null); setNewBlog({ title: '', content: '' }); }} className="btn-primary" style={{ background: '#ef4444', padding: '6px 16px', fontSize: '0.9rem' }}>Cancel</button>
                    </div>
                 )}
                 <div style={{ display: 'flex', gap: '15px' }}>
                     <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--accent))', display: 'grid', placeItems: 'center', color: '#fff', fontSize: '1.3rem', fontWeight: 'bold' }}>{user?.fullName?.charAt(0) || 'A'}</div>
                     <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <input type="text" placeholder="Post Title" style={{ width: '100%', border: 'none', background: 'rgba(0,0,0,0.03)', padding: '14px 20px', borderRadius: '12px', fontSize: '1.3rem', fontWeight: '800', outline: 'none' }} value={newBlog.title} onChange={(e) => setNewBlog({...newBlog, title: e.target.value})} />
                        <textarea placeholder="Share your spiritual realizations..." style={{ width: '100%', border: 'none', background: 'rgba(0,0,0,0.03)', padding: '14px 20px', borderRadius: '12px', fontSize: '1.1rem', outline: 'none', resize: 'none', minHeight: '120px' }} value={newBlog.content} onChange={(e) => setNewBlog({...newBlog, content: e.target.value})} />
                        
                        {(previews.length > 0 || (editingBlog?.imageUrls?.length > 0)) && (
                           <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '10px' }}>
                             {editingBlog?.imageUrls?.map((url, i) => (
                               <div key={`exist-${i}`} style={{ position: 'relative', aspectRatio: '1', borderRadius: '8px', overflow: 'hidden' }}>
                                 <img src={getImageUrl(url)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                 <button onClick={() => removeExistingBlogImage(url)} style={{ position: 'absolute', top: '4px', right: '4px', background: 'red', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer' }}><X size={12} /></button>
                               </div>
                             ))}
                             {previews.map((url, i) => (
                               <div key={`prev-${i}`} style={{ position: 'relative', aspectRatio: '1', borderRadius: '8px', overflow: 'hidden' }}>
                                 <img src={url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                 <button onClick={() => removeBlogImage(i)} style={{ position: 'absolute', top: '4px', right: '4px', background: 'red', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer' }}><X size={12} /></button>
                               </div>
                             ))}
                           </div>
                        )}
                        
                        <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                           <label style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 15px', borderRadius: '8px', cursor: 'pointer', background: 'rgba(0,0,0,0.03)', color: 'var(--text-secondary)', fontWeight: 'bold' }}>
                              <ImageIcon size={20} color="var(--primary)" /> Add Photos
                              <input type="file" multiple accept="image/*" style={{ display: 'none' }} onChange={handleBlogImageChange} />
                           </label>
                           <button onClick={handleCreateBlog} disabled={loading} className="btn-primary" style={{ padding: '10px 24px' }}>
                             {loading ? 'Saving...' : editingBlog ? 'Update' : 'Publish'}
                           </button>
                        </div>
                     </div>
                 </div>
              </div>

              {/* Blogs List Detailed View */}
              {blogs.map(blog => (
                 <div key={blog.id} className="glass" style={{ padding: '0', display: 'flex', overflow: 'hidden', alignItems: 'stretch' }}>
                    <div style={{ width: '200px', background: '#eee', flexShrink: 0 }}>
                      {blog.imageUrls && blog.imageUrls.length > 0 ? (
                        <img src={getImageUrl(blog.imageUrls[0])} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: '100%', height: '100%', background: 'var(--primary)', opacity: 0.1 }} />
                      )}
                    </div>
                    <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                           <h3 style={{ fontSize: '1.4rem', fontWeight: '800', margin: '0 0 10px 0' }}>{blog.title}</h3>
                           <div style={{ display: 'flex', gap: '10px' }}>
                             <button onClick={() => {setEditingBlog(blog); setNewBlog({title: blog.title, content: blog.content}); window.scrollTo({top:0, behavior:'smooth'});}} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)' }}><Edit size={20} /></button>
                             <button onClick={() => handleDeleteBlog(blog.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}><Trash2 size={20} /></button>
                           </div>
                        </div>
                        <p style={{ color: 'var(--text-secondary)', flex: 1, fontSize: '0.95rem', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>
                          {blog.content}
                        </p>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '10px', fontWeight: 'bold' }}>By {blog.author} • {blog.likesCount} Likes</p>
                    </div>
                 </div>
              ))}
           </div>
        )}
        {/* Devotees Tab */}
        {activeTab === 'devotees' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
             {/* Search and Filters Bar */}
             <div className="glass" style={{ padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '2rem' }}>
                <div style={{ flex: 1, position: 'relative' }}>
                   <Search size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                   <input 
                     type="text" 
                     placeholder="Search by name or email..." 
                     style={{ width: '100%', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.02)', padding: '12px 12px 12px 48px', borderRadius: '12px', fontSize: '1rem', outline: 'none' }}
                     value={devoteeSearchTerm}
                     onChange={(e) => setDevoteeSearchTerm(e.target.value)}
                   />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                   <Filter size={20} color="var(--primary)" />
                   <select 
                     style={{ border: '1px solid var(--glass-border)', background: '#fff', padding: '12px 20px', borderRadius: '12px', fontSize: '1rem', outline: 'none', cursor: 'pointer', fontWeight: '600', color: 'var(--text-primary)' }}
                     value={roleFilter}
                     onChange={(e) => setRoleFilter(e.target.value)}
                   >
                     <option value="ALL">All Roles</option>
                     <option value="USER">Devotees (Users)</option>
                     <option value="ADMIN">Administrators</option>
                   </select>
                </div>
             </div>

             {/* Devotees Table */}
             <div className="glass" style={{ padding: '0', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                   <thead style={{ background: 'rgba(26, 75, 132, 0.05)', borderBottom: '1px solid var(--glass-border)' }}>
                      <tr>
                         <th style={{ padding: '20px 24px', fontWeight: '800', color: 'var(--primary)' }}>DEVOTEE</th>
                         <th style={{ padding: '20px 24px', fontWeight: '800', color: 'var(--primary)' }}>ROLE</th>
                         <th style={{ padding: '20px 24px', fontWeight: '800', color: 'var(--primary)', textAlign: 'center' }}>CONTRIBUTIONS</th>
                         <th style={{ padding: '20px 24px', fontWeight: '800', color: 'var(--primary)', textAlign: 'right' }}>ACTIONS</th>
                      </tr>
                   </thead>
                   <tbody>
                      {devotees
                        .filter(d => 
                          (d.fullName.toLowerCase().includes(devoteeSearchTerm.toLowerCase()) || d.email.toLowerCase().includes(devoteeSearchTerm.toLowerCase())) &&
                          (roleFilter === 'ALL' || d.role === roleFilter)
                        )
                        .map((devotee) => (
                           <tr key={devotee.id} style={{ borderBottom: '1px solid var(--glass-border)', transition: 'background 0.2s ease' }} className="table-row-hover">
                              <td style={{ padding: '16px 24px' }}>
                                 <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                    <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'linear-gradient(135deg, var(--primary), var(--accent))', display: 'grid', placeItems: 'center', color: '#fff', fontWeight: '900', fontSize: '1.1rem' }}>
                                       {devotee.fullName.charAt(0)}
                                    </div>
                                    <div>
                                       <div style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{devotee.fullName}</div>
                                       <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}><Mail size={12} /> {devotee.email}</div>
                                    </div>
                                 </div>
                              </td>
                              <td style={{ padding: '16px 24px' }}>
                                 <span style={{ 
                                   padding: '6px 14px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.5px',
                                   background: devotee.role === 'ADMIN' ? 'rgba(26, 75, 132, 0.1)' : 'rgba(0,0,0,0.05)',
                                   color: devotee.role === 'ADMIN' ? 'var(--primary)' : 'var(--text-secondary)',
                                   border: `1px solid ${devotee.role === 'ADMIN' ? 'rgba(26, 75, 132, 0.2)' : 'rgba(0,0,0,0.1)'}`
                                 }}>
                                   {devotee.role}
                                 </span>
                              </td>
                              <td style={{ padding: '16px 24px', textAlign: 'center' }}>
                                 <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: '800', color: devotee.totalDonation > 0 ? 'var(--primary)' : 'var(--text-secondary)' }}>
                                    <span style={{ fontSize: '0.85rem', fontWeight: '700' }}>Rs.</span>
                                    <span>{devotee.totalDonation.toLocaleString()}</span>
                                 </div>
                              </td>
                              <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                                 <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                                    {devotee.role !== 'ADMIN' && (
                                       <button 
                                         onClick={() => handlePromoteUser(devotee)}
                                         title="Promote to Admin"
                                         style={{ padding: '8px', borderRadius: '10px', background: 'rgba(26, 75, 132, 0.05)', color: 'var(--primary)', border: 'none', cursor: 'pointer', transition: 'all 0.2s' }}
                                         onMouseOver={(e) => e.currentTarget.style.background = 'rgba(26, 75, 132, 0.15)'}
                                         onMouseOut={(e) => e.currentTarget.style.background = 'rgba(26, 75, 132, 0.05)'}
                                       >
                                         <UserPlus size={20} />
                                       </button>
                                    )}
                                    <button 
                                      onClick={() => handleDeleteUser(devotee)}
                                      disabled={devotee.role === 'ADMIN'}
                                      title={devotee.role === 'ADMIN' ? "Admin cannot be deleted" : "Delete Devotee"}
                                      style={{ 
                                        padding: '8px', borderRadius: '10px', border: 'none', cursor: devotee.role === 'ADMIN' ? 'not-allowed' : 'pointer', transition: 'all 0.2s',
                                        background: devotee.role === 'ADMIN' ? 'rgba(0,0,0,0.03)' : 'rgba(239, 68, 68, 0.05)',
                                        color: devotee.role === 'ADMIN' ? '#ccc' : '#ef4444'
                                      }}
                                      onMouseOver={(e) => { if(devotee.role !== 'ADMIN') e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)'; }}
                                      onMouseOut={(e) => { if(devotee.role !== 'ADMIN') e.currentTarget.style.background = 'rgba(239, 68, 68, 0.05)'; }}
                                    >
                                      <Trash2 size={20} />
                                    </button>
                                 </div>
                              </td>
                           </tr>
                        ))}
                   </tbody>
                </table>
                {devotees.filter(d => 
                  (d.fullName.toLowerCase().includes(devoteeSearchTerm.toLowerCase()) || d.email.toLowerCase().includes(devoteeSearchTerm.toLowerCase())) &&
                  (roleFilter === 'ALL' || d.role === roleFilter)
                ).length === 0 && (
                   <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                      <Users size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                      <p style={{ fontSize: '1.2rem', fontWeight: '600' }}>No devotees found matching your criteria.</p>
                   </div>
                )}
             </div>
          </motion.div>
        )}
      </div>

      <ConfirmModal 
        isOpen={modalConfig.isOpen}
        title={modalConfig.title}
        message={modalConfig.message}
        onConfirm={modalConfig.onConfirm}
        onCancel={() => setModalConfig({ ...modalConfig, isOpen: false })}
      />
    </div>
  );
};

export default AdminDashboard;
