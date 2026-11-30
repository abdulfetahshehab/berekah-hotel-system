

// ANY FILE THAT NEED .ENV FILE , DOESNOT NEED TO EXPORT THE dotenv and config it
import dotenv from 'dotenv';
dotenv.config();

 // this makes as, DOESNOT NEED TO WRITE process.env. any where to access it its shortly accessed through env.port, env.databaseUrl .....
export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT),
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
};