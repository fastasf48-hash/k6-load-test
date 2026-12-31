import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  stages: [
    { duration: '10s', target: 20 },
    { duration: '30s', target: 20 },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'],
    'http_req_duration{name:create}': ['p(95)<200'],
    'http_req_duration{name:read}': ['p(95)<200'],
    'http_req_duration{name:delete}': ['p(95)<200'],
  },
};

export function setup() {
  const res = http.get(`${BASE_URL}/health`);
  if (res.status !== 200) throw new Error(`API is not healthy at ${BASE_URL} (status ${res.status})`);
}

export default function () {
  const title = `task ${__VU}-${__ITER}`;
  const created = http.post(`${BASE_URL}/tasks`, JSON.stringify({ title }), {
    headers: { 'Content-Type': 'application/json' },
    tags: { name: 'create' },
  });
  if (!check(created, { 'create returns 201': (r) => r.status === 201 })) {
    sleep(1);
    return;
  }

  const url = `${BASE_URL}/tasks/${created.json('id')}`;
  const read = http.get(url, { tags: { name: 'read' } });
  check(read, { 'read returns the created task': (r) => r.status === 200 && r.json('title') === title });

  // Deleting keeps the data size flat, so latency reflects load and not a growing store.
  const deleted = http.del(url, null, { tags: { name: 'delete' } });
  check(deleted, { 'delete returns 204': (r) => r.status === 204 });

  sleep(1);
}
