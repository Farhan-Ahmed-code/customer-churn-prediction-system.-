// ─────────────────────────────────────────────────────────────────────────────
//  Churn Prediction — Node.js / Express BFF
//  Port 5000  |  Proxies to FastAPI :8000  |  Stores history in MongoDB Atlas
// ─────────────────────────────────────────────────────────────────────────────

require('dotenv').config()

const express  = require('express')
const cors     = require('cors')
const axios    = require('axios')
const mongoose = require('mongoose')

const app = express()

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }))
app.use(express.json())

// ── MongoDB Atlas Connection ──────────────────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('✅  Connected to Atlas'))
  .catch((err) => {
    console.error('❌  Atlas connection failed:', err.message)
    process.exit(1)
  })

// ── Mongoose Schema ───────────────────────────────────────────────────────────
const predictionSchema = new mongoose.Schema(
  {
    // The 19 features sent from the React form
    customerData: {
      gender:           String,
      SeniorCitizen:    Number,
      Partner:          String,
      Dependents:       String,
      tenure:           Number,
      PhoneService:     String,
      MultipleLines:    String,
      InternetService:  String,
      OnlineSecurity:   String,
      OnlineBackup:     String,
      DeviceProtection: String,
      TechSupport:      String,
      StreamingTV:      String,
      StreamingMovies:  String,
      Contract:         String,
      PaperlessBilling: String,
      PaymentMethod:    String,
      MonthlyCharges:   Number,
      TotalCharges:     Number,
    },
    // Results from FastAPI
    prediction:  { type: String, required: true },   // "Churn" | "No Churn"
    probability: { type: String, required: true },   // "73.45%"
    detail: {
      churn_probability:    Number,
      no_churn_probability: Number,
      raw_prediction:       Number,
    },
  },
  { timestamps: true }   // adds createdAt + updatedAt automatically
)

const Prediction = mongoose.model('Prediction', predictionSchema)

// ── POST /api/predict ─────────────────────────────────────────────────────────
// 1. Receive customer data from React
// 2. Forward to FastAPI ML service
// 3. Save result + input to MongoDB Atlas
// 4. Return prediction to React
app.post('/api/predict', async (req, res) => {
  const customerData = req.body

  if (!customerData || Object.keys(customerData).length === 0) {
    return res.status(400).json({ error: 'Request body is empty.' })
  }

  // — Forward to FastAPI —
  let mlData
  try {
    const mlResponse = await axios.post(
      `${process.env.ML_SERVICE_URL || 'http://localhost:8000'}/predict`,
      customerData,
      { timeout: 10_000 }
    )
    mlData = mlResponse.data
  } catch (err) {
    // FastAPI is offline
    if (err.code === 'ECONNREFUSED' || err.code === 'ETIMEDOUT') {
      return res.status(503).json({
        error: 'ML service offline',
        detail: 'FastAPI is not running on port 8000. Start it with: uvicorn main:app --port 8000',
      })
    }
    // FastAPI returned a 4xx / 5xx
    if (err.response) {
      return res.status(err.response.status).json({
        error: 'ML service error',
        detail: err.response.data,
      })
    }
    return res.status(500).json({ error: 'Failed to call ML service', detail: err.message })
  }

  // — Save to MongoDB Atlas —
  try {
    await Prediction.create({
      customerData,
      prediction:  mlData.Prediction,
      probability: mlData.Probability,
      detail:      mlData.detail,
    })
    console.log(`📝  Saved prediction: ${mlData.Prediction} (${mlData.Probability})`)
  } catch (dbErr) {
    // Don't fail the response if DB write fails — just log it
    console.warn('⚠️  DB save failed:', dbErr.message)
  }

  return res.status(200).json(mlData)
})

// ── GET /api/history ──────────────────────────────────────────────────────────
// Returns the latest 10 predictions from MongoDB Atlas
app.get('/api/history', async (req, res) => {
  try {
    const limit   = Math.min(parseInt(req.query.limit) || 10, 100)
    const records = await Prediction
      .find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean()

    return res.status(200).json({ count: records.length, history: records })
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch history', detail: err.message })
  }
})

// ── GET / (health check) ──────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    status:    'ok',
    message:   '🚀 Churn BFF is running',
    endpoints: {
      predict: 'POST /api/predict',
      history: 'GET  /api/history',
    },
  })
})

// ── Start Server ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`
  ┌────────────────────────────────────────────┐
  │   Churn BFF running → http://localhost:${PORT}  │
  │   MongoDB Atlas     → Connected            │
  │   ML Service        → :8000                │
  └────────────────────────────────────────────┘
  `)
})
