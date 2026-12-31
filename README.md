# k6 load test

A k6 load test for a small tasks API, which is included so the test runs without any outside service.

Each virtual user creates a task, reads it back, deletes it, then waits one second. Load ramps to 20 users over 10 seconds, holds for 30, and ramps down over 10.

## Run it

You need Node 22 or later and [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/). In two terminals:

```
npm start
npm run load
```

To test another copy of the API: `k6 run -e BASE_URL=https://your-test-host load.js`. Only load test servers you have permission to test.

## When it fails

k6 exits with an error if any of these limits is broken:

| Limit | Value |
|---|---|
| Failed requests | under 1% |
| Passed checks | over 99% |
| 95th percentile latency for create, read and delete, each | under 200 ms |

The latency limits are starting points for this demo API, not a measured service target.

GitHub Actions runs the test on every push and pull request.
