import jwt from 'jsonwebtoken';

const generateToken = (userId) => {
    const secretKey = process.env.JWT_SECRET;
    
    if (!secretKey) {
        throw new Error('JWT_SECRET is not configured. Please set it in your environment variables.');
    }
    
    const expiresIn = '30d';

    return jwt.sign({ id: userId }, secretKey, { expiresIn });
};

export default generateToken;