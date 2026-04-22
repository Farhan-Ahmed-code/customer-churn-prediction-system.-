// ─────────────────────────────────────────────────────────────────────────────
//  Churn Prediction — Node.js / Express BFF (Professional Version)
// ─────────────────────────────────────────────────────────────────────────────
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const app = express();

// ── Middleware ────────────────────────────────────────────────────────────────
// This allows your React app to talk to the backend
app.use(cors());
app.use(express.json());

// ── MongoDB Atlas Connection ──────────────────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB Atlas'))
  .catch((err) => {
    console.error('❌ Atlas connection failed:', err.message);
    process.exit(1);
  });

// ── Auth Routes (CRITICAL FOR LOGIN) ──────────────────────────────────────────
// Make sure you have a folder called 'routes' with 'auth.js' inside it!
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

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

  try {
    // Forward to FastAPI
    const mlResponse = await axios.post(
      `${process.env.ML_SERVICE_URL || 'http://localhost:8000'}/predict`,
      customerData,
      { timeout: 10000 }
    );
    const mlData = mlResponse.data;

    // Save to MongoDB
    await Prediction.create({
      customerData,
      prediction: mlData.Prediction,
      probability: mlData.Probability,
      detail: mlData.detail,
    });

    return res.status(200).json(mlData);
  } catch (err) {
    console.error('Prediction Error:', err.message);
    return res.status(500).json({ error: 'Prediction failed', detail: err.message });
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
  console.log(`
  ┌────────────────────────────────────────────┐
  │   ChurnSense BFF running → http://localhost:${PORT} │
  │   MongoDB Atlas         → Connected         │
  └────────────────────────────────────────────┘
  `);
});