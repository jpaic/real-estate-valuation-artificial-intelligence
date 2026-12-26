# Kvadrat · Estimating property prices in Belgrade

An interactive companion to the [research notebook](../models/real_estate_valuation.ipynb). Explore the sample, compare seven regression models, inspect validation folds and try the price estimator. English is the default. The language menu also offers Serbian (Latin script) and stores the choice in the browser when local storage is available.

The homepage compares test metrics to five-fold means. The notebook used three-fold parameter search on training data before five-fold evaluation. This is not nested CV. Study charts use the notebook table, the cleaned rows and the rebuilt LightGBM holdout predictions. For the SHAP chart, build.py combines one-hot contributions within each original feature per observation, verifies additivity on the log scale, then averages absolute values over all holdout rows.

Open `index.html` in a current desktop or mobile browser. The dashboard, map and estimator work offline with the generated `snapshot.js` alongside the page. Only the source links require internet access.

## Deploy the website on Vercel

1. Import the GitHub repository as a new Vercel project.
2. Set **Root Directory** to `site` and choose **Other** as the framework preset.
3. Leave the build and output overrides disabled and select **Deploy**.

The [Vercel configuration](vercel.json) skips dependency installation and runs `node publish.mjs`. It copies the browser files to `dist/`. The committed snapshot contains the data and trained estimator. Deployment requires no environment variables, Python installation, raw CSV or notebook execution. Each route uses a URL fragment such as `/#methods`.

To preview the same output locally, run these commands from the repository root and open [localhost:8000](http://localhost:8000).

```sh
node site/publish.mjs
python -m http.server 8000 --bind 127.0.0.1 --directory site/dist
```

See [Vercel build settings](https://vercel.com/docs/builds/configure-a-build) and the [project configuration reference](https://vercel.com/docs/project-configuration/vercel-json).

## Rebuild the research snapshot from the repository root

Tested with Python 3.13. Use a virtual environment and run the following commands.

```sh
python -m pip install -r site/requirements.txt
python site/build.py
```

The script reads `data/processed/nekretnine_listings.csv` and the saved seven-model comparison in `models/real_estate_valuation.ipynb`. The local CSV is needed only to rebuild the included `snapshot.js`. The snapshot uses sequential sample numbers, coordinates rounded to three decimal places, and distances rounded to 0.1 km. Original listing IDs, links, addresses and contact details are omitted. The map and estimator use these approximate locations and distances. Training and evaluation use the original precision.

The build applies the notebook’s visibility, category, price, area and duplication rules. It trains LightGBM with the saved settings on the original 80% training split and exports numeric scaling parameters, one-hot categories and decision trees. The methodology page displays precomputed scores from five shuffled folds (seed 42). Each fold fits fresh preprocessing and model instances on 1,136 rows and validates on 284. The build checks the means and population standard deviations of all four metrics, along with the four holdout scores, against the notebook and stops on a mismatch. Refresh the notebook table and review the translations in i18n.js and sample counts in study.js if you change the data or training procedure.

## Interpretation

The original sample contains 1,915 ads. The dashboard retains 1,776 residential listings, including 43 without coordinates. Points can overlap, and the map opens on the urban center. The crosshair fits all matching locations. Higher zoom enlarges the local map without fetching additional street detail. The ranked comparison excludes unknown locations. Each price per square metre is computed before taking the median. Filters affect the map and the listing browser. Research figures use the entire cleaned sample or the stated split. CSV export uses the rows in the current view, or the complete snapshot on the estimator and model pages.

The estimator uses the neighborhood median distance to the center. It maps apartment room counts to the corresponding Serbian listing type when available and uses a representative listing type for combined house categories. The original holdout scores describe the notebook inputs. They do not validate these additional form assumptions. Estimates describe asking prices and do not establish transaction values.

## Local assets

The cover cycles through four local photographs every 30 seconds. The dots select a photograph and restart its timer. Pause and resume with the button next to the dots. Each photograph is displayed with a responsive crop. Credits in rotation order from Wikimedia Commons follow.

- [Belgrade at night](https://commons.wikimedia.org/wiki/File:Belgrade_at_night.jpg) by Dani Lavi 0007 · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- [Beograd – Hotel Moskva](https://commons.wikimedia.org/wiki/File:Beograd_-_Hotel_Moskva_%2830011861277%29.jpg) by Fred Romero · [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)
- [Panorama sa Beograđanke na Terazije](https://commons.wikimedia.org/wiki/File:Panorama_sa_Beogra%C4%91anke_na_Terazije_-_panoramio.jpg) by Mister No · [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)
- [Sunset at Gardos](https://commons.wikimedia.org/wiki/File:Sunset_at_Gardos.jpg) by AlexShotss · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

Other assets

- [Inter](https://rsms.me/inter/) is bundled under the SIL Open Font License in assets/Inter-LICENSE.txt.
- The map paths are derived from [OpenFreeMap](https://openfreemap.org/) tiles at zoom levels 11 and 12 using the [OpenMapTiles](https://openmaptiles.org/) schema. © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Map data in assets/map.js is available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The paths use Web Mercator metres with origin (2270000, 5590000), 5 metres per unit and downward-positive y.
- Listings come from the project’s saved Nekretnine.rs pages. Review data redistribution permissions before public hosting. All data used by this static site is readable by visitors.
