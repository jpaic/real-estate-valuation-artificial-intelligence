# Quadrat · Belgrade residential asking prices

**Which model best estimates what a seller will ask for a home in Belgrade?** This bachelor’s thesis compares seven regression models on 1,776 residential listings. It includes the original experiment, a bilingual website and a LightGBM estimator that runs in the browser.

[**Explore Quadrat**](https://jp-quadrat.vercel.app/) · [Notebook](models/real_estate_valuation.ipynb) · [Website source](site/)

[![Quadrat showing the study sample and the comparison between test and cross-validation scores](docs/quadrat.png)](https://jp-quadrat.vercel.app/)

## Key findings

**LightGBM** had the lowest mean absolute error on the 356 held-out listings. Its average error was €23,723 lower than linear regression’s. **CatBoost** had the highest mean R² across the five validation folds. The differences between the leading models were small relative to the variation across folds.

| Model | Test MAE | Test RMSE | Test MAPE | Test R² | Five-fold R², mean ± SD |
|---|---:|---:|---:|---:|---:|
| LightGBM | €69,841 | €139,249 | 19.96% | 0.7844 | 0.7317 ± 0.0438 |
| XGBoost | €71,318 | €143,500 | 20.27% | 0.7710 | 0.7458 ± 0.0564 |
| CatBoost | €73,694 | €151,204 | 20.45% | 0.7458 | 0.7632 ± 0.0452 |
| Random forest | €75,669 | €151,519 | 20.93% | 0.7447 | 0.7316 ± 0.0502 |
| Decision tree | €94,516 | €191,194 | 26.05% | 0.5936 | 0.6351 ± 0.0644 |
| Linear regression | €93,564 | €210,748 | 24.60% | 0.5062 | 0.7065 ± 0.0348 |
| Multilayer perceptron | €97,124 | €214,836 | 27.23% | 0.4868 | 0.6784 ± 0.0535 |

## Explore the study

Open [Quadrat](https://jp-quadrat.vercel.app/) in your browser or open [site/index.html](site/index.html) locally after cloning the repository. The site works offline and opens in English. The language menu switches to Serbian (Latin script).

- **Research and data** show the price distribution, missing fields and how 1,915 source listings became the study sample.
- **Methodology and results** let you inspect individual validation folds, compare four metrics and explore residuals and SHAP contributions.
- **Map and listings** support filters, approximate locations and CSV downloads.
- **Model demo** runs the trained LightGBM trees locally. It uses approximate inputs for some fields, including the neighborhood’s median distance from the center.

## Experimental design

The study uses 80 archived search pages from Nekretnine.rs. It retains individual residential properties with visible prices from €5,000 to €3 million and floor areas from 10 to 1,000 m². It removes repeated listings with the same known coordinates, area and price.

All models use the same 17 inputs, the same 80/20 split and the same five training folds. Each fold fits preprocessing on its training partition. The models learn log-transformed asking prices. Predictions are converted back to euros before scoring.

Tree models were tuned with three-fold randomized search on the training set before five-fold evaluation. This can make validation estimates optimistic. The independent test set remained outside tuning. The sample covers one portal, and related properties can appear across splits. The results describe advertised prices. They cannot establish completed sale prices or performance in a later market.

## Reproduce the experiment

The [notebook](models/real_estate_valuation.ipynb) includes tables, charts and interpretation. The website includes a reduced [snapshot](site/snapshot.js) with sample numbers and approximate locations. The original HTML archive and full training CSV are excluded from Git. Rerunning the experiment requires those local inputs.

1. Create and activate a Python 3.13 virtual environment, then install the [notebook dependencies](models/requirements.txt).

   ```sh
   python -m pip install -r models/requirements.txt
   ```

2. Place the original CSV at `data/processed/nekretnine_listings.csv`. If you have the saved pages instead, place them under `data/raw/nekretnine/` and run the [offline parser](scripts/parse_nextdata_to_csv.py) from the repository root.

   ```sh
   python scripts/parse_nextdata_to_csv.py
   ```

3. Launch the notebook, run its cells in order and save the outputs. Training times and neural network scores can vary across runs.

   ```sh
   python -m jupyterlab models/real_estate_valuation.ipynb
   ```

4. To regenerate the [website snapshot](site/README.md#rebuild-the-research-snapshot-from-the-repository-root), run `python site/build.py`. The exporter checks the LightGBM holdout and validation scores against the notebook.

## Credits and license

Research and implementation by **Jovan Paić**. The project code is available under the [MIT License](LICENSE). The photographs, Inter font, map data and listings have separate [sources and terms](site/README.md#local-assets). The preview includes [Belgrade at night](https://commons.wikimedia.org/wiki/File:Belgrade_at_night.jpg) by Dani Lavi 0007, cropped for the header under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
