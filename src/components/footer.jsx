import React from 'react';

const Footer = () => {
  return (
    <footer className="text-center text-muted py-4 bg-light border-top mt-auto">
      &copy; {new Date().getFullYear()} MediConnect. All rights reserved.
    </footer>
  );
};

export default Footer;
