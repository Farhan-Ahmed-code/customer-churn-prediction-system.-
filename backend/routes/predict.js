const axios              = require('axios')
const PredictionHistory  = require('../models/PredictionHistory')

const ML_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000'

// ── POST /api/predict ─────────────────────────────────────────────────────
// 1. Forward customer data to FastAPI
// 2. Save result + input to MongoDB
// 3. Return merged response to React
const predict = async (req, res) => {
  const customerData = req.body

  // ── Basic input presence check ──────────────────────────────────────────
  if (!customerData || Object.keys(customerData).length === 0) {
    return res.status(400).json({ error: 'Request body is empty. Provide customer data.' })
  }

  // ── Forward to FastAPI ──────────────────────────────────────────────────
  let mlResponse
  try {
    mlResponse = await axios.post(`${ML_URL}/predict`, customerData, {
      timeout: 10_000,   // 10 s timeout
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    // Distinguish "service offline" from other errors
    if (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND' || err.code === 'ETIMEDOUT') {
      return res.status(503).json({
        error: 'ML service is offline',
        detail: 'FastAPI server at ' + ML_URL + ' is not responding. Start it with: uvicorn main:app --port 8000',
      })
    }

    // FastAPI returned a validation / 4xx error — forward it
    if (err.response) {
      return res.status(err.response.status).json({
        error: 'ML service rejected the request',
        detail: err.response.data,
      })
    }

    return res.status(500).json({ error: 'Unexpected error calling ML service', detail: err.message })
  }

  const mlData = mlResponse.data // { Prediction, Probability, detail: {...} }

  // ── Persist to MongoDB ──────────────────────────────────────────────────
  try {
    await PredictionHistory.create({
      customerData,
      prediction:  mlData.Prediction,
      probability: mlData.Probability,
      detail:      mlData.detail,
    })
  } catch (dbErr) {
    // Don't fail the whole request if DB write fails — just warn
    console.warn('⚠️  Failed to save prediction to DB:', dbErr.message)
  }

  // ── Return to React ─────────────────────────────────────────────────────
  return res.status(200).json(mlData)
}

// ── GET /api/history ──────────────────────────────────────────────────────
// Returns the last 10 predictions, newest first
const getHistory = async (req, res) => {
  try {
    const limit   = parseInt(req.query.limit) || 10
    const records = await PredictionHistory
      .find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean()

    return res.status(200).json({
      count:   records.length,
      history: records,
    })
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch history', detail: err.message })
  }
}

// ── DELETE /api/history/:id ───────────────────────────────────────────────
const deleteRecord = async (req, res) => {
  try {
    const deleted = await PredictionHistory.findByIdAndDelete(req.params.id)
    if (!deleted) return res.status(404).json({ error: 'Record not found' })
    return res.status(200).json({ message: 'Record deleted' })
  } catch (err) {
    return res.status(500).json({ error: 'Delete failed', detail: err.message })
  }
}

module.exports = { predict, getHistory, deleteRecord }
