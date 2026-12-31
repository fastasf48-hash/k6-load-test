# k6 load test

[![load test](https://github.com/fastasf48-hash/k6-load-test/actions/workflows/load.yml/badge.svg)](https://github.com/fastasf48-hash/k6-load-test/actions/workflows/load.yml)
![k6](https://img.shields.io/badge/k6-7D64FF?logo=k6&logoColor=white)
![Node.js 22+](https://img.shields.io/badge/Node.js-22+-5FA04E?logo=nodedotjs&logoColor=white)

A k6 load test with pass/fail limits, run automatically on every push. It targets a small tasks API that is included, so it needs no outside service.

![k6 results on GitHub Actions: 2430 of 2430 checks passed](docs/load-run.png)

## Results

From the [first run on GitHub Actions](https://github.com/fastasf48-hash/k6-load-test/actions/runs/52937856731): 20 virtual users at peak, 2,431 requests in 50 seconds, about 48 per second.

| Limit | Allowed | Measured |
|---|---|---|
| Failed requests | under 1% | 0% |
| Passed checks | over 99% | 100% (2,430 of 2,430) |
| 95th percentile, create | under 200 ms | 0.70 ms |
| 95th percentile, read | under 200 ms | 0.32 ms |
| 95th percentile, delete | under 200 ms | 0.24 ms |

k6 exits with an error if any limit is broken. The API keeps its data in memory and ran on the same machine as k6, so these times say nothing about a real system over a network. The latency limits are starting points, not a service target.

## How it works

```mermaid
flowchart LR
    U[Virtual user] --> C[Create a task] --> R[Read it back] --> D[Delete it] --> W[Wait 1 second] --> C
```

Load ramps to 20 users over 10 seconds, holds for 30, and ramps down over 10. Each user deletes what it creates, so the data stays small and the times reflect load.

## Run it

You need Node 22 or later and [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/). In two terminals:

```
npm start
npm run load
```

To test another copy of the API:

```
k6 run -e BASE_URL=https://your-test-host load.js
```

Only load test servers you have permission to test.

## Project files

| File | Purpose |
|---|---|
| [`load.js`](load.js) | The load test and its limits |
| [`server.js`](server.js) | The tasks API under test |
| [`.github/workflows/load.yml`](.github/workflows/load.yml) | Runs the test on every push and pull request |
