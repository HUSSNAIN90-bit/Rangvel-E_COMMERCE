import jwt from 'jsonwebtoken';

const generateToken = (userId) => {
    const secretKey = process.env.JWT_SECRET || 'yourSecretKey';
    const expiresIn = '30d';

    return jwt.sign({ id: userId }, secretKey, { expiresIn });
};

export default generateToken;