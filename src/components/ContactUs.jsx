import React from 'react';

export default function ContactUs() {
  return (
    <div className="container my-5">
      {/* Header */}
      <div className="text-center mb-5">
        <h2 className="text-primary">Contact MediConnect</h2>
        <p className="text-muted">
          We're here to help! Reach out via the form, or find our contact details below.
        </p>
      </div>

      {/* Contact Form */}
      <div className="row justify-content-center mb-5">
        <div className="col-md-8">
          <form>
            <div className="mb-3">
              <label htmlFor="name" className="form-label">Your Name</label>
              <input type="text" className="form-control" id="name" placeholder="John Doe" required />
            </div>
            <div className="mb-3">
              <label htmlFor="email" className="form-label">Your Email</label>
              <input type="email" className="form-control" id="email" placeholder="you@example.com" required />
            </div>
            <div className="mb-3">
              <label htmlFor="message" className="form-label">Message</label>
              <textarea className="form-control" id="message" rows="5" placeholder="Your message here..." required></textarea>
            </div>
            <button type="submit" className="btn btn-primary w-100">Send Message</button>
          </form>
        </div>
      </div>

      {/* Contact Details */}
      <div className="row mb-5">
        <div className="col-md-6">
          <h5>Head Office</h5>
          <p>123 MediConnect Lane, Health City, India</p>
          <p><strong>Email:</strong> support@mediconnect.com</p>
          <p><strong>Phone:</strong> +91 98765 43210</p>
        </div>
        <div className="col-md-6">
          <iframe
            title="MediConnect Location"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3153.393123456!2d78.4866713!3d17.385044!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bcb9731e0c58c71%3A0x2d34e0fbb5b6cd9a!2sHospital!5e0!3m2!1sen!2sin!4v1600000000000"
            width="100%" height="250" style={{ border: 0 }} allowFullScreen="" loading="lazy">
          </iframe>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="mb-5">
        <h4 className="text-primary">Frequently Asked Questions</h4>
        <div className="accordion mt-3" id="faqAccordion">
          <div className="accordion-item">
            <h2 className="accordion-header" id="faq1">
              <button className="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#collapse1">
                How can I register as a doctor?
              </button>
            </h2>
            <div id="collapse1" className="accordion-collapse collapse show" data-bs-parent="#faqAccordion">
              <div className="accordion-body">
                Go to the registration page and sign up as a doctor using your professional credentials.
              </div>
            </div>
          </div>
          <div className="accordion-item">
            <h2 className="accordion-header" id="faq2">
              <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapse2">
                Can hospitals edit posted vacancies?
              </button>
            </h2>
            <div id="collapse2" className="accordion-collapse collapse" data-bs-parent="#faqAccordion">
              <div className="accordion-body">
                Yes, hospitals can edit or cancel vacancies before they are accepted by a doctor.
              </div>
            </div>
          </div>
        </div>
      </div>

      
    </div>
  );
}
