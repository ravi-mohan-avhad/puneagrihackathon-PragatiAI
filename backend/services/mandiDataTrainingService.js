const MandiDataService = require('./mandiDataService');
const fs = require('fs').promises;
const path = require('path');

class MandiDataTrainingService {
  constructor() {
    this.mandiService = new MandiDataService();
    this.dataPath = path.join(__dirname, '../data/mandi_training_data.json');
    this.modelPath = path.join(__dirname, '../data/mandi_model.json');
    
    // Training configuration
    this.trainingConfig = {
      collectInterval: 30 * 60 * 1000, // Collect data every 30 minutes
      minDataPoints: 100, // Minimum data points before training
      features: [
        'modalPrice',
        'minPrice', 
        'maxPrice',
        'arrivals',
        'seasonality', // Month of year
        'dayOfWeek',
        'stateIndex',
        'commodityIndex'
      ],
      target: 'modalPrice'
    };

    this.commodityMapping = {
      'wheat': 0, 'rice': 1, 'maize': 2, 'onion': 3, 'potato': 4,
      'tomato': 5, 'soybean': 6, 'cotton': 7, 'sugarcane': 8,
      'chili': 9, 'turmeric': 10, 'coriander': 11
    };

    this.stateMapping = {
      'Maharashtra': 0, 'Punjab': 1, 'Haryana': 2, 'Uttar Pradesh': 3,
      'Karnataka': 4, 'Andhra Pradesh': 5, 'Tamil Nadu': 6, 'Gujarat': 7,
      'Rajasthan': 8, 'Madhya Pradesh': 9
    };

    console.log('🤖 Mandi Data Training Service initialized');
    
    // Start automatic data collection
    this.startDataCollection();
  }

  /**
   * Start automatic real-time data collection
   */
  startDataCollection() {
    console.log('📊 Starting real-time mandi data collection...');
    
    // Collect data immediately
    this.collectTrainingData();
    
    // Set up interval for continuous collection
    setInterval(() => {
      this.collectTrainingData();
    }, this.trainingConfig.collectInterval);
  }

  /**
   * Collect real-time training data from multiple commodities and states
   */
  async collectTrainingData() {
    try {
      console.log('🔄 Collecting real-time mandi data for training...');
      
      const commodities = ['wheat', 'rice', 'onion', 'potato', 'tomato'];
      const states = ['Maharashtra', 'Punjab', 'Haryana', 'Uttar Pradesh'];
      const collectedData = [];

      for (const commodity of commodities) {
        for (const state of states) {
          try {
            const data = await this.mandiService.getMandiPrices(commodity, state);
            
            if (data.success && data.data && data.data.length > 0) {
              const processedData = this.preprocessData(data.data, commodity, state);
              collectedData.push(...processedData);
              
              console.log(`✅ Collected ${processedData.length} data points for ${commodity} in ${state}`);
            }
          } catch (error) {
            console.warn(`⚠️ Failed to collect data for ${commodity} in ${state}:`, error.message);
          }
        }
      }

      if (collectedData.length > 0) {
        await this.saveTrainingData(collectedData);
        console.log(`💾 Saved ${collectedData.length} new training data points`);
        
        // Check if we have enough data to train
        const totalData = await this.loadTrainingData();
        if (totalData.length >= this.trainingConfig.minDataPoints) {
          console.log(`🎯 Sufficient data available (${totalData.length} points). Training model...`);
          await this.trainPredictionModel();
        }
      }

    } catch (error) {
      console.error('❌ Error collecting training data:', error.message);
    }
  }

  /**
   * Preprocess raw mandi data for ML training
   */
  preprocessData(rawData, commodity, state) {
    const now = new Date();
    const processedData = [];

    for (const record of rawData) {
      if (record.modalPrice && record.modalPrice > 0) {
        const features = {
          // Price features
          modalPrice: parseFloat(record.modalPrice),
          minPrice: parseFloat(record.minPrice || record.modalPrice),
          maxPrice: parseFloat(record.maxPrice || record.modalPrice),
          arrivals: parseFloat(record.arrivals || 0),
          
          // Temporal features
          seasonality: now.getMonth(), // 0-11
          dayOfWeek: now.getDay(), // 0-6
          hour: now.getHours(),
          
          // Categorical features
          commodityIndex: this.commodityMapping[commodity.toLowerCase()] || 0,
          stateIndex: this.stateMapping[state] || 0,
          
          // Metadata
          timestamp: now.toISOString(),
          commodity: commodity,
          state: state,
          market: record.market,
          source: record.source,
          
          // Derived features
          priceSpread: (record.maxPrice || record.modalPrice) - (record.minPrice || record.modalPrice),
          priceVolatility: this.calculateVolatility(record),
          
          // Target variable
          target: parseFloat(record.modalPrice)
        };

        processedData.push(features);
      }
    }

    return processedData;
  }

  /**
   * Calculate price volatility indicator
   */
  calculateVolatility(record) {
    const modal = parseFloat(record.modalPrice);
    const min = parseFloat(record.minPrice || modal);
    const max = parseFloat(record.maxPrice || modal);
    
    if (modal === 0) return 0;
    return ((max - min) / modal) * 100; // Volatility as percentage
  }

  /**
   * Save training data to file
   */
  async saveTrainingData(newData) {
    try {
      let existingData = [];
      
      try {
        const fileData = await fs.readFile(this.dataPath, 'utf8');
        existingData = JSON.parse(fileData);
      } catch (error) {
        // File doesn't exist yet, start with empty array
        console.log('📁 Creating new training data file');
      }

      // Append new data
      existingData.push(...newData);
      
      // Keep only recent data (last 10,000 points)
      if (existingData.length > 10000) {
        existingData = existingData.slice(-10000);
      }

      await fs.writeFile(this.dataPath, JSON.stringify(existingData, null, 2));
      
    } catch (error) {
      console.error('❌ Error saving training data:', error.message);
    }
  }

  /**
   * Load training data from file
   */
  async loadTrainingData() {
    try {
      const fileData = await fs.readFile(this.dataPath, 'utf8');
      return JSON.parse(fileData);
    } catch (error) {
      console.log('📁 No existing training data found');
      return [];
    }
  }

  /**
   * Train prediction model using collected data
   */
  async trainPredictionModel() {
    try {
      console.log('🎯 Training price prediction model...');
      
      const trainingData = await this.loadTrainingData();
      
      if (trainingData.length < this.trainingConfig.minDataPoints) {
        console.log(`⚠️ Insufficient data for training. Need ${this.trainingConfig.minDataPoints}, have ${trainingData.length}`);
        return null;
      }

      // Prepare features and targets
      const features = trainingData.map(item => [
        item.minPrice,
        item.maxPrice,
        item.arrivals,
        item.seasonality,
        item.dayOfWeek,
        item.stateIndex,
        item.commodityIndex,
        item.priceSpread,
        item.priceVolatility
      ]);

      const targets = trainingData.map(item => item.target);

      // Simple linear regression model
      const model = this.trainLinearRegression(features, targets);
      
      // Calculate model metrics
      const metrics = this.evaluateModel(model, features, targets);
      
      // Save model
      const modelData = {
        model: model,
        metrics: metrics,
        trainingSize: trainingData.length,
        features: this.trainingConfig.features,
        timestamp: new Date().toISOString(),
        version: '1.0'
      };

      await fs.writeFile(this.modelPath, JSON.stringify(modelData, null, 2));
      
      console.log('✅ Model training completed!');
      console.log(`📊 Training size: ${trainingData.length} samples`);
      console.log(`📈 Model R²: ${metrics.r2.toFixed(4)}`);
      console.log(`📉 RMSE: ${metrics.rmse.toFixed(2)}`);
      
      return modelData;

    } catch (error) {
      console.error('❌ Error training model:', error.message);
      return null;
    }
  }

  /**
   * Simple linear regression implementation
   */
  trainLinearRegression(features, targets) {
    const n = features.length;
    const numFeatures = features[0].length;
    
    // Initialize weights
    let weights = new Array(numFeatures + 1).fill(0); // +1 for bias
    const learningRate = 0.0001;
    const epochs = 1000;

    // Normalize features
    const featureStats = this.normalizeFeatures(features);
    const normalizedFeatures = featureStats.normalized;

    // Gradient descent
    for (let epoch = 0; epoch < epochs; epoch++) {
      let totalError = 0;
      const gradients = new Array(numFeatures + 1).fill(0);

      for (let i = 0; i < n; i++) {
        // Prediction
        let prediction = weights[0]; // bias
        for (let j = 0; j < numFeatures; j++) {
          prediction += weights[j + 1] * normalizedFeatures[i][j];
        }

        const error = prediction - targets[i];
        totalError += error * error;

        // Calculate gradients
        gradients[0] += error; // bias gradient
        for (let j = 0; j < numFeatures; j++) {
          gradients[j + 1] += error * normalizedFeatures[i][j];
        }
      }

      // Update weights
      for (let j = 0; j < weights.length; j++) {
        weights[j] -= (learningRate * gradients[j]) / n;
      }
    }

    return {
      weights: weights,
      featureStats: featureStats.stats
    };
  }

  /**
   * Normalize features for better training
   */
  normalizeFeatures(features) {
    const numFeatures = features[0].length;
    const stats = [];
    const normalized = [];

    // Calculate mean and std for each feature
    for (let j = 0; j < numFeatures; j++) {
      const values = features.map(row => row[j]);
      const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
      const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
      const std = Math.sqrt(variance) || 1; // Avoid division by zero
      
      stats[j] = { mean, std };
    }

    // Normalize features
    for (let i = 0; i < features.length; i++) {
      normalized[i] = [];
      for (let j = 0; j < numFeatures; j++) {
        normalized[i][j] = (features[i][j] - stats[j].mean) / stats[j].std;
      }
    }

    return { normalized, stats };
  }

  /**
   * Evaluate model performance
   */
  evaluateModel(model, features, targets) {
    const predictions = [];
    const n = features.length;

    // Make predictions
    for (let i = 0; i < n; i++) {
      let prediction = model.weights[0]; // bias
      for (let j = 0; j < features[i].length; j++) {
        const normalizedValue = (features[i][j] - model.featureStats[j].mean) / model.featureStats[j].std;
        prediction += model.weights[j + 1] * normalizedValue;
      }
      predictions.push(prediction);
    }

    // Calculate metrics
    const meanTarget = targets.reduce((sum, val) => sum + val, 0) / n;
    let totalSumSquares = 0;
    let residualSumSquares = 0;

    for (let i = 0; i < n; i++) {
      totalSumSquares += Math.pow(targets[i] - meanTarget, 2);
      residualSumSquares += Math.pow(targets[i] - predictions[i], 2);
    }

    const r2 = 1 - (residualSumSquares / totalSumSquares);
    const rmse = Math.sqrt(residualSumSquares / n);

    return { r2, rmse, predictions };
  }

  /**
   * Load trained model
   */
  async loadModel() {
    try {
      const modelData = await fs.readFile(this.modelPath, 'utf8');
      return JSON.parse(modelData);
    } catch (error) {
      console.log('📁 No trained model found');
      return null;
    }
  }

  /**
   * Predict price using trained model
   */
  async predictPrice(commodity, state, additionalFeatures = {}) {
    try {
      const model = await this.loadModel();
      if (!model) {
        throw new Error('No trained model available');
      }

      // Get current market data for context
      const currentData = await this.mandiService.getMandiPrices(commodity, state);
      
      if (!currentData.success || !currentData.data || currentData.data.length === 0) {
        throw new Error('No current market data available');
      }

      const avgCurrentPrice = currentData.data.reduce((sum, item) => sum + item.modalPrice, 0) / currentData.data.length;
      const avgArrivals = currentData.data.reduce((sum, item) => sum + (item.arrivals || 0), 0) / currentData.data.length;

      // Prepare features for prediction
      const now = new Date();
      const features = [
        avgCurrentPrice * 0.95, // Estimated min price
        avgCurrentPrice * 1.05, // Estimated max price
        additionalFeatures.arrivals || avgArrivals,
        now.getMonth(),
        now.getDay(),
        this.stateMapping[state] || 0,
        this.commodityMapping[commodity.toLowerCase()] || 0,
        avgCurrentPrice * 0.1, // Price spread
        5.0 // Default volatility
      ];

      // Normalize features
      const normalizedFeatures = [];
      for (let j = 0; j < features.length; j++) {
        normalizedFeatures[j] = (features[j] - model.model.featureStats[j].mean) / model.model.featureStats[j].std;
      }

      // Make prediction
      let prediction = model.model.weights[0]; // bias
      for (let j = 0; j < normalizedFeatures.length; j++) {
        prediction += model.model.weights[j + 1] * normalizedFeatures[j];
      }

      // Calculate confidence interval (simple approach)
      const confidence = Math.max(0.85, model.metrics.r2);
      const errorMargin = prediction * (1 - confidence) * 0.5;

      return {
        predictedPrice: Math.round(prediction),
        confidence: Math.round(confidence * 100),
        range: {
          min: Math.round(prediction - errorMargin),
          max: Math.round(prediction + errorMargin)
        },
        currentAverage: Math.round(avgCurrentPrice),
        modelMetrics: {
          r2: model.metrics.r2,
          rmse: model.metrics.rmse,
          trainingSize: model.trainingSize
        },
        features: {
          commodity,
          state,
          timestamp: now.toISOString()
        }
      };

    } catch (error) {
      console.error('❌ Error making prediction:', error.message);
      throw error;
    }
  }

  /**
   * Get model training status and statistics
   */
  async getTrainingStatus() {
    try {
      const trainingData = await this.loadTrainingData();
      const model = await this.loadModel();

      return {
        dataCollected: trainingData.length,
        minimumRequired: this.trainingConfig.minDataPoints,
        modelTrained: !!model,
        lastModelTraining: model ? model.timestamp : null,
        modelPerformance: model ? model.metrics : null,
        dataCollectionInterval: this.trainingConfig.collectInterval / 1000 / 60, // minutes
        supportedCommodities: Object.keys(this.commodityMapping),
        supportedStates: Object.keys(this.stateMapping)
      };
    } catch (error) {
      console.error('❌ Error getting training status:', error.message);
      return null;
    }
  }

  /**
   * Manual training trigger
   */
  async manualTrain() {
    console.log('🔄 Manual training triggered...');
    
    // Collect fresh data
    await this.collectTrainingData();
    
    // Train model
    return await this.trainPredictionModel();
  }

  /**
   * Get price insights and recommendations
   */
  async getPriceInsights(commodity, state) {
    try {
      const prediction = await this.predictPrice(commodity, state);
      const currentData = await this.mandiService.getMandiPrices(commodity, state);
      
      const insights = [];
      
      if (prediction.predictedPrice > prediction.currentAverage * 1.05) {
        insights.push({
          type: 'price_increase',
          message: `Price expected to increase by ${Math.round(((prediction.predictedPrice - prediction.currentAverage) / prediction.currentAverage) * 100)}%`,
          recommendation: 'Consider delaying sale for better prices',
          confidence: prediction.confidence
        });
      } else if (prediction.predictedPrice < prediction.currentAverage * 0.95) {
        insights.push({
          type: 'price_decrease',
          message: `Price expected to decrease by ${Math.round(((prediction.currentAverage - prediction.predictedPrice) / prediction.currentAverage) * 100)}%`,
          recommendation: 'Consider selling soon before prices drop',
          confidence: prediction.confidence
        });
      } else {
        insights.push({
          type: 'price_stable',
          message: 'Prices expected to remain stable',
          recommendation: 'Normal market conditions, sell when convenient',
          confidence: prediction.confidence
        });
      }

      // Volatility insights
      if (currentData.success && currentData.marketInsights) {
        const priceRange = currentData.marketInsights.priceRange;
        const volatility = ((priceRange.max - priceRange.min) / currentData.marketInsights.averagePrice) * 100;
        
        if (volatility > 15) {
          insights.push({
            type: 'high_volatility',
            message: `High price volatility detected (${volatility.toFixed(1)}%)`,
            recommendation: 'Monitor prices closely, market is unstable',
            confidence: 90
          });
        }
      }

      return {
        prediction,
        insights,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      console.error('❌ Error generating price insights:', error.message);
      throw error;
    }
  }
}

module.exports = MandiDataTrainingService;
