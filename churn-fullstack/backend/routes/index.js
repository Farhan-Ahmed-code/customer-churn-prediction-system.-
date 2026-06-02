const express = require('express')
const { predict, getHistory, deleteRecord, getSchema } = require('../routes/predict')

const router = express.Router()

// Feedback Analytics (Protected)
router.use('/feedback', require('./feedback'))

// Campaigns (Protected)
router.use('/campaigns', require('./campaigns'))

// Prediction proxy
router.post('/predict',        predict)
router.get('/predict/schema',  getSchema)

// History
router.get('/history',         getHistory)
router.delete('/history/:id',  deleteRecord)

// Health check — lets React check if the BFF is up
router.get('/health', (req, res) => {
  res.json({
    status:    'ok',
    service:   'churn-backend BFF',
    timestamp: new Date().toISOString(),
  })
})

module.exports = router
