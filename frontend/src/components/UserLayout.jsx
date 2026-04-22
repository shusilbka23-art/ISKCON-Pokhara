import React from 'react';
import Header from './Header';
import Footer from './Footer';

const UserLayout = ({ children }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <main style={{ flex: 1, padding: '2rem' }}>
        <div className="bg-mandala"></div>
        <div style={{ maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default UserLayout;
