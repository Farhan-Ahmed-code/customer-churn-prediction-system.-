require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

const app = express();

// ── Middleware ────────────────────────────────────────────────────────────────
// This allows your React app to talk to the backend
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json());

// ── MongoDB Atlas Connection ──────────────────────────────────────────────────
// Force the hardcoded string directly to ensure Render never sees "undefined"
const fallbackURI = "mongodb+srv://FARHAN:MDFARHAN@cluster0.tvtddai.mongodb.net/churndb?appName=Cluster0";
const finalURI = process.env.MONGO_URI || process.env.MONGODB_URI || fallbackURI;

mongoose
  .connect(finalURI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log('✅ Connected to MongoDB Atlas'))
  .catch((err) => {
    console.error('❌ Atlas connection failed:', err.message);
    // Do not exit the process immediately; let the logs capture the error
  });


// ── Auth Routes (CRITICAL FOR LOGIN) ──────────────────────────────────────────
// Make sure you have a folder called 'routes' with 'auth.js' inside it!
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

// ── App Routes ────────────────────────────────────────────────────────────────
const workflowRoutes = require('./routes/workflows');
const ingestionRoutes = require('./routes/ingestion');
const integrationsRoutes = require('./routes/integrations');
const campaignsRoutes = require('./routes/campaigns');
const statsRoutes = require('./routes/stats');

app.use('/api/workflows', workflowRoutes);
app.use('/api/ingestion', ingestionRoutes);
app.use('/api/integrations', integrationsRoutes);
app.use('/api/campaigns', campaignsRoutes);
app.use('/api/stats', statsRoutes);

// ── Mongoose Schema (For Predictions) ─────────────────────────────────────────
const predictionSchema = new mongoose.Schema(
  {
    customerData: {
      gender: String,
      SeniorCitizen: Number,
      Partner: String,
      Dependents: String,
      tenure: Number,
      PhoneService: String,
      MultipleLines: String,
      InternetService: String,
      OnlineSecurity: String,
      OnlineBackup: String,
      DeviceProtection: String,
      TechSupport: String,
      StreamingTV: String,
      StreamingMovies: String,
      Contract: String,
      PaperlessBilling: String,
      PaymentMethod: String,
      MonthlyCharges: Number,
      TotalCharges: Number,
    },
    prediction: { type: String, required: true },
    probability: { type: String, required: true },
    detail: {
      churn_probability: Number,
      no_churn_probability: Number,
      raw_prediction: Number,
    },
  },
  { timestamps: true }
);

const Prediction = mongoose.model('Prediction', predictionSchema);

// ── POST /api/predict ─────────────────────────────────────────────────────────
app.post('/api/predict', async (req, res) => {
  const customerData = req.body;

  if (!customerData || Object.keys(customerData).length === 0) {
    return res.status(400).json({ error: 'Request body is empty.' });
  }

  // Use user's domain or default to telecom
  const domain = req.user?.domain || req.body.domain || 'telecom';

  // Tenant Check: Fetch dynamic domain configuration
  const configPath = path.join(__dirname, 'config', 'domains', `${domain}.json`);
  let tenantConfig = {};
  if (fs.existsSync(configPath)) {
    tenantConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  }

  try {
    // Forward to FastAPI dynamically across the domain
    const mlServiceBase = (process.env.ML_SERVICE_URL || 'http://localhost:8000').replace(/\/+$/, '');
    const targetUrl = `${mlServiceBase}/predict/${domain}`;
    
    console.log('Sending ML request to:', targetUrl);

    const mlResponse = await axios.post(
      targetUrl,
      customerData,
      { timeout: 10000 }
    );
    const mlData = mlResponse.data;

    // Save to MongoDB securely
    const finalPrediction = mlData.prediction || mlData.Prediction;
    const finalProbability = mlData.probability || mlData.Probability;

    await Prediction.create({
      customerData,
      prediction: finalPrediction,
      probability: finalProbability,
      detail: mlData.detail,
    });

    // Trigger campaign flow asynchronously
    const { triggerCampaigns } = require('./services/campaignTrigger');
    const customerId = customerData.id || customerData.customerID || customerData.customer_id || 'unknown';
    const churnRisk = mlData.detail?.churn_probability || parseFloat(finalProbability) || 0;
    triggerCampaigns({
      customerId,
      customerData,
      churnRisk,
      domain,
      tenantId: req.tenantId
    }).catch(err => console.error('Error triggering campaigns:', err));

    return res.status(200).json({ 
      ...mlData, 
      prediction: finalPrediction, 
      probability: finalProbability, 
      tenantConfig 
    });
  } catch (err) {
    console.error('Prediction Error:', err);
    return res.status(500).json({ 
      error: 'Prediction failed', 
      detail: err.response?.data || err.message || "Unknown error" 
    });
  }
});

// ── POST /api/explain ─────────────────────────────────────────────────────────
app.post('/api/explain', async (req, res) => {
  const customerData = req.body;
  if (!customerData || Object.keys(customerData).length === 0) {
    return res.status(400).json({ error: 'Request body is empty.' });
  }

  const domain = req.user?.domain || req.body.domain || 'telecom';

  try {
    const mlServiceBase = (process.env.ML_SERVICE_URL || 'http://localhost:8000').replace(/\/+$/, '');
    const mlResponse = await axios.post(
      `${mlServiceBase}/explain/${domain}`,
      customerData,
      { timeout: 30000 }
    );
    return res.status(200).json(mlResponse.data);
  } catch (err) {
    console.error('Explain Error:', err.message);
    return res.status(500).json({ error: 'Explain failed', detail: err.message });
  }
});

// ── GET /api/history ──────────────────────────────────────────────────────────
app.get('/api/history', async (req, res) => {
  try {
    const records = await Prediction.find().sort({ createdAt: -1 }).limit(10);
    return res.status(200).json({ count: records.length, history: records });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch history' });
  }
});

// ── GET / (Health Check) ──────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: '🚀 ChurnSense BFF is running' });
});

// ── Start Server ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  // Trigger nodemon reload for .env changes - force update 1
  console.log(`
  ┌────────────────────────────────────────────┐
  │   ChurnSense BFF running → http://localhost:${PORT} │
  │   MongoDB Atlas         → Connected         │
  └────────────────────────────────────────────┘
  `);
});