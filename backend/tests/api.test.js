jest.mock('../src/config/db', () => ({
  checkDbConnection: jest.fn().mockResolvedValue(true),
  pool: {},
}));

const request = require('supertest');
const app = require('../src/server');
const { authenticate } = require('../src/middleware/auth');
const jwt = require('jsonwebtoken');

describe('Blog API health endpoints', () => {
  test('GET /healthz returns status ok', async () => {
    const response = await request(app).get('/healthz');

    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  test('GET /readyz returns status ready', async () => {
    const response = await request(app).get('/readyz');

    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual({ status: 'ready' });
  });

  test('GET /metrics returns Prometheus metrics', async () => {
    const response = await request(app).get('/metrics');

    expect(response.statusCode).toBe(200);
    expect(response.text).toContain('http_request_duration_seconds');
  });

  test('Unknown route returns 404', async () => {
    const response = await request(app).get('/unknown-route');

    expect(response.statusCode).toBe(404);
    expect(response.body).toEqual({ error: 'Route not found' });
  });
});

describe('JWT authentication middleware', () => {
  test('Rejects requests without a token', () => {
    const req = { headers: {} };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    const next = jest.fn();

    authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('Accepts a valid JWT token', () => {
    const token = jwt.sign(
      { id: 1, email: 'test@example.com' },
      process.env.JWT_SECRET
    );

    const req = {
      headers: { authorization: `Bearer ${token}` },
    };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    const next = jest.fn();

    authenticate(req, res, next);

    expect(req.user.email).toBe('test@example.com');
    expect(next).toHaveBeenCalledTimes(1);
  });
});
