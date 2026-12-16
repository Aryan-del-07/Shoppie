const nodemailer = require('nodemailer');

const sendEmail = async ({ email, subject, message }) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('Email credentials are not configured; skipping email delivery');
    return false;
  }

  if (!email || !subject || !message) {
    throw new Error('Email recipient, subject, and message are required');
  }

  try {
    const transporter = nodemailer.createTransport({
        service: 'Gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 10000,
    });
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject,
        html: message,
    };
    await transporter.sendMail(mailOptions);
    console.log('Email sent successfully'); 
    return true;
    }
    catch (error) {
    console.error('Error sending email:', error);
    return false;
  }

};

module.exports = sendEmail;