export const termsndconditionHtml = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Merchant Terms & Conditions - Magic Meal</title>

    <style>
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }

      body {
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
          Oxygen, Ubuntu, Cantarell, sans-serif;
        line-height: 1.6;
        color: #2d3748;
        background-color: #ffffff;
      }

      /* Hero */
      .hero {
        background: linear-gradient(135deg, #1f2937 0%, #264941 100%);
        color: white;
        padding: 60px 24px 80px;
        text-align: center;
        position: relative;
        overflow: hidden;
      }

      .hero::before {
        content: "";
        position: absolute;
        inset: 0;
        background: url('data:image/svg+xml,<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="2" fill="rgba(255,255,255,0.1)"/></svg>')
          repeat;
        opacity: 0.3;
      }

      .hero-content {
        max-width: 800px;
        margin: 0 auto;
        position: relative;
        z-index: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
      }

      .hero-logo {
        width: 150px;
        height: auto;
        margin-bottom: 8px;
        filter: drop-shadow(0 10px 30px rgba(16, 185, 129, 0.35));
        display: block;

        /* filter: drop-shadow(0 6px 12px rgba(0, 0, 0, 0.25)); */
      }

      .hero h1 {
        font-size: 2.4rem;
        font-weight: 700;
        margin-bottom: 8px;
        line-height: 1.2;
      }

      .hero-company {
        font-size: 1rem;
        font-weight: 500;
        margin-top: 6px;
        color: rgba(255, 255, 255, 0.9);
      }

      .hero-date {
        font-size: 0.85rem;
        margin-top: 4px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: rgba(255, 255, 255, 0.6);
      }

      /* Container */
      .container {
        max-width: 900px;
        margin: 0 auto;
        padding: 60px 24px;
      }

      .section {
        margin-bottom: 48px;
      }

      .section-number {
        width: 40px;
        height: 40px;
        background: linear-gradient(135deg, #10b981, #059669);
        color: #fff;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 600;
        margin-bottom: 12px;
      }

      .section h2 {
        font-size: 1.75rem;
        color: #1f2937;
        margin-bottom: 16px;
        font-weight: 600;
      }

      .section h3 {
        font-size: 1.25rem;
        color: #374151;
        margin-top: 20px;
        margin-bottom: 12px;
        font-weight: 600;
      }

      .section p {
        font-size: 1rem;
        line-height: 1.8;
        color: #4b5563;
        margin-bottom: 16px;
      }

      .section ul {
        list-style: none;
        margin-bottom: 16px;
      }

      .section li {
        padding-left: 32px;
        position: relative;
        margin-bottom: 12px;
        color: #4b5563;
      }

      .section li::before {
        content: "✓";
        position: absolute;
        left: 0;
        color: #10b981;
        font-weight: bold;
        font-size: 1.2rem;
      }

      .divider {
        height: 1px;
        background: #e5e7eb;
        margin: 40px 0;
      }

      /* Contact */
      .contact-section {
        background: #f9fafb;
        padding: 40px 24px;
        border-radius: 12px;
        text-align: center;
      }

      /* Footer */
      .footer {
        padding: 20px 24px;
        background: linear-gradient(135deg, #1f2937 0%, #264941 100%);
        color: white;
        text-align: center;
        margin-top: 80px;
      }

      .footer-content {
        max-width: 1200px;
        margin: 0 auto;
      }

      .footer-logo {
        font-size: 1.5rem;
        font-weight: 700;
        margin-bottom: 12px;
        color: #10b981;
      }

      .footer-tagline {
        font-size: 0.95rem;
        opacity: 0.85;
        margin-bottom: 20px;
      }

      .footer-note {
        font-size: 0.875rem;
        opacity: 0.7;
        padding-top: 20px;
        border-top: 1px solid rgba(255, 255, 255, 0.1);
      }

      @media (max-width: 768px) {
        .hero h1 {
          font-size: 2rem;
        }
      }
    </style>
  </head>

  <body>
    <!-- HERO -->
    <section class="hero">
      <div class="hero-content">
        <h1>Magic Meal Portal LLC</h1>
        <p class="hero-company">Merchant Terms & Conditions</p>
        <p class="hero-date">Last Updated: December 2025</p>
      </div>
    </section>

    <div class="container">
      <!-- 1 -->
      <div class="section">
        <h2>1. Introduction</h2>
        <p>
          These Merchant Terms & Conditions (“Terms”) govern your access to and
          use of the Magic Meal Platform as a Merchant. By registering and
          listing products, you agree to comply with these Terms.
        </p>
        <p>
          If you do not agree, you must not register or use the Platform. Magic
          Meal operates in the United Arab Emirates (UAE) and complies with UAE
          laws.
        </p>
      </div>

      <div class="divider"></div>

      <!-- 2 -->
      <div class="section">
        <h2>2. Definitions</h2>
        <ul>
          <li>
            <strong>Platform:</strong> Magic Meal mobile app, website, and
            services
          </li>
          <li>
            <strong>Merchant:</strong> A registered food or grocery provider
          </li>
          <li><strong>Customer:</strong> Any person placing an order</li>
          <li><strong>Order:</strong> A confirmed booking via the Platform</li>
        </ul>
      </div>

      <div class="divider"></div>

      <!-- 3 -->
      <div class="section">
        <h2>3. Merchant Eligibility</h2>
        <ul>
          <li>Must be legally registered in the UAE</li>
          <li>
            Must comply with food safety, hygiene, and licensing regulations
          </li>
        </ul>
      </div>

      <div class="divider"></div>

      <!-- 4 -->
      <div class="section">
        <h2>4. Merchant Responsibilities</h2>

        <h3>Product Listings</h3>
        <ul>
          <li>Provide accurate descriptions, pricing, allergens, and images</li>
          <li>Update surplus inventory promptly</li>
          <li>Comply with UAE food safety laws</li>
        </ul>

        <h3>Order Fulfillment</h3>
        <ul>
          <li>Prepare and package food safely</li>
          <li>Ensure availability at scheduled pickup time</li>
          <li>Notify Magic Meal of cancellations immediately</li>
        </ul>

        <h3>Communication</h3>
        <ul>
          <li>Respond promptly to Customer inquiries</li>
          <li>Resolve complaints directly</li>
          <li>Maintain accurate business contact details</li>
        </ul>
      </div>

      <div class="divider"></div>

      <!-- 5 -->
      <div class="section">
        <h2>5. Fees & Payments</h2>
        <ul>
          <li>35% commission + applicable VAT per confirmed order</li>
          <li>Payments processed via approved gateways</li>
          <li>Merchants must provide accurate bank details</li>
        </ul>
      </div>

      <div class="divider"></div>

      <!-- 6 -->
      <div class="section">
        <h2>6. Cancellations & Refunds</h2>
        <p>Merchants must honor confirmed orders.</p>
        <ul>
          <li>Merchant cancellation</li>
          <li>Unforeseen inability to fulfill orders</li>
        </ul>
      </div>

      <div class="divider"></div>

      <!-- 7 -->
      <div class="section">
        <h2>7. Merchant Conduct</h2>
        <ul>
          <li>No prohibited or unsafe items</li>
          <li>No misrepresentation</li>
          <li>No fraud or illegal activity</li>
          <li>No harassment of Customers or staff</li>
        </ul>
      </div>

      <div class="divider"></div>

      <!-- 8 -->
      <div class="section">
        <h2>8. Liability & Indemnity</h2>
        <p>
          Merchants are fully responsible for food safety, legality, and
          quality, and agree to indemnify Magic Meal against claims arising from
          their products.
        </p>
      </div>

      <div class="divider"></div>

      <!-- 9 -->
      <div class="section">
        <h2>9. Intellectual Property</h2>
        <p>
          Merchants grant Magic Meal a non-exclusive license to display content
          for platform operations and marketing.
        </p>
      </div>

      <div class="divider"></div>

      <!-- 10 -->
      <div class="section">
        <h2>10. Account & Security</h2>
        <p>
          Accurate business information and secure credentials are mandatory.
          Unauthorized access may result in termination.
        </p>
      </div>

      <div class="divider"></div>

      <!-- 11 -->
      <div class="section">
        <h2>11. Termination</h2>
        <p>
          Magic Meal may suspend or terminate Merchant access for violations,
          unsafe practices, or compliance failures.
        </p>
      </div>

      <div class="divider"></div>

      <!-- 12 -->
      <div class="section">
        <h2>12. Amendments</h2>
        <p>
          Continued use of the Platform after updates constitutes acceptance of
          revised Terms.
        </p>
      </div>

      <div class="divider"></div>

      <!-- 13 -->
      <div class="section">
        <h2>13. Governing Law</h2>
        <p>These Terms are governed by the laws of the United Arab Emirates.</p>
      </div>

      <div class="divider"></div>

      <!-- 14 -->
      <div class="section">
        <h2>14. Contact Information</h2>
        <div class="contact-section">
          <h3>Magic Meal Portal LLC</h3>
          <div class="contact-info">
            <p><strong>Support Email:</strong> info@magicmeal.net</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <footer class="footer">
      <div class="footer-content">
        <div class="footer-logo">Magic Meal</div>
        <p class="footer-tagline">Don't waste it, Taste it...</p>
        <p class="footer-note">Magic Meal Portal LLC | All Rights Reserved</p>
      </div>
    </footer>
  </body>
</html>`