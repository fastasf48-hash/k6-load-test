import http from 'node:http';
import { randomUUID } from 'node:crypto';

const MAX_BODY = 10_000;
// shortcut: tasks live in memory and vanish on restart, add a database if the demo needs persistence
const tasks = new Map();

const fail = (status, message) => Object.assign(new Error(message), { status });

async function readJson(req) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size <= MAX_BODY) chunks.push(chunk);
  }
  if (size > MAX_BODY) throw fail(413, 'body too large');
  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks));
  } catch {
    throw fail(400, 'body must be valid JSON');
  }
  if (body === null || typeof body !== 'object') throw fail(400, 'body must be a JSON object');
  return body;
}

function validTitle(title) {
  if (typeof title !== 'string' || !title.trim()) throw fail(400, 'title is required');
  return title.trim();
}

async function route(req) {
  const { pathname } = new URL(req.url, 'http://localhost');
  if (req.method === 'GET' && pathname === '/health') return [200, { status: 'ok' }];
  if (req.method === 'GET' && pathname === '/tasks') return [200, [...tasks.values()]];
  if (req.method === 'POST' && pathname === '/tasks') {
    const { title } = await readJson(req);
    const task = { id: randomUUID(), title: validTitle(title), done: false };
    tasks.set(task.id, task);
    return [201, task];
  }

  const task = tasks.get(pathname.match(/^\/tasks\/([^/]+)$/)?.[1]);
  if (!task) throw fail(404, 'not found');
  if (req.method === 'GET') return [200, task];
  if (req.method === 'PATCH') {
    const { title = task.title, done = task.done } = await readJson(req);
    if (typeof done !== 'boolean') throw fail(400, 'done must be true or false');
    Object.assign(task, { title: validTitle(title), done });
    return [200, task];
  }
  if (req.method === 'DELETE') {
    tasks.delete(task.id);
    return [204];
  }
  throw fail(405, 'method not allowed');
}

http
  .createServer(async (req, res) => {
    let status, body;
    try {
      [status, body] = await route(req);
    } catch (err) {
      if (!err.status) console.error(err);
      status = err.status ?? 500;
      body = { error: err.status ? err.message : 'internal error' };
    }
    res.writeHead(status, body && { 'content-type': 'application/json' });
    res.end(body && JSON.stringify(body));
  })
  .listen(process.env.PORT ?? 3000);
