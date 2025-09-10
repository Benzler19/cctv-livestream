import React from 'react';

const CertificateErrorPopup = ({ onClose }) => {
  return (
    <div style={popupStyles}>
      <div style={popupContentStyles}>
        <h2>Certificate Warning</h2>
        <p>It looks like you're encountering a certificate error. Please follow these steps to proceed:</p>
        <ol>
          <li>Click on the "Advanced" button on the warning page.</li>
          <li>Click on "Proceed to <a href='http://183.89.216.237:7001'>183.89.216.237:7001</a> (unsafe)".</li>
          <li>Return to this page and refresh it.</li>
        </ol>
        <p>If you continue to see this message, please try accessing the site using a different browser or contact support.</p>
        <button onClick={onClose} style={buttonStyles}>Close</button>
      </div>
    </div>
  );
};

const popupStyles = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000,
};

const popupContentStyles = {
  backgroundColor: '#fff',
  padding: '20px',
  borderRadius: '5px',
  textAlign: 'center',
  maxWidth: '500px',
  margin: '0 20px',
};

const buttonStyles = {
  marginTop: '20px',
  padding: '10px 20px',
  backgroundColor: '#007bff',
  color: '#fff',
  border: 'none',
  borderRadius: '5px',
  cursor: 'pointer',
};

export default CertificateErrorPopup;
