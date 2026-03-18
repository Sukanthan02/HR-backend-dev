const emailMiddleware = require('../../../middleware/email.service');

exports.sendInterviewEmail = async ({ to, cc, subject, body, isHtml }) => {
  if (isHtml) {
    await emailMiddleware.sendCustomEmail(to, cc, subject, body, null);
  } else {
    await emailMiddleware.sendCustomEmail(to, cc, subject, null, body);
  }
};
