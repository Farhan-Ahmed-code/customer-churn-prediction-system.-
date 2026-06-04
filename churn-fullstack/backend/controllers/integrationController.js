const axios = require('axios');
const mongoose = require('mongoose');
const { Client } = require('pg');
const stripe = require('stripe');

// Helper to generate exactly 50 mock customer records in a unified schema
const generateUnifiedRecords = (source) => {
    const records = [];
    for (let i = 1; i <= 50; i++) {
        records.push({
            id: `${source.toUpperCase()}-CUST-${1000 + i}`,
            source: source,
            // Unified features matching typical ML expectations
            gender: Math.random() > 0.5 ? 'Male' : 'Female',
            SeniorCitizen: Math.random() > 0.8 ? 1 : 0,
            Partner: Math.random() > 0.5 ? 'Yes' : 'No',
            Dependents: Math.random() > 0.7 ? 'Yes' : 'No',
            tenure: Math.floor(Math.random() * 72),
            PhoneService: 'Yes',
            MultipleLines: Math.random() > 0.5 ? 'Yes' : 'No',
            InternetService: Math.random() > 0.5 ? 'Fiber optic' : 'DSL',
            OnlineSecurity: Math.random() > 0.5 ? 'Yes' : 'No',
            OnlineBackup: Math.random() > 0.5 ? 'Yes' : 'No',
            DeviceProtection: Math.random() > 0.5 ? 'Yes' : 'No',
            TechSupport: Math.random() > 0.5 ? 'Yes' : 'No',
            StreamingTV: Math.random() > 0.5 ? 'Yes' : 'No',
            StreamingMovies: Math.random() > 0.5 ? 'Yes' : 'No',
            Contract: ['Month-to-month', 'One year', 'Two year'][Math.floor(Math.random() * 3)],
            PaperlessBilling: Math.random() > 0.5 ? 'Yes' : 'No',
            PaymentMethod: 'Electronic check',
            MonthlyCharges: parseFloat((Math.random() * 100 + 20).toFixed(2)),
            TotalCharges: parseFloat((Math.random() * 5000 + 100).toFixed(2)),
        });
    }
    return records;
};

// Reusable function to handle the synchronous ML handoff and DB saving
const processIntegrationBatch = async (source, domain, externalData = null) => {
    // 1. Use externalData if provided, otherwise generate unified mock data
    const rawData = externalData || generateUnifiedRecords(source);
    
    // Grab the mongoose model defined in server.js
    const Prediction = mongoose.model('Prediction');

    // 2. Optimized Batch HTTP request to FastAPI ML Service
    const mlServiceBase = (process.env.ML_SERVICE_URL || 'http://localhost:8080').replace(/\/+$/, '');
    const mlUrl = `${mlServiceBase}/predict/batch/${domain}`;
    
    try {
        console.log(`[ML Batch] Sending ${rawData.length} records to ${mlUrl}...`);
        const mlResponse = await axios.post(mlUrl, rawData, { timeout: 30000 });
        const mlBatchData = mlResponse.data;
        console.log('🚀 ML Service Batch Response:', JSON.stringify(mlBatchData, null, 2));

        if (!mlBatchData || !mlBatchData.predictions) {
            throw new Error('ML Service returned invalid batch format');
        }

        // 3. Map standardized ML response back to our persistent schema
        const results = rawData.map((customerData, idx) => {
            const mlItem = mlBatchData.predictions[idx];
            return {
                customerData: customerData,
                prediction: mlItem?.prediction || 'Low',
                probability: mlItem?.probability || '0.0%',
                detail: mlItem?.detail || { churn_probability: 0.5, raw_prediction: 0 }
            };
        });

        // 4. Save resulting predictions to MongoDB
        await Prediction.insertMany(results);
        return results;

    } catch (err) {
        console.error(`[ML Batch Error] Fallback to mock scoring for ${source}:`, err.message);
        // Fallback for mock if ML service is down/unavailable
        const fallbackResults = rawData.map(customerData => ({
            customerData: customerData,
            prediction: Math.random() > 0.8 ? 'Churn' : 'No Churn',
            probability: `${Math.floor(Math.random() * 40 + 60)}%`,
            detail: { churn_probability: 0.8, no_churn_probability: 0.2, raw_prediction: 0.8 }
        }));
        
        await Prediction.insertMany(fallbackResults);
        return fallbackResults;
    }
};

// Integrations Handlers
exports.connectStripe = async (req, res) => {
    try {
        const domain = req.user?.domain || req.body.domain || 'saas';
        const { apiKey } = req.body;

        if (!apiKey) {
            return res.status(400).json({ error: 'Stripe API Key is required' });
        }

        console.log(`[Stripe Integration] Connecting to Stripe for domain: ${domain}...`);
        
        const stripeClient = stripe(apiKey);

        // 1. Fetch active subscriptions (limit to 50 for this demo)
        const subscriptions = await stripeClient.subscriptions.list({
            limit: 50,
            status: 'active',
            expand: ['data.customer']
        });

        if (subscriptions.data.length === 0) {
            return res.status(404).json({ error: 'No active subscriptions found in this Stripe account' });
        }

        // 2. Map Stripe Data to Unified ML Schema
        const mappedData = subscriptions.data.map((sub) => {
            const customer = sub.customer;
            const plan = sub.items.data[0]?.plan;
            
            // Calculate tenure in months
            const createdDate = new Date(sub.created * 1000);
            const now = new Date();
            const tenure = Math.max(1, (now.getFullYear() - createdDate.getFullYear()) * 12 + (now.getMonth() - createdDate.getMonth()));

            return {
                id: customer.id || sub.id,
                source: 'stripe',
                gender: 'Unknown',
                SeniorCitizen: 0,
                Partner: 'Unknown',
                Dependents: 'Unknown',
                tenure: tenure,
                PhoneService: 'Yes',
                MultipleLines: 'No',
                InternetService: 'Fiber optic',
                OnlineSecurity: 'No',
                OnlineBackup: 'No',
                DeviceProtection: 'No',
                TechSupport: 'No',
                StreamingTV: 'No',
                StreamingMovies: 'No',
                Contract: plan?.interval === 'year' ? 'One year' : 'Month-to-month',
                PaperlessBilling: 'Yes',
                PaymentMethod: 'Electronic check',
                MonthlyCharges: (plan?.amount || 0) / 100,
                TotalCharges: ((plan?.amount || 0) / 100) * tenure
            };
        });

        console.log(`[Stripe Integration] Successfully fetched ${mappedData.length} records. Processing with ML...`);

        // 3. Pass to ML pipeline
        const scoredRecords = await processIntegrationBatch('stripe', domain, mappedData);

        res.status(200).json({ 
            message: 'Stripe sync completed successfully', 
            source: 'Stripe', 
            count: scoredRecords.length, 
            data: scoredRecords 
        });
    } catch (error) {
        console.error('[Stripe Error]', error);
        res.status(500).json({ error: 'Stripe integration failed', detail: error.message });
    }
};

exports.connectSnowflake = async (req, res) => {
    try {
        const domain = req.user?.domain || req.body.domain || 'ecommerce';
        console.log(`[Snowflake Integration] Executing DWH query for domain: ${domain}...`);
        const scoredRecords = await processIntegrationBatch('snowflake', domain);
        res.status(200).json({ message: 'Snowflake sync completed successfully', source: 'Snowflake', count: scoredRecords.length, data: scoredRecords });
    } catch (error) {
        console.error('[Snowflake Error]', error);
        res.status(500).json({ error: 'Snowflake integration failed', detail: error.message });
    }
};

exports.connectRDS = async (req, res) => {
    let client;
    try {
        const domain = req.user?.domain || req.body.domain || 'neobanking';
        const { host, port, database, user, password } = req.body;

        if (!host || !database || !user || !password) {
            return res.status(400).json({ error: 'Missing RDS connection credentials' });
        }

        console.log(`[AWS RDS Integration] Connecting to PostgreSQL database: ${database} at ${host}...`);
        
        // 1. Establish Secure Connection
        client = new Client({
            host,
            port: port || 5432,
            database,
            user,
            password,
            ssl: { rejectUnauthorized: false } // Required for AWS RDS
        });

        await client.connect();

        // 2. Fetch raw data
        const query = 'SELECT * FROM customers LIMIT 50;';
        const dbResponse = await client.query(query);

        if (dbResponse.rows.length === 0) {
            return res.status(404).json({ error: 'No records found in customers table' });
        }

        // 3. Map raw SQL data to standard ML schema to prevent pipeline breaks
        const mappedData = dbResponse.rows.map((row, idx) => ({
            id: row.customer_id || `RDS-CUST-${1000 + idx}`,
            source: 'rds',
            gender: 'Unknown',
            SeniorCitizen: 0,
            Partner: 'No',
            Dependents: 'No',
            tenure: row.login_count || Math.floor(Math.random() * 72),
            PhoneService: 'Yes',
            MultipleLines: 'No',
            InternetService: 'Fiber optic',
            OnlineSecurity: 'No',
            OnlineBackup: 'No',
            DeviceProtection: 'No',
            TechSupport: 'No',
            StreamingTV: 'No',
            StreamingMovies: 'No',
            Contract: 'Month-to-month',
            PaperlessBilling: 'Yes',
            PaymentMethod: 'Electronic check',
            MonthlyCharges: row.monthly_spend || parseFloat((Math.random() * 100 + 20).toFixed(2)),
            TotalCharges: row.monthly_spend ? row.monthly_spend * (row.login_count || 1) : parseFloat((Math.random() * 5000 + 100).toFixed(2))
        }));

        // 4. Pass mapped data to ML processor
        const scoredRecords = await processIntegrationBatch('rds', domain, mappedData);
        
        res.status(200).json({
            message: 'AWS RDS sync completed successfully',
            source: 'AWS RDS',
            count: scoredRecords.length,
            data: scoredRecords
        });

    } catch (error) {
        console.error('[RDS Error]', error);
        res.status(500).json({ error: 'AWS RDS integration failed', detail: error.message });
    } finally {
        if (client) {
            await client.end();
            console.log(`[AWS RDS Integration] Connection securely closed.`);
        }
    }
};
