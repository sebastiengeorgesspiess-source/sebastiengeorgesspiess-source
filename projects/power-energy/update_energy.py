"""Power & Energy: validated source snapshots, never browser-to-provider polling.

Run every 30 minutes. History is refreshed weekly, not on every request.
Only explicitly CC BY 4.0 data is republished. A failed fetch retains the
previous valid section and its original retrieval time, with an error flag.
"""
import argparse
import calendar
import concurrent.futures
import datetime as dt
import json
import math
from pathlib import Path
import time
import urllib.parse
import urllib.request
from zoneinfo import ZoneInfo

UTC = dt.timezone.utc
COUNTRIES = {'ch': ('Switzerland', 'CH', 'Europe/Zurich'), 'de': ('Germany', 'DE-LU', 'Europe/Berlin'), 'fr': ('France', 'FR', 'Europe/Paris')}
GENERATORS = {'nuclear', 'hydro_run_of_river', 'hydro_water_reservoir', 'hydro_pumped_storage', 'biomass', 'fossil_brown_coal_lignite', 'fossil_hard_coal', 'fossil_oil', 'fossil_oil_shale', 'fossil_peat', 'fossil_coal_derived_gas', 'fossil_gas', 'geothermal', 'others', 'other', 'other_renewable', 'waste', 'wind_offshore', 'wind_onshore', 'solar', 'marine', 'battery_storage'}
NON_GENERATORS = {'load', 'residual_load', 'cross_border_electricity_trading', 'renewable_share_of_load', 'renewable_share_of_generation', 'hydro_pumped_storage_consumption', 'battery_storage_consumption'}

GENERATORS.add('battery')
NON_GENERATORS.add('battery_consumption')
LAST_REQUEST = 0

def stamp():
    return dt.datetime.now(UTC).isoformat()

def number(x):
    return isinstance(x, (int, float)) and not isinstance(x, bool) and math.isfinite(x)

def epoch(x):
    return dt.datetime.fromisoformat(x.replace('Z', '+00:00')).timestamp()

def fetch(endpoint, **params):
    global LAST_REQUEST
    url = 'https://api.energy-charts.info/v2/' + endpoint + '?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={'User-Agent': 'SebastienSpiess-Energy/1.0 (+https://sebastienspiess.ch/energy/)'})
    for attempt in range(3):
        try:
            time.sleep(max(0, 16 - (time.monotonic() - LAST_REQUEST)))
            LAST_REQUEST = time.monotonic()
            with urllib.request.urlopen(req, timeout=100) as response:
                raw = json.load(response)
            validate(raw, endpoint)
            raw['source_url'] = url
            raw['retrieved_at'] = stamp()
            return raw
        except Exception:
            if attempt == 2:
                raise
            time.sleep(35 * (attempt + 1))

def validate(raw, endpoint):
    assert raw.get('schema_version') == '2.0', 'Unexpected schema'
    assert raw.get('endpoint') == endpoint, 'Unexpected endpoint'
    assert 'CC BY 4.0' in raw.get('license', ''), 'Redistribution licence not confirmed'
    assert raw.get('data') and raw.get('series'), 'Empty data'
    assert number(raw.get('interval_minutes')) and 0 < raw['interval_minutes'] <= 60, 'Interval unsupported'
    assert raw['unit'].replace(' ', '') == {'public_power': 'MW', 'cbpf': 'GW', 'price': 'EUR/MWh'}[endpoint], 'Unexpected unit: ' + str(raw['unit'])
    ids = {s['id'] for s in raw['series']}
    if endpoint == 'public_power':
        assert not (ids - GENERATORS - NON_GENERATORS), 'Unreviewed production series: ' + str(ids - GENERATORS - NON_GENERATORS)
        assert ids & GENERATORS, 'No generation series'
    timestamps = [epoch(r['timestamp']) for r in raw['data']]
    assert all(b > a for a, b in zip(timestamps, timestamps[1:])), 'Duplicate/unordered intervals'
    assert any(number(v) for r in raw['data'] for v in r['values'].values()), 'All values missing'
    assert all(v is None or number(v) for r in raw['data'] for v in r['values'].values()), 'Non-finite value'

def compact(raw):
    keep = ['endpoint', 'country', 'bidding_zone', 'timezone', 'interval_minutes', 'unit', 'generated_at', 'available_until', 'license', 'source_url', 'retrieved_at', 'attributes', 'series']
    result = {k: raw.get(k) for k in keep}
    result['generation_ids'] = [s['id'] for s in raw['series'] if s['id'] in GENERATORS] if raw['endpoint'] == 'public_power' else []
    # Completed intervals only. Day-ahead prices are published market results,
    # but the current screen still shows completed delivery intervals.
    now = time.time()
    duration = raw['interval_minutes'] * 60
    result['data'] = [r for r in raw['data'] if epoch(r['timestamp']) + duration <= now]
    assert result['data'], 'No completed intervals'
    result['error'] = None
    return result

def monthly(raw, country):
    """Integrate MW x interval-hours; no extrapolation across gaps or DST.

    Only complete local calendar months. Require 99% interval coverage for
    each displayed quantity; publish coverage and don't scale up missing data.
    """
    zone = ZoneInfo(COUNTRIES[country][2])
    now = dt.datetime.now(zone)
    gen = [s['id'] for s in raw['series'] if s['id'] in GENERATORS]
    buckets = {}
    hours = raw['interval_minutes'] / 60
    for row in raw['data']:
        date = dt.datetime.fromisoformat(row['timestamp']).astimezone(zone)
        if (date.year, date.month) >= (now.year, now.month):
            continue
        key = date.strftime('%Y-%m')
        bucket = buckets.setdefault(key, {'period': key, 'generation_mwh': 0, 'load_mwh': 0, 'generation_hours': 0, 'load_hours': 0, 'mix_mwh': {g: 0 for g in gen}})
        values = row['values']
        if all(number(values.get(g)) and values[g] >= 0 for g in gen):
            bucket['generation_hours'] += hours
            bucket['generation_mwh'] += sum(values[g] for g in gen) * hours
            for g in gen:
                bucket['mix_mwh'][g] += values[g] * hours
        if number(values.get('load')) and values['load'] >= 0:
            bucket['load_hours'] += hours
            bucket['load_mwh'] += values['load'] * hours
    for key, b in buckets.items():
        y, m = map(int, key.split('-'))
        start = dt.datetime(y, m, 1, tzinfo=zone)
        end = dt.datetime(y + (m == 12), m % 12 + 1, 1, tzinfo=zone)
        expected = (end.timestamp() - start.timestamp()) / 3600
        b['expected_hours'] = expected
        for name in ['generation', 'load']:
            b[name + '_coverage'] = round(b[name + '_hours'] / expected, 5)
            b[name + '_gwh'] = round(b.pop(name + '_mwh') / 1000, 3) if .99 <= b[name + '_coverage'] <= 1.001 else None
        b['mix_gwh'] = {g: round(v / 1000, 3) for g, v in b.pop('mix_mwh').items()} if b['generation_gwh'] is not None else None
    return list(buckets.values())

def update_country(country, output):
    path = output / (country + '.json')
    old = json.loads(path.read_text()) if path.exists() else {}
    result = dict(old)
    result.update(country=country, name=COUNTRIES[country][0], checked_at=stamp(), version='1.0.0')
    today = dt.datetime.now(ZoneInfo(COUNTRIES[country][2])).date()
    start = (today - dt.timedelta(days=7)).isoformat()
    errors = []
    for name, endpoint, params in [('power', 'public_power', {'country': country}), ('flows', 'cbpf', {'country': country}), ('price', 'price', {'bzn': COUNTRIES[country][1]})]:
        try:
            previous = old.get(name) or {}
            if previous.get('data') and not previous.get('error') and time.time() - epoch(previous['retrieved_at']) < 1200:
                continue
            result[name] = compact(fetch(endpoint, start=start, end=today.isoformat(), **params))
        except Exception as exc:
            errors.append(name + ': ' + str(exc))
            result[name] = dict(old.get(name) or {})
            result[name]['error'] = 'Refresh failed; previous valid data retained.' if result[name].get('data') else 'Source unavailable.'
    history = old.get('history') or {}
    if not history.get('retrieved_at') or time.time() - epoch(history['retrieved_at']) > 7 * 86400:
        try:
            rows, urls, all_ids = [], [], {}
            for year in range(2024, today.year + 1):
                raw = fetch('public_power', country=country, start=f'{year}-01-01', end=min(today, dt.date(year, 12, 31)).isoformat())
                rows.extend(monthly(raw, country))
                urls.append(raw['source_url'])
                all_ids.update({s['id']: s['name'] for s in raw['series'] if s['id'] in GENERATORS})
            assert rows and len({r['period'] for r in rows}) == len(rows), 'Invalid monthly history'
            result['history'] = {'data': sorted(rows, key=lambda r: r['period']), 'retrieved_at': stamp(), 'source_urls': urls, 'series': all_ids, 'license': raw['license'], 'error': None}
        except Exception as exc:
            errors.append('history: ' + str(exc))
            result['history'] = dict(history)
            result['history']['error'] = 'History refresh failed.'
    result['errors'] = errors
    temp = path.with_suffix('.tmp')
    temp.write_text(json.dumps(result, separators=(',', ':'), allow_nan=False), encoding='utf-8')
    temp.replace(path)
    print(country, 'OK' if not errors else errors, 'months', len(result.get('history', {}).get('data', [])), flush=True)
    return errors

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--output', default=str(Path(__file__).parent / 'energy/data'))
    args = parser.parse_args()
    output = Path(args.output)
    output.mkdir(parents=True, exist_ok=True)
    errors = [update_country(c, output) for c in COUNTRIES]
    if any(errors):
        raise SystemExit(1)

if __name__ == '__main__':
    main()
