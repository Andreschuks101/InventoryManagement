const request = require('supertest');
const app = require('../app');

describe('User API', () => {
  beforeEach(async () => {
    await request(app)
      .post('/api/users')
      .send({ name: 'Test', email: 'test@example.com', password: 'password', phone: '1234567890' });
  });

  it('should login a user', async () => {
    const loginResponse = await request(app)
      .post('/api/users/login')
      .send({ email: 'test@example.com', password: 'password' });

    expect(loginResponse.status).toBe(200);
    expect(loginResponse.body).toHaveProperty('token');
    expect(loginResponse.body.user).toHaveProperty('name', 'Test');
  });

  it('should return profile for authorized user', async () => {
    const loginResponse = await request(app)
      .post('/api/users/login')
      .send({ email: 'test@example.com', password: 'password' });

    const token = loginResponse.body.token;
    const meResponse = await request(app)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${token}`);

    expect(meResponse.status).toBe(200);
    expect(meResponse.body).toHaveProperty('email', 'test@example.com');
  });
});
