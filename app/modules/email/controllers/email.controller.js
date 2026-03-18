const emailService = require('../services/email.service');

exports.sendInterviewEmail = async (req, res) => {
  try {
    const { to, cc, subject, body, isHtml } = req.body;

    if (!to || !subject || !body) {
      return res.status(400).json({ message: 'to, subject and body are required' });
    }

    await emailService.sendInterviewEmail({ to, cc, subject, body, isHtml });

    return res.status(200).json({ message: 'Email sent successfully' });
  } catch (error) {
    console.error('sendInterviewEmail error:', error);
    return res.status(500).json({ message: 'Failed to send email', error: error.message });
  }
};
