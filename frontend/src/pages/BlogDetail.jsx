import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, User, Calendar, Heart, MessageSquare, Send } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import UserLayout from '../components/UserLayout';

const BlogDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [blog, setBlog] = useState(null);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlog();
  }, [id]);

  const fetchBlog = async () => {
    try {
      const response = await axios.get(`/api/blogs/${id}`);
      setBlog(response.data);
    } catch (error) {
      console.error('Error fetching blog:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    try {
      const response = await axios.post(`/api/blogs/${id}/like`);
      setBlog(response.data);
    } catch (error) {
      console.error('Error liking blog:', error);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      await axios.post(`/api/blogs/${id}/comments`, {
        content: comment,
        author: user?.fullName || 'Anonymous'
      });
      setComment('');
      fetchBlog();
    } catch (error) {
      console.error('Error posting comment:', error);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '5rem' }}>Loading spiritual wisdom...</div>;
  if (!blog) return <div style={{ textAlign: 'center', padding: '5rem' }}>Blog not found.</div>;

  return (
    <UserLayout>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ maxWidth: '900px', margin: '0 auto', paddingBottom: '4rem' }}
      >
        <button 
          onClick={() => navigate(-1)}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', marginBottom: '2rem', fontWeight: '600' }}
        >
          <ArrowLeft size={20} /> Back to Feed
        </button>

        <div className="glass" style={{ overflow: 'hidden' }}>
          {/* Hero Images */}
          {blog.imageUrls && blog.imageUrls.length > 0 && (
            <div style={{ width: '100%', background: '#000' }}>
               {blog.imageUrls.map((url, i) => (
                 <img key={i} src={url} alt="" style={{ width: '100%', maxHeight: '600px', objectFit: 'contain', display: 'block' }} />
               ))}
            </div>
          )}

          <div style={{ padding: '3rem' }}>
            <div style={{ display: 'flex', gap: '15px', alignItems: 'center', marginBottom: '2rem' }}>
              <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'var(--primary)', display: 'grid', placeItems: 'center', color: '#fff', fontSize: '1.4rem', fontWeight: 'bold' }}>
                {blog.author.charAt(0)}
              </div>
              <div>
                <h4 style={{ fontSize: '1.1rem', fontWeight: '700' }}>{blog.author}</h4>
                <div style={{ display: 'flex', gap: '15px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={14} /> {new Date(blog.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '1.5rem', lineHeight: '1.2' }}>{blog.title}</h1>
            <div style={{ fontSize: '1.2rem', lineHeight: '1.8', color: 'var(--text-primary)', whiteSpace: 'pre-wrap', marginBottom: '3rem' }}>
              {blog.content}
            </div>

            {/* Interaction Stats */}
            <div style={{ display: 'flex', gap: '2rem', padding: '1.5rem 0', borderTop: '1px solid #eee', borderBottom: '1px solid #eee', marginBottom: '3rem' }}>
              <button onClick={handleLike} style={statButtonStyle}>
                <Heart size={20} fill={blog.likesCount > 0 ? "var(--primary)" : "none"} color={blog.likesCount > 0 ? "var(--primary)" : "currentColor"} /> 
                <span>{blog.likesCount || 0} Likes</span>
              </button>
              <div style={statButtonStyle}>
                <MessageSquare size={20} />
                <span>{blog.comments?.length || 0} Comments</span>
              </div>
            </div>

            {/* Comments Section */}
            <section>
              <h3 style={{ fontSize: '1.4rem', fontWeight: '700', marginBottom: '1.5rem' }}>Community Discussion</h3>
              
              {/* Comment Input */}
              <div style={{ display: 'flex', gap: '12px', marginBottom: '2.5rem' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#eee', flexShrink: 0 }} />
                <form onSubmit={handleComment} style={{ flex: 1, display: 'flex', gap: '10px' }}>
                  <input 
                    className="input-field" 
                    placeholder="Write a spiritual reflection..." 
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                  <button type="submit" className="btn-primary" style={{ width: 'auto', padding: '10px 20px' }}><Send size={18} /></button>
                </form>
              </div>

              {/* Comment List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {blog.comments && blog.comments.map((c, i) => (
                  <div key={i} style={{ display: 'flex', gap: '12px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#f0f0f0', display: 'grid', placeItems: 'center', flexShrink: 0, fontWeight: '600', fontSize: '0.9rem' }}>
                      {c.author.charAt(0)}
                    </div>
                    <div style={{ background: '#f8f9fa', padding: '12px 18px', borderRadius: '18px', flex: 1 }}>
                      <p style={{ fontSize: '0.9rem', fontWeight: '700', marginBottom: '4px' }}>{c.author}</p>
                      <p style={{ fontSize: '1rem', color: 'var(--text-primary)', lineHeight: '1.5' }}>{c.content}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '8px' }}>{new Date(c.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
                {(!blog.comments || blog.comments.length === 0) && <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>Be the first to share your thoughts!</p>}
              </div>
            </section>
          </div>
        </div>
      </motion.div>
    </UserLayout>
  );
};

const statButtonStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  background: 'none',
  border: 'none',
  color: 'var(--text-secondary)',
  cursor: 'pointer',
  fontSize: '1rem',
  fontWeight: '600'
};

export default BlogDetail;
