const request = require('supertest');
const app = require('../app');

describe('Basic API Tests', () => {
    describe('GET /', () => {
        it('should return API welcome message', async () => {
            const response = await request(app).get('/');

            expect(response.statusCode).toBe(200);

            expect(response.body).toEqual({
                status: 'success',
                message: 'Welcome to School Inventory API',
                version: '1.0.0'
            });
        });
    });
});