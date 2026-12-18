import copy
import datetime as dt
import json
from pathlib import Path
import unittest
from zoneinfo import ZoneInfo
from update_energy import monthly, validate, number, epoch

class EnergyTests(unittest.TestCase):
    def month(self, year=2025, month=3):
        zone=ZoneInfo('Europe/Zurich')
        start=dt.datetime(year,month,1,tzinfo=zone).timestamp()
        end=dt.datetime(year+(month==12),month%12+1,1,tzinfo=zone).timestamp()
        return {'interval_minutes':60,'series':[{'id':'solar'},{'id':'load'},{'id':'renewable_share_of_generation'},{'id':'hydro_pumped_storage_consumption'}], 'data':[{'timestamp':dt.datetime.fromtimestamp(t,zone).isoformat(),'values':{'solar':1000,'load':2000,'renewable_share_of_generation':100,'hydro_pumped_storage_consumption':-500}} for t in range(int(start),int(end),3600)]}

    def test_dst_and_unit_conversion(self):
        row=monthly(self.month(), 'ch')[0]
        self.assertEqual(row['expected_hours'],743)
        self.assertEqual(row['generation_gwh'],743)
        self.assertEqual(row['load_gwh'],1486)
        self.assertEqual(row['generation_coverage'],1)

    def test_missing_not_zero_and_no_extrapolation(self):
        raw=self.month()
        for r in raw['data'][:20]: r['values']['solar']=None
        row=monthly(raw,'ch')[0]
        self.assertIsNone(row['generation_gwh'])
        self.assertIsNone(row['mix_gwh'])
        self.assertEqual(row['load_gwh'],1486)

    def test_small_gap_not_scaled_up(self):
        raw=self.month();raw['data'][0]['values']['solar']=None
        row=monthly(raw,'ch')[0]
        self.assertEqual(row['generation_gwh'],742)
        self.assertLess(row['generation_coverage'],1)

    def test_fall_dst(self):
        self.assertEqual(monthly(self.month(2025,10),'ch')[0]['expected_hours'],745)

    def check_attribution(self, section):
        # Metadata checks only. Consult each provider before reusing data.
        provider = section.get("provider")
        notice = section["license"]
        if provider == "ENTSO-E":
            self.assertIn("ENTSO-E", notice)
            self.assertIn("attribution required", notice)
        elif provider == "RTE eco2mix":
            self.assertIn("Licence Ouverte v2.0", notice)
            self.assertIn("RTE", notice)
        elif provider == "ENTSO-E / Bundesnetzagentur | SMARD.de":
            for expected in ("CC BY 4.0", "ENTSO-E", "SMARD.de"):
                self.assertIn(expected, notice)
        else:
            self.assertIn(provider, (None, "Energy-Charts", "Bundesnetzagentur | SMARD.de"))
            self.assertIn("CC BY 4.0", notice)

    def test_missing_or_incorrect_attribution(self):
        for provider in (None, "RTE eco2mix", "ENTSO-E", "other"):
            with self.subTest(provider=provider), self.assertRaises(AssertionError):
                self.check_attribution({"provider": provider, "license": ""})
        with self.assertRaises(AssertionError):
            self.check_attribution({"provider": "RTE eco2mix", "license": "CC BY 4.0"})

    def test_published_snapshots(self):
        if not all((Path(__file__).parent/'energy/data'/f'{c}.json').exists() for c in ['ch','de','fr']):
            self.skipTest('Download the three public JSON snapshots to energy/data for integration validation.')
        for country in ['ch','de','fr']:
            data=json.loads((Path(__file__).parent/'energy/data'/f'{country}.json').read_text())
            self.assertEqual(data['country'],country)
            for row in data['history']['data']:
                if row['generation_gwh'] is not None:
                    self.assertAlmostEqual(sum(row['mix_gwh'].values()),row['generation_gwh'],delta=.025)
                    self.assertGreaterEqual(row['generation_coverage'],.99)
                self.assertLess(row['period'],dt.date.today().strftime('%Y-%m'))
            for key in ['power','flows','price']:
                if not data[key].get('data'): continue
                self.check_attribution(data[key])
                stamps=[epoch(r['timestamp']) for r in data[key]['data']]
                self.assertEqual(stamps,sorted(set(stamps)))

if __name__=='__main__': unittest.main()
