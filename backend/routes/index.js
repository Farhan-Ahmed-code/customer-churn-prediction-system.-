const express = require('express')
const { predict, getHistory, deleteRecord } = require('../routes/predict')

const router = express.Router()

// Prediction proxy
router.post('/predict',        predict)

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
