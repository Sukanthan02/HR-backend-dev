module.exports = (app) => {
  const emailController = require('../controllers/email.controller');

  var router = require('express').Router();

  app.use(function (req, res, next) {
    res.header(
      'Access-Control-Allow-Headers',
      'x-access-token, Origin, Content-Type, Accept'
    );
    next();
  });

  // Send interview scheduling email
  router.post('/sendInterviewEmail', emailController.sendInterviewEmail);

  app.use('/api/email', router);
};
