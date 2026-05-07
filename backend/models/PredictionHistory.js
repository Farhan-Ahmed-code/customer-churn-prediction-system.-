const mongoose = require('mongoose')

const PredictionHistorySchema = new mongoose.Schema(
  {
    // ── Customer input ──────────────────────────────────────────────────────
    customerData: {
      gender:           { type: String },
      SeniorCitizen:    { type: Number },
      Partner:          { type: String },
      Dependents:       { type: String },
      tenure:           { type: Number },
      PhoneService:     { type: String },
      MultipleLines:    { type: String },
      InternetService:  { type: String },
      OnlineSecurity:   { type: String },
      OnlineBackup:     { type: String },
      DeviceProtection: { type: String },
      TechSupport:      { type: String },
      StreamingTV:      { type: String },
      StreamingMovies:  { type: String },
      Contract:         { type: String },
      PaperlessBilling: { type: String },
      PaymentMethod:    { type: String },
      MonthlyCharges:   { type: Number },
      TotalCharges:     { type: Number },
    },

    // ── FastAPI result ──────────────────────────────────────────────────────
    prediction:  { type: String, required: true, enum: ['Churn', 'No Churn'] },
    probability: { type: String, required: true },   // e.g. "73.45%"
    detail: {
      churn_probability:    { type: Number },
      no_churn_probability: { type: Number },
      raw_prediction:       { type: Number },
    },
  },
  {
    timestamps: true,   // adds createdAt + updatedAt automatically
  }
)

// Index for fast latest-first queries
PredictionHistorySchema.index({ createdAt: -1 })

module.exports = mongoose.model('PredictionHistory', PredictionHistorySchema)
