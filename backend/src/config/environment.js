module.exports = {
  jwtSecret: process.env.JWT_SECRET || 'budget-system-secret-key',
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development'
};
