const nodemailer = require('nodemailer');
const { port } = require('../config/config');
const config = require('../config/config');
const transport = nodemailer.createTransport(config.email.smtp);

if (config.env !== 'test') {
  transport
    .verify()
    .then(() => console.log('Connected to email server'))
}

/**
 * Send an email
 * @param {string} to
 * @param {string} subject
 * @param {string} text
 * @returns {Promise}
 */

 const sendEmail = async (to, subject, text) => {
  const msg = { from: config.email.from, to, subject, text };
  await transport.sendMail(msg);
};

/**
 * Send a customizable email (supports cc and html)
 * @param {string|string[]} to
 * @param {string|string[]} cc
 * @param {string} subject
 * @param {string} html
 * @param {string} text
 */
const sendCustomEmail = async (to, cc, subject, html, text) => {
  const msg = { from: config.email.from, to, subject };
  if (cc) msg.cc = cc;
  if (html) msg.html = html;
  if (text) msg.text = text;
  await transport.sendMail(msg);
};

/**
 * Send reset password email
 * @param {string} to
 * @param {string} token
 * @returns {Promise}
 */
 const sendResetPasswordEmail = async (to, token) => {
  const subject = 'Reset password';
  const baseappurl = config.APP_URL;
  // replace this url with the link to the reset password page of your front-end app
  const resetPasswordUrlwithbase =  `${baseappurl}/auth/reset-password?token=${token}`;
  const text = `Dear user,
To reset your password, click on this link: ${resetPasswordUrlwithbase}
If you did not request any password resets, then ignore this email.`;
  await sendEmail(to, subject, text);
};

const PasswordResetSuccess = async (to, token) => {
  const subject = 'Reset password Success';
  // replace this url with the link to the reset password page of your front-end app
  const text = `Dear user,
Your password has been reset successfully`;
  await sendEmail(to, subject, text);
};


const createorderemail = async (to, workOrderNumber) => {
  const subject = 'Order created';
  const text = `Dear user,
    Thank you for placing order . Order will be approved within 4-6 working days and you can view the status of the order in your order list.
    Order Id: ${workOrderNumber}
    
  

    Thank You,
    
    `;

  await sendEmail(to, subject, text);
}





const sendConfirmBookingMail = async (to, firstName, lastName, professional, profbooking, existingSlot, professionalData) => {
  const subject = 'Booking confirmation';
  const text = `Dear ${firstName} ${lastName},
    Your booking has been confirmed with ${professional.firstName} ${professional.lastName} for ${profbooking.bookingDate}.
    Booking Number: ${profbooking.bookingNumber}
    Category Name: ${professionalData.categorie[0].categorieName}
    Start Time: ${existingSlot.slotTime}
    End Time: ${existingSlot.endTime}
    Descriptions: ${profbooking.descriptions}
    bookingFor:${profbooking.bookingFor}
    statusInfo:${profbooking.statusInfo}`;

  await sendEmail(to, subject, text);
}

  const sendCancelBookingMail = async (to, firstName, lastName, userCancel) => {
    const subject = 'cancel request send to admin';
    const text = `Dear ${firstName} ${lastName},
        Booking Number: ${userCancel.bookingNumber}
        Booking Date: ${userCancel.bookingDate}
        Start Slot: ${userCancel.startSlot}
        End Slot: ${userCancel.endSlot}
        Descriptions: ${userCancel.descriptions}`;
    
      await sendEmail(to, subject, text);
  }


  const storeregister = async (to,storeName ) => {
    const subject = 'Store created';
    const text = `Dear ${storeName},
      Thank you for creating a  Store . 
  
      Thank You,
      
      `;
  
    await sendEmail(to, subject, text);
  }



const sendInterviewSelectionEmail = async (to, userName, interviewDate) => {
  const subject = 'Interview Selection – Yakkay Technology';

  const text = `Dear ${userName},

Congratulations! You have been selected for the interview at **Yakkay Technology**.

Interview Details:
📅 Interview Date: ${interviewDate}
🏢 Company: Yakkay Technology

Please be available on the scheduled time. Our team will contact you with further information if needed.

Thank you,
Yakkay Technology Recruitment Team
`;

  await sendEmail(to, subject, text);
};

module.exports = {
  transport,
  sendResetPasswordEmail,
  PasswordResetSuccess,
  sendConfirmBookingMail,
  sendCancelBookingMail,
  createorderemail,
  storeregister,
  sendInterviewSelectionEmail,
  sendCustomEmail
};
