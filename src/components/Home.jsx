import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div>
      {/* Hero Section */}
      <div className="home-main d-flex align-items-center justify-content-center text-white text-center">
        <div className="overlay"></div>
        <div className="content p-4 rounded">
          <h1 className="display-4 fw-bold">Welcome to MediConnect</h1>
          <p className="lead">
            Bridging the gap between hospitals and healthcare professionals.
          </p>
          <Link to="/contact" className="btn btn-outline-light mt-3 px-4 py-2">
            Get in Touch
          </Link>
        </div>
      </div>

      {/* Features Section */}
      <div className="container text-center my-5">
        <h2 className="mb-4 text-primary">Why Choose MediConnect?</h2>
        <div className="row">
          <div className="col-md-4">
            <h5 className="text-success">Quick Hiring</h5>
            <p>Post and accept job vacancies in real-time with zero paperwork.</p>
          </div>
          <div className="col-md-4">
            <h5 className="text-info">Flexible Work</h5>
            <p>Doctors can choose work based on their time and expertise.</p>
          </div>
          <div className="col-md-4">
            <h5 className="text-warning">Reliable Matches</h5>
            <p>Smart matching ensures qualified doctors reach hospitals fast.</p>
          </div>
        </div>
      </div>

      {/* Testimonials */}
      <div className="bg-light py-5">
        <div className="container text-center">
          <h3 className="mb-4">What Our Users Say</h3>
          <div className="row">
            <div className="col-md-6 mb-4">
              <div className="p-4 border rounded shadow-sm">
                <p>"MediConnect helped us find a qualified replacement in hours. Brilliant!"</p>
                <strong>- Dr. Aditi Sharma, Hospital Admin</strong>
              </div>
            </div>
            <div className="col-md-6 mb-4">
              <div className="p-4 border rounded shadow-sm">
                <p>"I love how easy it is to pick shifts that fit my schedule."</p>
                <strong>- Dr. Rahul Mehta, Physician</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

    
    </div>
  );
};

export default Home;
