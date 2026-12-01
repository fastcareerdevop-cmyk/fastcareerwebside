import jwt from 'jsonwebtoken';

const generateToken = (id: string, email?: string) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET must be configured.');
  return jwt.sign({ id, email }, secret, {
    expiresIn: '30d',
  });
};

export default generateToken;
