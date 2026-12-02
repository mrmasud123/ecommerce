import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET) reports healthy', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect({ status: 'ok', service: 'api' });
  });

  it('/products (GET) returns a page of products', async () => {
    const res = await request(app.getHttpServer()).get('/products').expect(200);
    expect(res.body.page).toBe(1);
    expect(res.body.items.length).toBeGreaterThan(0);
  });

  it('/products/:slug (GET) returns 404 for an unknown product', () => {
    return request(app.getHttpServer()).get('/products/does-not-exist').expect(404);
  });

  afterEach(async () => {
    await app.close();
  });
});
