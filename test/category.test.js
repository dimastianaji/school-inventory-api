
require('dotenv').config();

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');

const User = require('../model/User');
const Category = require('../model/Category');
const ActivityLog = require('../model/ActivityLog');

const TEST_PREFIX = `JEST_CATEGORY_${Date.now()}`;

const adminUser = {
    name: 'Jest Category Admin',
    email: 'jest.category.admin@school-inventory.local',
    password: 'Password123',
    role: 'admin'
};

const regularUser = {
    name: 'Jest Category User',
    email: 'jest.category.user@school-inventory.local',
    password: 'Password123',
    role: 'user'
};

let adminToken;
let userToken;
let categoryId;

// Membersihkan data khusus pengujian Category API
const cleanupTestData = async () => {
    await Category.deleteMany({
        name: { $regex: `^${TEST_PREFIX}` }
    });

    const users = await User.find({
        email: {
            $in: [adminUser.email, regularUser.email]
        }
    }).select('_id');

    const userIds = users.map(user => user._id);

    if (userIds.length > 0) {
        await ActivityLog.deleteMany({
            user: { $in: userIds }
        });
    }

    await User.deleteMany({
        email: {
            $in: [adminUser.email, regularUser.email]
        }
    });
};

describe('Category API Tests', () => {
    beforeAll(async () => {
        if (!process.env.MONGO_TEST_URI) {
            throw new Error('MONGO_TEST_URI belum dikonfigurasi');
        }

        await mongoose.connect(process.env.MONGO_TEST_URI);
    });

    beforeEach(async () => {
        await cleanupTestData();

        // Membuat akun admin dan user untuk pengujian
        await User.create(adminUser);
        await User.create(regularUser);

        // Login sebagai admin
        const adminLogin = await request(app)
            .post('/api/auth/login')
            .send({
                email: adminUser.email,
                password: adminUser.password
            });

        adminToken = adminLogin.body.token;

        // Login sebagai user biasa
        const userLogin = await request(app)
            .post('/api/auth/login')
            .send({
                email: regularUser.email,
                password: regularUser.password
            });

        userToken = userLogin.body.token;

        // Membuat kategori awal untuk kebutuhan pengujian
        const category = await Category.create({
            name: `${TEST_PREFIX}_Initial`,
            description: 'Kategori awal untuk pengujian'
        });

        categoryId = category._id.toString();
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

    describe('GET /api/categories', () => {
        it('should get all categories successfully', async () => {
            const response = await request(app)
                .get('/api/categories');

            expect(response.statusCode).toBe(200);
            expect(response.body.status).toBe('success');
            expect(response.body.results).toBeGreaterThanOrEqual(1);

            expect(response.body.data.categories).toEqual(
                expect.arrayContaining([
                    expect.objectContaining({
                        name: `${TEST_PREFIX}_Initial`
                    })
                ])
            );
        });
    });

    describe('GET /api/categories/:id', () => {
        it('should get a category by ID successfully', async () => {
            const response = await request(app)
                .get(`/api/categories/${categoryId}`);

            expect(response.statusCode).toBe(200);
            expect(response.body.status).toBe('success');

            expect(response.body.data.category).toMatchObject({
                name: `${TEST_PREFIX}_Initial`,
                description: 'Kategori awal untuk pengujian'
            });
        });

        it('should reject an invalid category ID', async () => {
            const response = await request(app)
                .get('/api/categories/invalid-id');

            expect(response.statusCode).toBe(400);
            expect(response.body.status).toBe('fail');
            expect(response.body.message).toContain(
                'ID kategori tidak valid'
            );
        });

        it('should return 404 when category does not exist', async () => {
            const nonExistingId = new mongoose.Types.ObjectId();

            const response = await request(app)
                .get(`/api/categories/${nonExistingId}`);

            expect(response.statusCode).toBe(404);
            expect(response.body.status).toBe('fail');
            expect(response.body.message).toBe(
                'Kategori tidak ditemukan'
            );
        });
    });

    describe('POST /api/categories', () => {
        it('should create a category successfully as admin', async () => {
            const response = await request(app)
                .post('/api/categories')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    name: `${TEST_PREFIX}_New`,
                    description: 'Kategori baru untuk pengujian'
                });

            expect(response.statusCode).toBe(201);
            expect(response.body.status).toBe('success');
            expect(response.body.message).toBe(
                'Kategori berhasil dibuat'
            );

            expect(response.body.data.category).toMatchObject({
                name: `${TEST_PREFIX}_New`,
                description: 'Kategori baru untuk pengujian'
            });
        });

        it('should reject category creation by regular user', async () => {
            const response = await request(app)
                .post('/api/categories')
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    name: `${TEST_PREFIX}_Unauthorized`
                });

            expect(response.statusCode).toBe(403);
            expect(response.body.status).toBe('fail');
        });

        it('should reject category creation without token', async () => {
            const response = await request(app)
                .post('/api/categories')
                .send({
                    name: `${TEST_PREFIX}_NoToken`
                });

            expect(response.statusCode).toBe(401);
            expect(response.body.status).toBe('fail');
        });

        it('should reject invalid category input', async () => {
            const response = await request(app)
                .post('/api/categories')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    name: '',
                    description: 'Deskripsi kategori'
                });

            expect(response.statusCode).toBe(400);
            expect(response.body.status).toBe('fail');
            expect(response.body.message).toContain(
                'Nama kategori wajib diisi'
            );
        });
    });

    describe('PUT /api/categories/:id', () => {
        it('should update a category successfully as admin', async () => {
            const response = await request(app)
                .put(`/api/categories/${categoryId}`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    name: `${TEST_PREFIX}_Updated`,
                    description: 'Deskripsi kategori diperbarui'
                });

            expect(response.statusCode).toBe(200);
            expect(response.body.status).toBe('success');
            expect(response.body.message).toBe(
                'Kategori berhasil diperbarui'
            );

            expect(response.body.data.category).toMatchObject({
                name: `${TEST_PREFIX}_Updated`,
                description: 'Deskripsi kategori diperbarui'
            });
        });

        it('should reject category update by regular user', async () => {
            const response = await request(app)
                .put(`/api/categories/${categoryId}`)
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    name: `${TEST_PREFIX}_Unauthorized`
                });

            expect(response.statusCode).toBe(403);
            expect(response.body.status).toBe('fail');
        });

        it('should reject update with invalid category ID', async () => {
            const response = await request(app)
                .put('/api/categories/invalid-id')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    name: `${TEST_PREFIX}_Invalid`
                });

            expect(response.statusCode).toBe(400);
            expect(response.body.status).toBe('fail');
            expect(response.body.message).toContain(
                'ID kategori tidak valid'
            );
        });
    });

    describe('DELETE /api/categories/:id', () => {
        it('should archive a category successfully as admin', async () => {
            const response = await request(app)
                .delete(`/api/categories/${categoryId}`)
                .set('Authorization', `Bearer ${adminToken}`);

            expect(response.statusCode).toBe(200);
            expect(response.body.status).toBe('success');
            expect(response.body.message).toBe(
                'Kategori berhasil diarsipkan'
            );

            const archivedCategory = await Category.findById(categoryId);

            expect(archivedCategory.archived).toBe(true);
        });

        it('should reject category deletion by regular user', async () => {
            const response = await request(app)
                .delete(`/api/categories/${categoryId}`)
                .set('Authorization', `Bearer ${userToken}`);

            expect(response.statusCode).toBe(403);
            expect(response.body.status).toBe('fail');
        });

        it('should return 404 when deleting an archived category', async () => {
            await Category.findByIdAndUpdate(categoryId, {
                archived: true
            });

            const response = await request(app)
                .delete(`/api/categories/${categoryId}`)
                .set('Authorization', `Bearer ${adminToken}`);

            expect(response.statusCode).toBe(404);
            expect(response.body.status).toBe('fail');
            expect(response.body.message).toBe(
                'Kategori tidak ditemukan'
            );
        });
    });
});
