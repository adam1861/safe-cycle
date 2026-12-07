# Safe Cycle · Cycle Sûr · دورة آمنة

**A multilingual crop rotation demo for Moroccan agriculture, built with NASA climate data, transparent scoring, and mathematical optimisation.**

Built for NASA Space Apps Challenge 2026 by Team SENIME · EMINES – UM6P.

> Decision support for farmers. Scores compare options; they are not yield predictions. Always review a plan with a local agricultural expert.

![Safe Cycle demo](docs/images/demo.png)

## Explore the demo

**[Open the live demo](https://naza-hack.vercel.app)** — no account required.

Start with an illustrative two-field farm in the Saïss region. Use the **Explore as** selector in the header to switch between:

- **Farmer:** a month-by-month action plan, crop comparisons, and plain-language explanations.
- **Advisor:** results open on the evidence and scoring details, with climate, soil, what-if analysis, and access to the multi-parcel planner.

Both roles can explore every screen. The selector changes the presentation, not permissions. Try a different farm through the optional setup wizard, or reset the sample at any time.

**No registration, login, database, or migrations.** Farm inputs and plans stay in page memory and reset on reload. Language and appearance preferences are stored locally. The API only computes results; it does not save farm records. Public map tiles and live data services still receive the requests needed to display maps and retrieve environmental data.

## Run locally

Requires Python 3.12+ and Node.js 22.12+ (Node 24 recommended).

```bash
git clone https://github.com/adam1861/naza_hack.git
cd naza_hack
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

## Engineering highlights

- **Explainable agronomic scoring:** every bonus, penalty and warning has a rule and readable reason. Weights and crop assumptions are inspectable YAML.
- **Multi-parcel planning:** Pyomo + HiGHS MILP, crop-family breaks, rainfed/irrigated constraints, and an income/water Pareto curve.
- **Traceable environmental data:** each feature includes its unit, source and method; missing data remains `null` with a documented gap.
- **Contract-first API:** JSON schemas define features, strategies and optimiser inputs/outputs across the Python and React layers.
- **Accessible presentation:** French, English and Arabic with RTL, responsive layouts, dark mode, printable reports, bundled speech clips and browser voice fallback.

```text
NASA POWER / SoilGrids / MODIS / FAOSTAT
                    ↓
          data/ environmental features
                    ↓
       engine/ scorer + MILP optimiser
                    ↓
       backend/ stateless Django REST API
                    ↓
          frontend/ React + Vite
```

| Endpoint | Purpose |
|---|---|
| `GET /api/features?lat=33.96&lon=-5.27` | Climate, soil and vegetation features |
| `POST /api/strategies` | Compare rotations with reasons and evidence |
| `POST /api/optimize` | Plan several parcels together |

See the [API contracts](docs/contracts/README.md), [crop catalogue](engine/crops.yaml), [scoring weights](engine/weights.yaml), and [optimiser mathematics](engine/optimize/METHOD.md).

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

## Repository guide

- [AGENTS.md](AGENTS.md): architecture and contributor rules
- [CONTRIBUTING.md](CONTRIBUTING.md): development workflow
- [SECURITY.md](SECURITY.md): secret handling and audit scope
- [docs/decisions.md](docs/decisions.md): decisions, including historical architecture
- [docs/progress.md](docs/progress.md): implementation log

Earlier log entries describe the retired account/database application. The current demo supersedes that architecture. Source availability does not grant a blanket licence; third-party assets and data retain their respective terms.
