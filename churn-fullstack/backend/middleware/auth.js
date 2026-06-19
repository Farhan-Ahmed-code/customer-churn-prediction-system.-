const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    const authHeader = req.header('Authorization');
    if (!authHeader) {
        return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const token = authHeader.replace('Bearer ', '');
    try {
        const jwtSecret = process.env.JWT_SECRET || 'churnsense_super_secret_key_2026';
        const decoded = jwt.verify(token, jwtSecret);
        
        req.user = decoded;
        req.tenantId = decoded.id; // Used by campaigns and multi-tenant scoping
        
        next();
    } catch (err) {
        res.status(401).json({ message: 'Token is not valid' });
    }
};
