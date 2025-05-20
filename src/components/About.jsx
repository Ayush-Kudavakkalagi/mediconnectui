import React from 'react';

export default function About() {
  return (
    <div className="container my-5">
      <div className="text-center mb-5">
        <h2 className="text-primary">About MediConnect</h2>
        <p className="text-muted">
          Revolutionizing temporary medical staffing through smart technology.
        </p>
      </div>

      <div className="row align-items-center mb-5">
        <div className="col-md-6">
          <h4>Our Mission</h4>
          <p>
            MediConnect bridges the gap between hospitals in need of temporary doctors and healthcare professionals seeking short-term work. 
            Our goal is to ensure continuous, quality healthcare delivery while providing doctors with flexible opportunities.
          </p>
        </div>
        <div className="col-md-6">
          <img 
            src="https://img.freepik.com/free-vector/hospital-concept-illustration_114360-7627.jpg" 
            alt="Hospital illustration" 
            className="img-fluid rounded shadow-sm"
          />
        </div>
      </div>

      <div className="row mb-5">
        <div className="col-md-4 text-center">
          <h5 className="text-success">Efficiency</h5>
          <p>Hospitals can post and manage vacancies instantly without paperwork.</p>
        </div>
        <div className="col-md-4 text-center">
          <h5 className="text-info">Accessibility</h5>
          <p>Doctors can view, accept, and manage job opportunities in real-time.</p>
        </div>
        <div className="col-md-4 text-center">
          <h5 className="text-warning">Innovation</h5>
          <p>We plan to integrate AI-based job matching and scheduling for better results.</p>
        </div>
      </div>

      <div className="text-center mt-5 text-muted">
        <p>
          MediConnect is built using the <strong>MERN Stack</strong> (MongoDB, Express.js, React.js, Node.js) to deliver a robust and scalable solution for modern healthcare needs.
        </p>
      </div>
    </div>
  );
}
