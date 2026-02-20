// Setup file for tests
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
process.env.DATABASE_URL = 'postgresql://user:password@localhost:5432/credcheck_test';
process.env.BCRYPT_ROUNDS = '4'; // Lower for faster tests
