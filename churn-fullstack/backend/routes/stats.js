const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const PredictionHistory = require('../models/PredictionHistory');

// Access 'Prediction' model dynamically since it is defined inline in server.js
const getPredictionModel = () => {
    return mongoose.models.Prediction || mongoose.model('Prediction');
};

const round = (num, decimals = 2) => Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals);

// ── GET /api/stats/overview ───────────────────────────────────────────
router.get('/overview', async (req, res) => {
    try {
        const Prediction = getPredictionModel();
        const historyData = await PredictionHistory.find().lean();
        const predData = await Prediction.find().lean();
        
        const allData = [...historyData, ...predData];
        const totalPredictions = allData.length;
        
        let highRiskCount = 0;
        let retainedCount = 0;
        let sumProbability = 0;
        
        allData.forEach(item => {
            const isHigh = item.prediction === 'Churn' || item.prediction === 'High';
            if (isHigh) {
                highRiskCount++;
            } else {
                retainedCount++;
            }
            
            let prob = 0;
            if (item.detail && typeof item.detail.churn_probability === 'number') {
                prob = item.detail.churn_probability;
            } else if (item.probability) {
                prob = parseFloat(item.probability);
            }
            sumProbability += prob;
        });
        
        const avgChurnProbability = totalPredictions > 0 ? round(sumProbability / totalPredictions, 2) : 0;
        
        res.status(200).json({
            totalPredictions,
            highRiskCount,
            avgChurnProbability,
            retainedCount
        });
    } catch (err) {
        console.error('Stats Overview Error:', err.message);
        res.status(500).json({ error: 'Failed to fetch overview stats', detail: err.message });
    }
});

// ── GET /api/stats/trend ──────────────────────────────────────────────
router.get('/trend', async (req, res) => {
    try {
        const Prediction = getPredictionModel();
        const historyData = await PredictionHistory.find().lean();
        const predData = await Prediction.find().lean();
        const allData = [...historyData, ...predData];
        
        const dateGroups = {};
        
        // Initialize the last 30 days
        for (let i = 29; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            dateGroups[dateStr] = { date: dateStr, predictions: 0, highRisk: 0 };
        }
        
        allData.forEach(item => {
            const dateSource = item.createdAt || item.updatedAt;
            if (!dateSource) return;
            const dateStr = new Date(dateSource).toISOString().split('T')[0];
            if (dateGroups[dateStr] !== undefined) {
                dateGroups[dateStr].predictions++;
                const isHigh = item.prediction === 'Churn' || item.prediction === 'High';
                if (isHigh) {
                    dateGroups[dateStr].highRisk++;
                }
            }
        });
        
        const trendArray = Object.values(dateGroups).sort((a, b) => a.date.localeCompare(b.date));
        res.status(200).json(trendArray);
    } catch (err) {
        console.error('Stats Trend Error:', err.message);
        res.status(500).json({ error: 'Failed to fetch trend stats', detail: err.message });
    }
});

// ── GET /api/stats/by-domain ──────────────────────────────────────────
router.get('/by-domain', async (req, res) => {
    try {
        const Prediction = getPredictionModel();
        const historyData = await PredictionHistory.find().lean();
        const predData = await Prediction.find().lean();
        const allData = [...historyData, ...predData];
        
        const domains = ['telecom', 'saas', 'ecommerce', 'neobanking', 'media', 'fitness', 'utilities'];
        const domainGroups = {};
        domains.forEach(d => {
            domainGroups[d] = { domain: d, count: 0, sumRisk: 0 };
        });
        
        allData.forEach(item => {
            let domain = item.customerData?.domain || item.domain || 'telecom';
            // Normalize names to match domain list
            if (domain === 'fintech') domain = 'neobanking';
            if (domain === 'gym') domain = 'fitness';
            
            if (domainGroups[domain]) {
                domainGroups[domain].count++;
                
                let prob = 0;
                if (item.detail && typeof item.detail.churn_probability === 'number') {
                    prob = item.detail.churn_probability;
                } else if (item.probability) {
                    prob = parseFloat(item.probability);
                }
                domainGroups[domain].sumRisk += prob;
            }
        });
        
        const result = domains.map(d => {
            const group = domainGroups[d];
            return {
                domain: d,
                count: group.count,
                avgRisk: group.count > 0 ? round(group.sumRisk / group.count, 2) : 0
            };
        });
        
        res.status(200).json(result);
    } catch (err) {
        console.error('Stats By-Domain Error:', err.message);
        res.status(500).json({ error: 'Failed to fetch domain stats', detail: err.message });
    }
});

module.exports = router;
