import 'dotenv/config';
import app from './app';
import { getEnvNumber } from './utils/env';

const PORT = getEnvNumber('PORT', 3001);

const server = app.listen(PORT, () => {
  console.log(`✓ VLab API listening on port ${PORT}`);
  console.log(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
