const request = require('supertest');
const app = require('../app');

let token;

const User = require('../models/userModel');

beforeEach(async () => {
  await User.create({ name: 'Admin', email: 'admin@example.com', password: await require('bcrypt').hash('adminpass', 10), phone: '5555555555', role: 'admin' });

  const login = await request(app)
    .post('/api/users/login')
    .send({ email: 'admin@example.com', password: 'adminpass' });

  token = login.body.token;
});

describe('Product API', () => {
  it('should create, read, update, delete product', async () => {
    const createRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Item A', price: 10, quantity: 5 });

    expect(createRes.status).toBe(201);
    expect(createRes.body).toHaveProperty('name', 'Item A');

    const getRes = await request(app)
      .get('/api/products')
      .set('Authorization', `Bearer ${token}`);

    expect(getRes.status).toBe(200);
    expect(getRes.body.length).toBe(1);

    const productId = createRes.body._id;

    const updateRes = await request(app)
      .put(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ price: 12 });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.price).toBe(12);

    const deleteRes = await request(app)
      .delete(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body).toHaveProperty('message', 'Product deleted successfully');
  });
});
