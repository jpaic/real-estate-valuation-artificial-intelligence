"""Recreate the offline listing snapshot and LightGBM inference data."""
from pathlib import Path
import argparse
import json
import re
import numpy as np
import pandas as pd
from lightgbm import LGBMRegressor
from sklearn.base import clone
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.metrics import r2_score
from sklearn.model_selection import KFold, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

HERE = Path(__file__).resolve().parent
AMENITIES = ['elevator', 'balcony', 'terrace', 'basement', 'furnished']
NUM = ['area_sqm', 'rooms_num', 'bathrooms_num', 'floor_num', 'extras',
       'distance', 'density', 'is_new']
CAT = ['typology', 'heating', 'municipality', 'neighborhood'] + AMENITIES


def floor(value):
    def token(part):
        for key, val in [('visoko prizemlje', .5), ('prizemlje', 0), ('podrum', -1)]:
            if key in part:
                return val
        try:
            return float(part)
        except ValueError:
            return None

    values = []
    for item in str(value).lower().replace('sprat', '').split(','):
        parts = item.replace('od ', '').replace('do ', '-').split('-')
        numbers = [v for part in parts if (v := token(part.strip())) is not None]
        if numbers:
            values.append(np.mean(numbers))
    return np.mean(values) if values else np.nan


def prepare(raw):
    data = raw.loc[raw.price_visible.eq(True) & raw.price_eur.between(5000, 3000000)
                   & raw.area_sqm.between(10, 1000)
                   & raw.category.eq('Stambene nekretnine')].drop_duplicates('listing_id')
    keys = ['latitude', 'longitude', 'area_sqm', 'price_eur']
    data = data.loc[~(data[keys].notna().all(axis=1) & data.duplicated(keys))].copy()
    data['floor_num'] = data.floor.apply(floor)
    data['rooms_num'] = data.rooms.dropna().apply(
        lambda s: np.mean([float(n) for n in s.replace('+', '').split('-') if n.strip()]))
    data['bathrooms_num'] = data.bathrooms.str.replace('+', '', regex=False).astype(float)
    data['density'] = data.rooms_num / data.area_sqm
    data['is_new'] = data.is_new.fillna(False).astype(int)
    data['extras'] = data[AMENITIES].eq(True).sum(axis=1)
    lat, lon, cy, cx = map(np.radians, [data.latitude, data.longitude, 44.8125, 20.4612])
    a = np.sin((cy-lat)/2)**2 + np.cos(lat)*np.cos(cy)*np.sin((cx-lon)/2)**2
    data['distance'] = 6371 * 2 * np.arcsin(np.sqrt(a))
    for c in AMENITIES:
        data[c] = np.where(data[c].eq(True), 'navedeno', 'nije navedeno')
    return data


def compact(node):
    if 'leaf_value' in node:
        return node['leaf_value']
    assert node['decision_type'] == '<='
    return [node['split_feature'], node['threshold'],
            compact(node['left_child']), compact(node['right_child'])]


def evaluate(pre, reg, train, test):
    reg.fit(pre.fit_transform(train), np.log1p(train.price_eur.to_numpy()))
    preds = np.expm1(reg.booster_.predict(pre.transform(test)))
    errors = np.abs(preds-test.price_eur)
    return preds, [errors.mean(), np.mean(errors**2)**.5,
                   100*(errors/test.price_eur).mean(), r2_score(test.price_eur, preds)]


def train(data, reference):
    pre = ColumnTransformer([
        ('num', make_pipeline(SimpleImputer(strategy='median'), StandardScaler()), NUM),
        ('cat', make_pipeline(SimpleImputer(strategy='constant', fill_value='Nepoznato'),
                              OneHotEncoder(handle_unknown='ignore')), CAT)])
    train, test = train_test_split(data, test_size=.2, random_state=42)
    reg = LGBMRegressor(n_estimators=500, learning_rate=.03, max_depth=8, num_leaves=15,
                        subsample=.7, random_state=42, n_jobs=1, verbose=-1)
    folds = []
    for fit, check in KFold(n_splits=5, shuffle=True, random_state=42).split(train):
        _, metrics = evaluate(clone(pre), clone(reg), train.iloc[fit], train.iloc[check])
        folds.append(metrics)
    formats = [',.0f', ',.0f', '.2f', '.4f']
    cv = [f'{values.mean():{fmt}} ± {values.std():{fmt}}'
          for values, fmt in zip(np.array(folds).T, formats)]
    if cv != reference[5:9]:
        raise ValueError(f'Validation scores differ from the notebook: {cv}')
    print('LightGBM cross-validation', cv)
    preds, metrics = evaluate(pre, reg, train, test)
    score = [round(v, n) for v, n in zip(metrics, (0, 0, 2, 4))]
    print('LightGBM holdout MAE, RMSE, MAPE, R2', score)
    scaler = pre.named_transformers_['num'][-1]
    cats = pre.named_transformers_['cat'][-1].categories_
    # TreeSHAP on the same 356 rows. Sum dummy-column contributions for each
    # original feature before computing the mean absolute contribution.
    contributions = reg.booster_.predict(pre.transform(test).toarray(), pred_contrib=True)
    offsets = np.cumsum([len(NUM)] + [len(group) for group in cats])
    grouped = np.column_stack([contributions[:, :len(NUM)]] + [
        contributions[:, start:end].sum(axis=1)
        for start, end in zip(offsets, offsets[1:])])
    np.testing.assert_allclose(grouped.sum(axis=1)+contributions[:, -1], np.log1p(preds))
    importance = dict(zip(NUM+CAT, np.abs(grouped).mean(axis=0).round(6).tolist()))
    holdout = list(zip(test.sample_id.tolist(), preds.round(2).tolist()))
    return dict(importance=importance, holdout=holdout, folds=folds,
                mean=scaler.mean_.tolist(), scale=scaler.scale_.tolist(),
                cats=[c.tolist() for c in cats], score=score, test=len(test),
                trees=[compact(t['tree_structure']) for t in reg.booster_.dump_model()['tree_info']])


def comparison(root):
    # Read the saved evaluation table without executing any notebook code.
    nb = json.loads((root/'models/procena_vrednosti_nekretnina.ipynb').read_text('utf-8'))
    for cell in nb['cells']:
        for out in cell.get('outputs', []):
            html = ''.join(out.get('data', {}).get('text/html', []))
            if 'CV R2' in html and 'Test MAPE' in html:
                table = [re.findall(r'<td>([^<]*)</td>', row) for row in html.split('<tr>')]
                return [[r[0], *map(float, r[1:5]), *r[5:9]] for r in table if len(r) >= 9]
    raise ValueError('No comparison table in the project notebook.')


def main(root):
    raw = pd.read_csv(root/'data/processed/nekretnine_listings.csv')
    data = prepare(raw)
    data['sample_id'] = np.arange(1, len(data)+1)
    models = comparison(root)
    reference = next(row for row in models if row[0]=='LightGBM')
    model = train(data, reference)
    if len(models) != 7 or reference[1:5] != model['score']:
        raise ValueError('Updated data or model differs from the saved scores. Refresh the notebook first.')
    cols = ['sample_id','municipality','neighborhood','typology','price_eur','area_sqm',
            'rooms','bathrooms','floor_num','is_new','latitude','longitude','distance','heating',*AMENITIES]
    # Keep the original precision for training and evaluation only.
    rows = data[cols].round({'latitude': 3, 'longitude': 3, 'distance': 1})
    for name in AMENITIES:
        rows[name] = rows[name].eq('navedeno').astype(int)
    snapshot = dict(total=len(raw), records=json.loads(rows.to_json(orient='values', double_precision=8)),
                    models=models, model=model)
    (HERE/'snapshot.js').write_text('const snapshot=' + json.dumps(
        snapshot, ensure_ascii=False, allow_nan=False, separators=(',', ':')) + ';\n', encoding='utf-8')
    print(f'Exported {len(data)} residential listings from {len(raw)} rows.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--root', type=Path, default=HERE.parent)
    main(parser.parse_args().root)
