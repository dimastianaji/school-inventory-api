
require('dotenv').config();

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');

const User = require('../model/User');
const ActivityLog = require('../model/ActivityLog');

const TEST_EMAIL = 'jest.test@school-inventory.local';
const TEST_PASSWORD = 'Password123';

const testUser = {
    name: 'Jest Test User',
    email: TEST_EMAIL,
    password: TEST_PASSWORD
};

// Membersihkan hanya data milik akun pengujian ini
const cleanupTestData = async () => {
    const users = await User.find({
        email: TEST_EMAIL
    }).select('_id');

    const userIds = users.map(user => user._id);

    if (userIds.length > 0) {
        await ActivityLog.deleteMany({
            user: { $in: userIds }
        });
    }

    await User.deleteMany({
        email: TEST_EMAIL
    });
};

describe('Authentication API Tests', () => {
    beforeAll(async () => {
        if (!process.env.MONGO_TEST_URI) {
            throw new Error('MONGO_TEST_URI belum dikonfigurasi');
        }

        await mongoose.connect(process.env.MONGO_TEST_URI);
    });

    beforeEach(async () => {
        await cleanupTestData();
    });

    afterEach(async () => {
        await cleanupTestData();
    });

    afterAll(async () => {
        if (mongoose.connection.readyState === 1) {
            await cleanupTestData();
            await mongoose.disconnect();
        }
    });

    describe('POST /api/auth/register', () => {
        it('should register a new user successfully', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send(testUser);

            expect(response.statusCode).toBe(201);
            expect(response.body.status).toBe('success');
            expect(response.body.message).toBe('Registrasi berhasil');
            expect(response.body.token).toBeDefined();

            expect(response.body.data.user).toMatchObject({
                name: testUser.name,
                email: testUser.email,
                role: 'user'
            });
        });

        it('should reject duplicate email registration', async () => {
            await User.create(testUser);

            const response = await request(app)
                .post('/api/auth/register')
                .send(testUser);

            expect(response.statusCode).toBe(409);
            expect(response.body.status).toBe('fail');
            expect(response.body.message).toBe('Email sudah terdaftar');
        });

        it('should reject invalid registration input', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send({
                    name: '',
                    email: 'invalid-email',
                    password: '123'
                });

            expect(response.statusCode).toBe(400);
            expect(response.body.status).toBe('fail');
        });
    });

    describe('POST /api/auth/login', () => {
        beforeEach(async () => {
            await User.create(testUser);
        });

        it('should login successfully with valid credentials', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: TEST_EMAIL,
                    password: TEST_PASSWORD
                });

            expect(response.statusCode).toBe(200);
            expect(response.body.status).toBe('success');
            expect(response.body.message).toBe('Login berhasil');
            expect(response.body.token).toBeDefined();

            expect(response.body.data.user.email).toBe(TEST_EMAIL);
        });

        it('should reject login with incorrect password', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: TEST_EMAIL,
                    password: 'WrongPassword123'
                });

            expect(response.statusCode).toBe(401);
            expect(response.body.status).toBe('fail');
            expect(response.body.message).toBe(
                'Email atau password salah'
            );
        });

        it('should reject login with unregistered email', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'unknown@school-inventory.local',
                    password: TEST_PASSWORD
                });

            expect(response.statusCode).toBe(401);
            expect(response.body.status).toBe('fail');
            expect(response.body.message).toBe(
                'Email atau password salah'
            );
        });
    });

    // Authentication Middleware Tests
    describe('Authentication Middleware Tests', () => {
        let authToken;

        beforeEach(async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send(testUser);

            authToken = response.body.token;
        });

        it('should get current user with valid token', async () => {
            const response = await request(app)
                .get('/api/auth/me')
                .set('Authorization', `Bearer ${authToken}`);

            expect(response.statusCode).toBe(200);
            expect(response.body.status).toBe('success');
            expect(response.body.message).toBe(
                'Data user berhasil ditemukan'
            );

            expect(response.body.data.user).toMatchObject({
                name: testUser.name,
                email: testUser.email,
                role: 'user'
            });
        });

        it('should reject regular user accessing admin endpoint', async () => {
            const response = await request(app)
                .get('/api/auth/admin-test')
                .set('Authorization', `Bearer ${authToken}`);

            expect(response.statusCode).toBe(403);
            expect(response.body.status).toBe('fail');
            expect(response.body.message).toBe(
                'Anda tidak memiliki izin untuk melakukan tindakan ini.'
            );
        });

        it('should reject access without token', async () => {
            const response = await request(app)
                .get('/api/auth/me');

            expect(response.statusCode).toBe(401);
            expect(response.body.status).toBe('fail');
            expect(response.body.message).toBe(
                'Anda belum login. Silakan login terlebih dahulu.'
            );
        });
    });
});
