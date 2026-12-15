import jwt from 'jsonwebtoken';
import config from '../config/env.js';

const generateToken = (userId, role = 'user') => {
  return jwt.sign({ id: userId, role }, config.jwtSecret, {
    expiresIn: config.jwtExpire,
  });
};

export default generateToken;
