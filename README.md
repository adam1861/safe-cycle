# Safe Cycle

**Explainable crop rotation planning for Moroccan agriculture.**

Cycle Sûr · دورة آمنة · French / Arabic / English

[![Demo checks](https://github.com/adam1861/safe-cycle/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/adam1861/safe-cycle/actions/workflows/checks.yml)
[![Live demo](https://img.shields.io/badge/demo-live-15803d)](https://naza-hack.vercel.app)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)

### [Open the live demo →](https://naza-hack.vercel.app)

No login or setup required. Explore a sample farm, compare rotations, and switch
between **Farmer** and **Advisor** in the header. This is a decision-support
prototype: scores compare options, and plans should be reviewed with a local expert.

[My contribution](#my-contribution) · [Engineering](#engineering-highlights) · [Architecture](#architecture) · [Run locally](#run-locally) · [Test evidence](tests/report.md)

## Project at a glance

| Problem | Approach |
|---|---|
| Choosing crops under water, soil and income constraints | Explainable rules plus multi-parcel mathematical optimisation |
| Environmental data with uneven coverage | NASA POWER, SoilGrids, MODIS and FAOSTAT with sources, units and explicit data gaps |
| Different users and languages | Farmer action plans, Advisor evidence, and FR / AR / EN with mobile RTL |
| Making a technical prototype easy to explore | A public, stateless demo with illustrative inputs and one-click reset |

**Verified:** 299 local tests across engine/data/contracts, Django, HTTP and browser
flows. The production review also passed 11 browser and 15 API tests. See the
[dated verification report](tests/report.md); the CI badge above shows the current
workflow status. These are software checks, not validation of field-level yields.

## My contribution

I’m **[Adam Lachkar](https://github.com/adam1861)**. My work represented in this
portfolio includes:

- **Optimisation formulation:** the team’s multi-parcel MILP is based on my crop
  rotation formulation, adapted to a 24-month cycle, five goals and an income/water
  Pareto analysis. See the [project attribution](docs/build-summary.md) and
  [implemented model and assumptions](engine/optimize/METHOD.md).
- **Integration and deployment:** shipping the React and Django application on
  Vercel, configuring API routing and serverless cache behaviour, and resolving
  soil lookup constraints in that environment.
- **Portfolio demo and quality review:** converting the account-based application
  into a stateless Farmer/Advisor demo, adding CI and secret scanning, and
  verifying the deployed multilingual flows and mobile RTL layout.

This is a **Team SENIME · EMINES–UM6P** project built for NASA Space Apps Challenge
2026. The original application includes team contributions preserved in Git
history; I do not claim sole authorship. Development and the demo conversion used
AI coding assistance.

## Engineering highlights

- **Explainable scoring:** every bonus, penalty and warning has a named rule and a
  readable reason. Crop data and weights are inspectable YAML.
- **Constrained optimisation:** Pyomo + HiGHS MILP with crop-family gaps,
  rainfed/irrigated constraints, optional shared water/budget limits, and a Pareto
  curve for income versus water.
- **Traceable data:** each environmental feature includes a unit, source and
  method. Missing values stay `null` with a documented gap.
- **Contract-first integration:** JSON schemas define requests and responses
  across the Python and React layers, backed by contract and integration tests.
- **Multilingual delivery:** French, English and Arabic, responsive RTL, dark mode,
  printable plans, and bundled audio/browser voice support where available.

| Layer | Technology | Code to inspect |
|---|---|---|
| Interface | React 19, Vite, Leaflet | [Role-based app](frontend/src/App.jsx), [API client](frontend/src/api.js) |
| API | Django REST Framework | [Public analysis endpoints](backend/rotation/views.py) |
| Decision engine | Python, YAML rules | [Scorer](engine/scorer.py), [weights](engine/weights.yaml) |
| Optimiser | Pyomo, HiGHS | [MILP model](engine/optimize/model.py), [method](engine/optimize/METHOD.md) |
| Data | NASA POWER, SoilGrids, MODIS, FAOSTAT | [Pipeline](data/pipeline.py), [data dictionary](docs/data-dictionary.md) |
| Delivery | Vercel, Docker, GitHub Actions | [CI and secret scanning](.github/workflows/checks.yml) |

## Try it in a minute

1. [Open the demo](https://naza-hack.vercel.app) and choose a language.
2. Enter the sample farm, open **Optimisation**, and step through the crop/soil/goals
   wizard to generate a plan.
3. Switch the header to **Advisor** to inspect scores, climate, soil and evidence.
4. Compare alternatives, try the multi-parcel planner, or reset the demo.

<details>
<summary>See the demo screenshot</summary>

![Safe Cycle demo farm and role selector](docs/images/demo.png)

</details>

Farm inputs and generated plans stay in page memory and reset on reload. Language
and appearance preferences are stored locally. The API computes results without
saving farm records; map tiles and live environmental services receive the requests
needed to display maps and retrieve data. Roles change presentation, not permissions.

## Architecture

```mermaid
flowchart TD
    A[NASA POWER / SoilGrids / MODIS / FAOSTAT] --> B[Python environmental data pipeline]
    B --> C[Explainable rule-based scorer]
    B --> D[Pyomo + HiGHS multi-parcel optimiser]
    C --> E[Stateless Django REST API]
    D --> E
    E --> F[React: Farmer plans / Advisor evidence]
```

| Endpoint | Purpose |
|---|---|
| `GET /api/features?lat=33.96&lon=-5.27` | Climate, soil and vegetation features |
| `POST /api/strategies` | Compare rotations with reasons and evidence |
| `POST /api/optimize` | Plan several parcels together |

[API contracts](docs/contracts/README.md) define the boundary between layers. The
public demo has no accounts, database, migrations or paid speech-service dependency.

## Run locally

Requires Python 3.12+ and Node.js 22.12+ (Node 24 recommended).

```bash
git clone https://github.com/adam1861/safe-cycle.git
cd safe-cycle
python -m venv backend/.venv
backend/.venv/bin/pip install -r backend/requirements.txt
backend/.venv/bin/python backend/manage.py runserver
```

In a second terminal:

```bash
npm ci --prefix frontend
npm run dev --prefix frontend
```

Open **http://localhost:3000**. No credentials or `.env` file are required for local use.

For a frontend-only preview, run `VITE_USE_MOCK=1 npm run dev --prefix frontend`. Its persistent red banner identifies static test fixtures: changing the farm, priorities, or parcel inputs does **not** recompute those fixture results. Use the backend for interactive analysis.

## Data and limits

| Source | Use | Limits |
|---|---|---|
| NASA POWER | Historical weather (2005–2024) | Coarse grid; past climate is not a forecast |
| FAO-56 | Reference evapotranspiration | Estimated water demand, not measured irrigation need |
| ISRIC SoilGrids | Modelled soil properties | Not a substitute for field soil tests |
| MODIS NDVI | Vegetation greenness | Coverage varies; reference data is bundled for the default point |
| FAOSTAT | National prices and yields | Mixes farming systems; not a field-level income forecast |

The default point has bundled reference data. Other locations can require network access, additional cached weather or local soil rasters. See [the data dictionary](docs/data-dictionary.md). Large regional caches and rasters are excluded from Git; optional preparation scripts are `data/bulk_download.py` and `data/download_soil.py`.

Frost and heat are warnings, not score points. The three language versions, agronomic assumptions and simplified soil labels still benefit from local expert review.

## Checks

```bash
backend/.venv/bin/python -m pytest engine/tests data/tests tests --ignore=tests/e2e
backend/.venv/bin/python backend/manage.py test rotation
npm run build --prefix frontend
# With both servers running:
backend/.venv/bin/python -m pytest tests/e2e
```

Integration/browser tests skip if their servers are unavailable. A skip is not verification. See [the verification report](tests/report.md) for the latest recorded run.

## Deployment

For Docker:

```bash
cp .env.example backend/.env
# Set DJANGO_ALLOWED_HOSTS to the exact public hostname; keep DJANGO_DEBUG=False.
docker compose up -d --build
```

Nginx serves the frontend on port 80 and forwards `/api` to the stateless Django service. No database service or migration step is needed. Existing Vercel configuration supports the same frontend/API split; set `DJANGO_ALLOWED_HOSTS` there before deploying. Remove obsolete database and speech-service credentials from the hosting environment: the demo does not use them.

## Project documentation

- [CONTRIBUTING.md](CONTRIBUTING.md): development workflow
- [SECURITY.md](SECURITY.md) and [audit scope](docs/security-audit.md): secret handling and checks
- [AGENTS.md](AGENTS.md): architecture and change rules
- [Decision log](docs/decisions.md) and [progress](docs/progress.md): implementation history

Earlier logs describe the retired account/database application; this demo
supersedes that architecture.

## Licence and credits

Original project code is available under the [MIT licence](LICENSE). Third-party
code, datasets and assets retain their own terms; see [NOTICE.md](NOTICE.md).
Team contributions and original author attribution remain in Git history.
