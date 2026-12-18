const request = require('supertest');
const app = require('../app');
const db = require('./setup');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

const register = async (email) => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Test', email, password: 'secret123' });
  return res.body.token;
};

const auth = (token) => ({ Authorization: `Bearer ${token}` });

describe('Applications API', () => {
  test('create, read, update, delete flow', async () => {
    const token = await register('a@test.com');

    const created = await request(app)
      .post('/api/applications')
      .set(auth(token))
      .send({ company: 'Frigga Cloud', role: 'SDE Intern' });
    expect(created.status).toBe(201);
    expect(created.body.status).toBe('Applied');
    const id = created.body._id;

    const list = await request(app).get('/api/applications').set(auth(token));
    expect(list.body.total).toBe(1);

    const updated = await request(app)
      .put(`/api/applications/${id}`)
      .set(auth(token))
      .send({ status: 'Interview' });
    expect(updated.status).toBe(200);
    expect(updated.body.status).toBe('Interview');

    const del = await request(app).delete(`/api/applications/${id}`).set(auth(token));
    expect(del.status).toBe(200);

    const after = await request(app).get(`/api/applications/${id}`).set(auth(token));
    expect(after.status).toBe(404);
  });

  test('invalid data gives 400', async () => {
    const token = await register('b@test.com');
    const res = await request(app)
      .post('/api/applications')
      .set(auth(token))
      .send({ company: '', role: 'Dev', status: 'Maybe' });
    expect(res.status).toBe(400);
  });

  test('invalid id gives 400', async () => {
    const token = await register('c@test.com');
    const res = await request(app).get('/api/applications/123').set(auth(token));
    expect(res.status).toBe(400);
  });

  test('user cannot access another user data', async () => {
    const t1 = await register('u1@test.com');
    const t2 = await register('u2@test.com');
    const created = await request(app)
      .post('/api/applications')
      .set(auth(t1))
      .send({ company: 'Acme', role: 'Dev' });

    const res = await request(app)
      .get(`/api/applications/${created.body._id}`)
      .set(auth(t2));
    expect(res.status).toBe(404);

    const del = await request(app)
      .delete(`/api/applications/${created.body._id}`)
      .set(auth(t2));
    expect(del.status).toBe(404);
  });

  test('status filter, search and stats work', async () => {
    const token = await register('d@test.com');
    const post = (body) => request(app).post('/api/applications').set(auth(token)).send(body);
    await post({ company: 'Google', role: 'SWE', status: 'Interview' });
    await post({ company: 'Amazon', role: 'SDE', status: 'Applied' });
    await post({ company: 'Meta', role: 'Frontend', status: 'Rejected' });

    const filtered = await request(app)
      .get('/api/applications?status=Interview')
      .set(auth(token));
    expect(filtered.body.total).toBe(1);

    const searched = await request(app).get('/api/applications?search=amaz').set(auth(token));
    expect(searched.body.total).toBe(1);

    const stats = await request(app).get('/api/applications/stats').set(auth(token));
    expect(stats.body).toMatchObject({ total: 3, Applied: 1, Interview: 1, Offer: 0, Rejected: 1 });
  });
});
