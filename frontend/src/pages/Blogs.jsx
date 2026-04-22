import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Heart, MessageSquare, ExternalLink, Search, Clock, Share2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useToast } from '../context/ToastContext';

const socialButtonStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  fontSize: '0.95rem',
  fontWeight: '600',
  transition: 'all 0.2s',
  padding: '8px 12px',
  borderRadius: '8px',
  color: 'var(--text-secondary)'
};

const Blogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const { toastSuccess, toastError } = useToast();

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      const response = await axios.get('/api/blogs');
      setBlogs(response.data);
    } catch (error) {
      console.error('Error fetching blogs:', error);
    }
  };

  const handleLike = async (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await axios.post(`/api/blogs/${id}/like`);
      fetchBlogs();
    } catch (error) {
      console.error('Error liking blog:', error);
    }
  };

  const getImageUrl = (url) => {
    if (!url) return '';
    return url.startsWith('http') ? url : `http://localhost:8081${url}`;
  };

  // Sort descending by creation date (newest first)
  const sortedBlogs = [...blogs].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const filteredBlogs = sortedBlogs.filter(blog => 
    blog.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    blog.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    blog.author.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ padding: '2rem 1rem', maxWidth: '800px', margin: '0 auto' }}>
      
      {/* Header & Search */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '3rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', margin: '0 0 1rem 0', fontWeight: '800', color: 'var(--primary)' }}>Community Feed</h1>
        
        <div style={{ position: 'relative', width: '100%', maxWidth: '600px' }}>
          <Search size={20} style={{ position: 'absolute', left: '16px', top: '16px', color: 'var(--text-secondary)' }} />
          <input 
            type="text" 
            placeholder="Search posts..." 
            style={{
              width: '100%',
              padding: '14px 20px 14px 48px',
              borderRadius: '30px',
              border: '1px solid var(--glass-border)',
              background: 'var(--glass-bg)',
              boxShadow: 'var(--shadow-sm)',
              fontSize: '1rem',
              outline: 'none',
              transition: 'var(--transition)'
            }}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
            onBlur={(e) => e.target.style.borderColor = 'var(--glass-border)'}
          />
        </div>
      </div>

      {/* Blogs Single Column Feed */}
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center',
        gap: '2rem' 
      }}>
        {filteredBlogs.map((blog, index) => (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: Math.min(index * 0.05, 0.5) }}
            key={blog.id} 
            className="glass" 
            style={{ 
              padding: '0', 
              display: 'flex', 
              flexDirection: 'column', 
              overflow: 'hidden', 
              cursor: 'pointer',
              width: '100%',
              background: '#fff',
             }}
            onClick={() => navigate(`/blogs/${blog.id}`)}
          >
            {/* Meta info Header */}
            <div style={{ padding: '1.2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '45px', height: '45px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--accent))', display: 'grid', placeItems: 'center', color: '#fff', fontSize: '1.2rem', fontWeight: 'bold' }}>
                  {blog.author.charAt(0).toUpperCase()}
                </div>
                <div>
                    <h4 style={{ fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 2px 0', fontSize: '1.05rem' }}>{blog.author}</h4>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        <Clock size={12} /> {new Date(blog.createdAt).toLocaleString()}
                    </span>
                </div>
              </div>
            </div>

            {/* Content Text */}
            <div style={{ padding: '0 1.2rem 1rem 1.2rem' }}>
              <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '0.5rem', lineHeight: '1.3' }}>
                {blog.title}
              </h3>
              <p style={{ color: 'var(--text-primary)', lineHeight: '1.6', fontSize: '1.05rem', whiteSpace: 'pre-wrap' }}>
                {blog.content}
              </p>
            </div>

            {/* Social Media Style Image Collage */}
            {blog.imageUrls && blog.imageUrls.length > 0 && (
              <div style={{ width: '100%', overflow: 'hidden', borderTop: '1px solid var(--glass-border)', borderBottom: '1px solid var(--glass-border)' }}>
                {blog.imageUrls.length === 1 && (
                  <img src={getImageUrl(blog.imageUrls[0])} alt="post" style={{ width: '100%', maxHeight: '600px', objectFit: 'cover', display: 'block' }} />
                )}
                {blog.imageUrls.length === 2 && (
                  <div style={{ display: 'flex', height: '400px', gap: '2px', background: '#fff' }}>
                    <img src={getImageUrl(blog.imageUrls[0])} style={{ width: '50%', objectFit: 'cover' }} />
                    <img src={getImageUrl(blog.imageUrls[1])} style={{ width: '50%', objectFit: 'cover' }} />
                  </div>
                )}
                {blog.imageUrls.length === 3 && (
                  <div style={{ display: 'flex', height: '400px', gap: '2px', background: '#fff' }}>
                    <img src={getImageUrl(blog.imageUrls[0])} style={{ width: '60%', objectFit: 'cover' }} />
                    <div style={{ width: '40%', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <img src={getImageUrl(blog.imageUrls[1])} style={{ height: '50%', width: '100%', objectFit: 'cover' }} />
                      <img src={getImageUrl(blog.imageUrls[2])} style={{ height: '50%', width: '100%', objectFit: 'cover' }} />
                    </div>
                  </div>
                )}
                {blog.imageUrls.length >= 4 && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '250px 250px', gap: '2px', background: '#fff' }}>
                    <img src={getImageUrl(blog.imageUrls[0])} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <img src={getImageUrl(blog.imageUrls[1])} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <img src={getImageUrl(blog.imageUrls[2])} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                      <img src={getImageUrl(blog.imageUrls[3])} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      {blog.imageUrls.length > 4 && (
                        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', color: '#fff', display: 'grid', placeItems: 'center', fontSize: '2.5rem', fontWeight: 'bold' }}>
                          +{blog.imageUrls.length - 4}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {/* Actions / Engagement Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 1.2rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button 
                  onClick={(e) => handleLike(blog.id, e)} 
                  style={{ ...socialButtonStyle, color: blog.likesCount > 0 ? '#ef4444' : 'var(--text-secondary)' }}
                  onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.05)'}
                  onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <Heart size={20} fill={blog.likesCount > 0 ? '#ef4444' : 'none'} color={blog.likesCount > 0 ? '#ef4444' : 'currentColor'} /> 
                  {blog.likesCount > 0 && <span>{blog.likesCount}</span>}
                </button>
                <div style={socialButtonStyle}>
                  <MessageSquare size={20} /> 
                  {blog.comments && blog.comments.length > 0 && <span>{blog.comments.length}</span>}
                </div>
              </div>
              <div style={{ display: 'flex' }}>
                 <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    navigator.clipboard.writeText(`${window.location.origin}/blogs/${blog.id}`);
                    toastSuccess('Link copied to clipboard!');
                  }}
                  style={{ ...socialButtonStyle, border: '1px solid var(--glass-border)' }}
                 >
                   <Share2 size={16} style={{ marginRight: '4px' }} /> Share
                 </button>
              </div>
            </div>
            
          </motion.div>
        ))}
      </div>

      {filteredBlogs.length === 0 && (
        <div style={{ textAlign: 'center', padding: '5rem 0', opacity: 0.6 }}>
          <FileText size={64} color="var(--text-secondary)" style={{ marginBottom: '1rem', opacity: 0.5 }} />
          <h3>No insights found</h3>
          <p>We couldn't find any posts matching your search.</p>
        </div>
      )}
    </div>
  );
};

export default Blogs;
