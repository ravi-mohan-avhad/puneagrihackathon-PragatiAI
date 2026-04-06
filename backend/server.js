const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const cropCalendarRoutes = require('./routes/cropCalendar');
const satelliteDataRoutes = require('./routes/satelliteData');
const aiRecommendationRoutes = require('./routes/aiRecommendations');
const sosEmergencyRoutes = require('./routes/sosEmergency');
const sustainablePracticesRoutes = require('./routes/sustainablePractices');
const weatherRoutes = require('./routes/weather');
const governmentSchemesRoutes = require('./routes/governmentSchemes');
const mandiDataRoutes = require('./routes/mandiData');
const debtCounselingRoutes = require('./routes/debtCounseling');
const cropDamageRoutes = require('./routes/cropDamage');
const cropDamageReliefRoutes = require('./routes/cropDamageRelief');
const { router: authRoutes } = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (frontend)
app.use(express.static('public'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/crop-calendar', cropCalendarRoutes);
app.use('/api/satellite-data', satelliteDataRoutes);
app.use('/api/ai-recommendations', aiRecommendationRoutes);
app.use('/api/sos', sosEmergencyRoutes);
app.use('/api/sustainable-practices', sustainablePracticesRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/government-schemes', governmentSchemesRoutes);
app.use('/api/mandi-data', mandiDataRoutes);
app.use('/api/debt-counseling', debtCounselingRoutes);
app.use('/api/crop-damage', cropDamageRoutes);
app.use('/api/crop-damage-relief', cropDamageReliefRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Crop Calendar API is running',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route not found',
    message: `Cannot ${req.method} ${req.originalUrl}`
  });
});

app.listen(PORT, () => {
  console.log(`🌾 Crop Calendar API server running on port ${PORT}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
});
