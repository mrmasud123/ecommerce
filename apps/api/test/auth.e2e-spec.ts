import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

// Needs a real database: DATABASE_URL must point to a migrated PostgreSQL.
describe('Auth (e2e)', () => {
  let app: INestApplication<App>;
  const email = `test-${Date.now()}@example.com`;
  const password = 'correct-horse-battery';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('registers a new user and never returns the password hash', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name: 'Test User', email: email.toUpperCase(), password })
      .expect(201);
    expect(res.body.accessToken).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ name: 'Test User', email, role: 'CUSTOMER' });
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('rejects a second account with the same email', () => {
    return request(app.getHttpServer())
      .post('/auth/register')
      .send({ name: 'Someone Else', email, password })
      .expect(409);
  });

  it('rejects invalid registration input', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name: 'X', email: 'not-an-email', password: 'short' })
      .expect(400);
    expect(res.body.message).toEqual(
      expect.arrayContaining(['Enter a valid email address', 'Password must be at least 8 characters']),
    );
  });

  it('logs in with the right password and loads /auth/me with the token', async () => {
    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password })
      .expect(200);

    const me = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .expect(200);
    expect(me.body.email).toBe(email);
  });

  it('rejects a wrong password and an unknown email with the same message', async () => {
    const wrong = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'wrong-password' })
      .expect(401);
    const unknown = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'nobody@example.com', password })
      .expect(401);
    expect(wrong.body.message).toBe(unknown.body.message);
  });

  it('rejects /auth/me without a valid token', async () => {
    await request(app.getHttpServer()).get('/auth/me').expect(401);
    await request(app.getHttpServer()).get('/auth/me').set('Authorization', 'Bearer garbage').expect(401);
  });
});
