import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Heart, 
  TrendingUp, 
  Calendar, 
  Tag, 
  MessageCircle,
  ChevronLeft, 
  ChevronRight, 
  AlertCircle, 
  CheckCircle2, 
  HandHeart,
  Sparkles,
  Flower2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const Donations = () => {
    const { user } = useAuth();
    const { toastSuccess, toastError, toastInfo } = useToast();
    const location = useLocation();
    const navigate = useNavigate();

    // Form state
    const [amount, setAmount] = useState('');
    const [tag, setTag] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const DONATION_TAGS = [
        'Temple Donation',
        'Vaisnav Bhojan',
        'Book Donation',
        'Sudama Sewa',
        '7 Days Course',
        'Disciple Course',
        'Festival',
        'Saturday Festival'
    ];

    // Data state
    const [donations, setDonations] = useState([]);
    const [stats, setStats] = useState({ thisMonth: 0, thisYear: 0 });
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [isInitialLoading, setIsInitialLoading] = useState(true);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [lastDonationAmount, setLastDonationAmount] = useState(0);
    const verifyingRef = React.useRef(false);

    // Check for callback status from URL
    useEffect(() => {
        // Robust URL parsing for eSewa's sometimes malformed callback URLs (e.g. ?status=success?data=...)
        const rawSearch = location.search;
        if (!rawSearch) return;
        if (verifyingRef.current) return;

        // Replace any extra '?' with '&' to make it a valid query string
        const normalizedSearch = rawSearch.charAt(0) + rawSearch.substring(1).replace(/\?/g, '&');
        const queryParams = new URLSearchParams(normalizedSearch);
        
        const data = queryParams.get('data');
        const status = queryParams.get('status');

        if (data) {
            console.log('DEBUG: Found payment data in URL');
            verifyingRef.current = true;
            verifyPayment(data);
        } else if (status === 'failure') {
            toastError('Payment failed. Please try again.');
            navigate('/donations', { replace: true });
        }
    }, [location]);

    const verifyPayment = async (data) => {
        try {
            console.log('DEBUG: Initiating verification with encoded data');
            await axios.get(`/api/donations/verify?data=${encodeURIComponent(data)}`);
            
            // Extract actual amount from the eSewa response data
            try {
                const decodedData = JSON.parse(atob(data));
                if (decodedData && decodedData.total_amount) {
                    setLastDonationAmount(decodedData.total_amount);
                }
            } catch (e) {
                console.error('Failed to parse amount from data', e);
                // Fallback to form amount if decoding fails
            }
            
            setShowSuccessModal(true);
            // Removed redundant toastSuccess for cleaner flow with modal
            
            fetchDonations(0);
            fetchStats();
            navigate('/donations', { replace: true });
        } catch (error) {
            console.error('Verification error:', error);
            toastError('Failed to verify payment or payment was not completed.');
            navigate('/donations', { replace: true });
        }
    };

    const fetchDonations = useCallback(async (p) => {
        try {
            const response = await axios.get(`/api/donations/latest?page=${p}&size=10`);
            setDonations(response.data.content);
            setTotalPages(response.data.totalPages);
            setPage(p);
        } catch (error) {
            console.error('Error fetching donations:', error);
        } finally {
            setIsInitialLoading(false);
        }
    }, []);

    const fetchStats = async () => {
        try {
            const response = await axios.get('/api/donations/stats');
            setStats(response.data);
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    useEffect(() => {
        fetchDonations(0);
        fetchStats();
    }, [fetchDonations]);

    const handleDonate = async (e) => {
        e.preventDefault();
        if (!user) {
            toastInfo('Please login to make a donation.');
            navigate('/login');
            return;
        }

        if (!amount || amount < 10) {
            toastError('Minimum donation amount is NPR 10.');
            return;
        }

        if (!tag) {
            toastError('Please select a donation purpose.');
            return;
        }

        setLoading(true);
        try {
            const baseUrl = window.location.origin;
            // Ensure amount is string and formatted to 2 decimal places for eSewa consistency
            const formattedAmount = parseFloat(amount).toFixed(2);
            
            const response = await axios.post('/api/donations/initiate', {
                amount: formattedAmount,
                tag,
                message,
                successUrl: `${baseUrl}/donations`,
                failureUrl: `${baseUrl}/donations`
            });

            // Create a hidden form and submit it to eSewa
            const formData = response.data;
            const form = document.createElement('form');
            form.method = 'POST';
            form.action = 'https://rc-epay.esewa.com.np/api/epay/main/v2/form';

            Object.keys(formData).forEach(key => {
                const input = document.createElement('input');
                input.type = 'hidden';
                input.name = key;
                input.value = formData[key];
                form.appendChild(input);
            });

            document.body.appendChild(form);
            form.submit();
        } catch (error) {
            toastError('Failed to initiate donation.');
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ paddingTop: '4rem', paddingBottom: '6rem', position: 'relative' }}>
            {/* Background Decorations */}
            <div className="bg-mandala" style={{ opacity: 0.4 }}></div>
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.1 }}
                style={{
                    position: 'absolute',
                    top: '10%',
                    right: '-5%',
                    width: '400px',
                    height: '400px',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, var(--primary), transparent)',
                    filter: 'blur(100px)',
                    zIndex: -1
                }}
            />
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.05 }}
                style={{
                    position: 'absolute',
                    bottom: '20%',
                    left: '-10%',
                    width: '600px',
                    height: '600px',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, var(--accent), transparent)',
                    filter: 'blur(120px)',
                    zIndex: -1
                }}
            />
            
            <header style={{ textAlign: 'center', marginBottom: '5rem', position: 'relative' }}>
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 100, damping: 20 }}
                    style={{ 
                        width: '80px', 
                        height: '80px', 
                        background: 'var(--primary-glow)', 
                        borderRadius: '24px', 
                        display: 'grid', 
                        placeItems: 'center', 
                        margin: '0 auto 1.5rem',
                        boxShadow: '0 10px 30px rgba(26, 75, 132, 0.2)'
                    }}
                >
                    <HandHeart color="var(--primary)" size={40} />
                </motion.div>
                <motion.h1 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ 
                        fontSize: '3.5rem', 
                        fontWeight: '900', 
                        marginBottom: '1.5rem', 
                        letterSpacing: '-1px',
                        background: 'none',
                        WebkitTextFillColor: 'initial',
                        color: 'var(--text-primary)'
                    }}
                >
                    Spirit of <span style={{ color: 'var(--primary)', position: 'relative', WebkitTextFillColor: 'var(--primary)', display: 'inline-block' }}>
                        Giving
                        <svg style={{ position: 'absolute', bottom: '-10px', left: 0, width: '100%', height: '12px' }} viewBox="0 0 100 12">
                            <path d="M0 10 Q50 0 100 10" fill="none" stroke="var(--accent)" strokeWidth="3" opacity="0.5" />
                        </svg>
                    </span>
                </motion.h1>
                <p style={{ color: 'var(--text-secondary)', maxWidth: '700px', margin: '0 auto', fontSize: '1.2rem', lineHeight: '1.6' }}>
                    Join us in our mission to serve the community and spread spiritual wisdom. Every contribution brings us closer to a world filled with peace and devotion.
                </p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '4rem' }}>
                {/* Donation Form */}
                <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="glass" 
                    style={{ padding: '2rem' }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
                        <div style={{ padding: '10px', background: 'var(--primary-glow)', borderRadius: '12px' }}>
                            <Heart color="var(--primary)" size={24} />
                        </div>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Make a Donation</h2>
                    </div>

                    <form onSubmit={handleDonate}>
                        <div className="input-group">
                            <label className="input-label">Amount (Rs.)</label>
                            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', background: 'rgba(255, 255, 255, 0.5)', border: '1px solid var(--glass-border)', borderRadius: '12px', overflow: 'hidden' }}>
                                <div style={{ padding: '12px 18px', background: 'rgba(0,0,0,0.03)', color: 'var(--text-secondary)', fontWeight: 'bold', borderRight: '1px solid var(--glass-border)' }}>Rs.</div>
                                <input 
                                    type="number" 
                                    style={{ border: 'none', background: 'transparent', borderRadius: 0, width: '100%', padding: '12px 16px', fontSize: '1rem', outline: 'none', color: 'var(--text-primary)' }}
                                    placeholder="Enter amount"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    min="10"
                                    required
                                />
                            </div>
                        </div>

                        <div className="input-group">
                            <label className="input-label">Donation Purpose</label>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                                {DONATION_TAGS.map(t => (
                                    <button
                                        key={t}
                                        type="button"
                                        onClick={() => setTag(t)}
                                        style={{
                                            padding: '8px 18px',
                                            borderRadius: '30px',
                                            border: tag === t ? '2px solid var(--primary)' : '1px solid rgba(26, 75, 132, 0.1)',
                                            background: tag === t ? 'var(--primary)' : '#fff',
                                            color: tag === t ? '#fff' : 'var(--text-secondary)',
                                            fontWeight: tag === t ? '600' : '500',
                                            fontSize: '0.9rem',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s ease',
                                            boxShadow: tag === t ? '0 4px 12px rgba(26, 75, 132, 0.2)' : '0 2px 4px rgba(0,0,0,0.02)'
                                        }}
                                    >
                                        {t}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="input-group">
                            <label className="input-label">Message (Optional)</label>
                            <textarea 
                                className="input-field" 
                                style={{ minHeight: '80px', resize: 'none' }}
                                placeholder="Share your prayers or message..."
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                            />
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading}
                            style={{ 
                                display: 'flex', 
                                justifyContent: 'center', 
                                alignItems: 'center', 
                                gap: '10px',
                                width: '100%',
                                padding: '14px',
                                borderRadius: '12px',
                                background: '#60bb46', // Authentic eSewa green
                                color: '#fff',
                                border: 'none',
                                fontWeight: '700',
                                fontSize: '1.05rem',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                boxShadow: '0 4px 15px rgba(96, 187, 70, 0.3)'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-2px)';
                                e.currentTarget.style.boxShadow = '0 8px 20px rgba(96, 187, 70, 0.4)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '0 4px 15px rgba(96, 187, 70, 0.3)';
                            }}
                        >
                            {loading ? 'Redirecting...' : (
                                <>
                                    <span>Donate via eSewa</span>
                                    <TrendingUp size={20} />
                                </>
                            )}
                        </button>
                    </form>
                    
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '1rem', textAlign: 'center' }}>
                         Secure payment gateway by eSewa Nepal.
                    </p>
                </motion.div>

                {/* Stats Cards */}
                <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', gap: '1.5rem' }}>
                    <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="glass" 
                        style={{ 
                            padding: '2.5rem', 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '24px', 
                            borderLeft: '8px solid var(--accent)',
                            boxShadow: '0 20px 40px -10px rgba(0,0,0,0.05)',
                            position: 'relative',
                            overflow: 'hidden'
                        }}
                    >
                        <div style={{ position: 'absolute', top: '-20px', right: '-20px', opacity: 0.03 }}>
                            <Flower2 size={120} />
                        </div>
                        <div style={{ padding: '18px', background: 'rgba(252, 163, 17, 0.1)', borderRadius: '20px' }}>
                            <TrendingUp color="var(--accent)" size={32} />
                        </div>
                        <div>
                            <p style={{ color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '2px', marginBottom: '5px' }}>Monthly Grace</p>
                            <p style={{ fontSize: '2.4rem', fontWeight: '900', color: 'var(--text-primary)', margin: 0 }}>Rs. {stats.thisMonth.toLocaleString()}</p>
                        </div>
                    </motion.div>

                    <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0, transition: { delay: 0.1 } }}
                        className="glass" 
                        style={{ 
                            padding: '2.5rem', 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '24px', 
                            borderLeft: '8px solid var(--primary)',
                            boxShadow: '0 20px 40px -10px rgba(0,0,0,0.05)',
                            position: 'relative',
                            overflow: 'hidden'
                        }}
                    >
                        <div style={{ position: 'absolute', top: '-20px', right: '-20px', opacity: 0.03 }}>
                            <Sparkles size={120} />
                        </div>
                        <div style={{ padding: '18px', background: 'var(--primary-glow)', borderRadius: '20px' }}>
                            <Calendar color="var(--primary)" size={32} />
                        </div>
                        <div>
                            <p style={{ color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '2px', marginBottom: '5px' }}>Yearly Devotion</p>
                            <p style={{ fontSize: '2.4rem', fontWeight: '900', color: 'var(--text-primary)', margin: 0 }}>Rs. {stats.thisYear.toLocaleString()}</p>
                        </div>
                    </motion.div>

                    <motion.div 
                        className="glass" 
                        style={{ padding: '1.5rem', background: 'linear-gradient(135deg, var(--primary), var(--text-primary))', color: '#fff' }}
                    >
                         <h3 style={{ marginBottom: '10px', fontSize: '1.1rem' }}>Spiritual Merit</h3>
                         <p style={{ fontSize: '0.9rem', opacity: 0.9 }}>
                            "Give as much as you can, and Krishna will give you ten times more." - Srila Prabhupada
                         </p>
                    </motion.div>
                </div>
            </div>

            {/* Latest Donations List */}
            <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass" 
                style={{ padding: '2.5rem' }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ padding: '10px', background: 'rgba(71, 107, 141, 0.1)', borderRadius: '12px' }}>
                            <CheckCircle2 color="var(--text-secondary)" size={24} />
                        </div>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Latest Generous Donations</h2>
                    </div>
                </div>

                {isInitialLoading ? (
                    <div style={{ textAlign: 'center', padding: '3rem' }}>
                        <div className="spinner" style={{ margin: '0 auto 1rem' }}></div>
                        <p style={{ color: 'var(--text-secondary)' }}>Gathering generous contributions...</p>
                    </div>
                ) : donations.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--text-secondary)' }}>
                        <AlertCircle size={64} style={{ margin: '0 auto 1.5rem', opacity: 0.15 }} />
                        <h3 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>No Donations Yet</h3>
                        <p>Be the first to contribute and start your spiritual journey.</p>
                    </div>
                ) : (
                    <>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
                            {donations.map((d, index) => (
                                <motion.div 
                                    key={d.id}
                                    initial={{ opacity: 0, scale: 0.95, y: 15 }}
                                    whileInView={{ opacity: 1, scale: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: (index % 10) * 0.1 }}
                                    className="glass"
                                    style={{ 
                                        padding: '1.5rem', 
                                        borderRadius: '20px', 
                                        border: '1px solid var(--glass-border)',
                                        position: 'relative',
                                        overflow: 'hidden',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '12px',
                                        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                                        cursor: 'default'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.transform = 'translateY(-5px)';
                                        e.currentTarget.style.boxShadow = '0 15px 30px rgba(0,0,0,0.1)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.boxShadow = 'none';
                                    }}
                                >
                                    <div style={{ 
                                        position: 'absolute', 
                                        top: 0, 
                                        right: 0, 
                                        width: '100px', 
                                        height: '100px', 
                                        background: 'linear-gradient(135deg, transparent 50%, rgba(252, 163, 17, 0.05) 50%)',
                                        zIndex: 0
                                    }} />
                                    
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                            <div style={{ 
                                                width: '56px', 
                                                height: '56px', 
                                                background: 'linear-gradient(135deg, var(--primary), var(--text-primary))', 
                                                borderRadius: '18px', 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                justifyContent: 'center',
                                                fontSize: '1.4rem',
                                                fontWeight: '900',
                                                color: '#fff',
                                                textTransform: 'uppercase',
                                                boxShadow: '0 8px 16px rgba(26, 75, 132, 0.2)'
                                            }}>
                                                {d.user.fullName.charAt(0)}
                                            </div>
                                            <div>
                                                <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>{d.user.fullName}</h3>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                                    <Calendar size={12} />
                                                    {new Date(d.createdAt).toLocaleString('en-US', { 
                                                        month: 'short', 
                                                        day: 'numeric', 
                                                        year: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontSize: '1.6rem', fontWeight: '900', color: 'var(--primary)', letterSpacing: '-1px' }}>
                                                Rs. {d.amount.toLocaleString()}
                                            </div>
                                            <div style={{ 
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '4px',
                                                padding: '4px 10px',
                                                background: 'rgba(252, 163, 17, 0.1)',
                                                borderRadius: '20px',
                                                fontSize: '0.65rem',
                                                textTransform: 'uppercase',
                                                letterSpacing: '1px',
                                                color: 'var(--accent)',
                                                fontWeight: '800',
                                                marginTop: '4px'
                                            }}>
                                                <CheckCircle2 size={10} />
                                                Confirmed
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div style={{ 
                                        marginTop: '15px', 
                                        padding: '1rem 1.5rem', 
                                        background: 'rgba(255,255,255,0.6)', 
                                        borderRadius: '20px',
                                        fontSize: '1rem',
                                        color: 'var(--text-secondary)',
                                        lineHeight: '1.6',
                                        zIndex: 1,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '10px',
                                        border: '1px solid var(--glass-border)',
                                        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)'
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ padding: '8px', background: '#fff', borderRadius: '50%', height: 'fit-content', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}>
                                                <Tag size={18} color="var(--primary)" />
                                            </div>
                                            <span style={{ fontWeight: '600', color: 'var(--primary)' }}>{d.tag || 'General Donation'}</span>
                                        </div>
                                        {d.message && (
                                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', paddingLeft: '4px' }}>
                                                <MessageCircle size={16} color="var(--text-secondary)" style={{ marginTop: '3px', flexShrink: 0 }} />
                                                <span style={{ fontWeight: '500', fontStyle: 'italic', fontSize: '0.9rem' }}>{d.message}</span>
                                            </div>
                                        )}
                                    </div>
                                    
                                    <div style={{ 
                                        display: 'flex', 
                                        justifyContent: 'flex-end',
                                        alignItems: 'center',
                                        marginTop: 'auto',
                                        zIndex: 1,
                                        paddingTop: '10px'
                                    }}>
                                        <div style={{ 
                                            padding: '4px 12px', 
                                            background: 'var(--primary-glow)', 
                                            borderRadius: '20px', 
                                            fontSize: '0.75rem', 
                                            fontWeight: '700', 
                                            color: 'var(--primary)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px'
                                        }}>
                                            <Sparkles size={12} />
                                            Gratitude Offering
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px', marginTop: '2.5rem' }}>
                                <button 
                                    onClick={() => fetchDonations(page - 1)} 
                                    disabled={page === 0}
                                    style={{ 
                                        padding: '8px', 
                                        borderRadius: '50%', 
                                        border: '1px solid var(--glass-border)', 
                                        background: page === 0 ? 'transparent' : '#fff',
                                        cursor: page === 0 ? 'not-allowed' : 'pointer',
                                        color: page === 0 ? '#ccc' : 'var(--primary)'
                                    }}
                                >
                                    <ChevronLeft size={20} />
                                </button>
                                <span style={{ fontWeight: '600', color: 'var(--text-secondary)' }}>
                                    Page {page + 1} of {totalPages}
                                </span>
                                <button 
                                    onClick={() => fetchDonations(page + 1)} 
                                    disabled={page >= totalPages - 1}
                                    style={{ 
                                        padding: '8px', 
                                        borderRadius: '50%', 
                                        border: '1px solid var(--glass-border)', 
                                        background: page >= totalPages - 1 ? 'transparent' : '#fff',
                                        cursor: page >= totalPages - 1 ? 'not-allowed' : 'pointer',
                                        color: page >= totalPages - 1 ? '#ccc' : 'var(--primary)'
                                    }}
                                >
                                    <ChevronRight size={20} />
                                </button>
                            </div>
                        )}
                    </>
                )}
            </motion.div>

            {/* Success Modal */}
            {showSuccessModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    background: 'rgba(0,0,0,0.6)',
                    backdropFilter: 'blur(8px)',
                    zIndex: 2000,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '20px'
                }}>
                    <motion.div 
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="glass"
                        style={{
                            maxWidth: '450px',
                            width: '100%',
                            padding: '3rem 2rem',
                            textAlign: 'center',
                            background: 'white',
                            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
                        }}
                    >
                        <motion.div 
                            initial={{ scale: 0 }}
                            animate={{ scale: 1, transition: { delay: 0.2, type: 'spring' } }}
                            style={{
                                width: '80px',
                                height: '80px',
                                background: 'var(--primary-glow)',
                                borderRadius: '50%',
                                display: 'grid',
                                placeItems: 'center',
                                margin: '0 auto 1.5rem'
                            }}
                        >
                            <CheckCircle2 size={48} color="var(--primary)" />
                        </motion.div>
                        
                        <h2 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Jay Shree Krishna!</h2>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                            Your donation has been received successfully. May the Lord bless you for your generosity.
                        </p>
                        
                        <div style={{ 
                            background: 'var(--bg-color)', 
                            padding: '1.5rem', 
                            borderRadius: '16px', 
                            marginBottom: '2rem',
                            border: '1px solid var(--glass-border)'
                        }}>
                            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '5px' }}>Total Contributed</span>
                            <span style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--primary)' }}>Rs. {lastDonationAmount || 'Success'}</span>
                        </div>
                        
                        <button 
                            className="btn-primary" 
                            onClick={() => setShowSuccessModal(false)}
                            style={{ width: '100%' }}
                        >
                            Close
                        </button>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default Donations;
