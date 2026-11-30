const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.3',

        info: {
            title: 'School Inventory API',
            version: '1.0.0',
            description: `
API untuk sistem inventaris sekolah.

API ini menyediakan fitur autentikasi pengguna,
pengelolaan kategori dan barang, peminjaman,
pengembalian, serta pencatatan aktivitas.
            `.trim()
        },

        servers: [
            {
                url: 'http://localhost:3000/api',
                description: 'Local Development Server'
            }
        ],

        components: {
            securitySchemes: {
                BearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    description: 'Masukkan JWT token hasil login.'
                },

                ApiKeyAuth: {
                    type: 'apiKey',
                    in: 'header',
                    name: 'x-api-key',
                    description: 'API Key untuk akses External API.'
                }
            }
        },

        tags: [
            {
                name: 'Authentication',
                description: 'Registrasi, login, dan autentikasi pengguna'
            },
            {
                name: 'Categories',
                description: 'Pengelolaan kategori barang'
            },
            {
                name: 'Items',
                description: 'Pengelolaan data barang inventaris'
            },
            {
                name: 'Loans',
                description: 'Pengelolaan peminjaman barang'
            },
            {
                name: 'Returns',
                description: 'Pengelolaan pengembalian barang'
            },
            {
                name: 'External API',
                description: 'Integrasi API eksternal'
            },
            {
                name: 'Activity Logs',
                description: 'Pencatatan dan pemantauan aktivitas'
            }
        ]
    },

    apis: ['./route/*.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;