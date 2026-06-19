const axios              = require('axios')
const fs                 = require('fs')
const path               = require('path')
const PredictionHistory  = require('../models/PredictionHistory')

const rawMlUrl = process.env.ML_SERVICE_URL || 'http://localhost:8000'
const ML_URL = rawMlUrl.replace(/\/+$/, '')

// ── POST /api/predict ─────────────────────────────────────────────────────
const predict = async (req, res) => {
  const customerData = req.body

  if (!customerData || Object.keys(customerData).length === 0) {
    return res.status(400).json({ error: 'Request body is empty. Provide customer data.' })
  }

  const domain = customerData.domain || 'telecom'
  let mlResponse
  try {
    mlResponse = await axios.post(`${ML_URL}/predict/${domain}`, customerData, {
      timeout: 10_000,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error('Prediction proxy error:', err.response?.data || err.message);
    const detailMessage = err.response?.data?.detail || err.message;

    if (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND' || err.code === 'ETIMEDOUT') {
      return res.status(503).json({
        error: 'ML service is offline',
        detail: 'FastAPI server at ' + ML_URL + ' is not responding.',
      })
    }
    return res.status(err.response?.status || 500).json({
      error: 'ML service rejected the request',
      detail: detailMessage,
    })
  }

  const mlData = mlResponse.data

  try {
    await PredictionHistory.create({
      customerData,
      prediction:  mlData.prediction,
      probability: mlData.probability,
      detail:      mlData.detail,
    })
  } catch (dbErr) {
    console.warn('⚠️  Failed to save prediction to DB:', dbErr.message)
  }

  // Trigger campaign flow asynchronously
  const { triggerCampaigns } = require('../services/campaignTrigger');
  const customerId = customerData.id || customerData.customerID || customerData.customer_id || 'unknown';
  const churnRisk = mlData.detail?.churn_probability || parseFloat(mlData.probability) || 0;
  triggerCampaigns({
    customerId,
    customerData,
    churnRisk,
    domain,
    tenantId: req.user?.id
  }).catch(err => console.error('Error triggering campaigns:', err));

  return res.status(200).json(mlData)
}

// ── GET /api/history ──────────────────────────────────────────────────────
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

// ── GET /api/predict/schema ───────────────────────────────────────────────
const getSchema = async (req, res) => {
  try {
    const domain = req.query.domain || 'telecom'
    const domainMapping = {
      neobanking: 'fintech',
      fitness: 'gym'
    };
    const schemaFile = domainMapping[domain] || domain;
    const schemaPath = path.join(__dirname, '../../ml-service/schemas', `${schemaFile}_schema.json`)
    
    if (!fs.existsSync(schemaPath)) {
      return res.status(404).json({ error: `Schema for domain '${domain}' not found.` })
    }
    
    const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'))
    return res.status(200).json(schema)
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load schema', detail: err.message })
  }
}

module.exports = { predict, getHistory, deleteRecord, getSchema }
