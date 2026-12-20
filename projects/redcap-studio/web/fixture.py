"""Build a fictional export fixture from the shared test suite."""
import json
import sys

sys.path[:0] = ['../source/app', '../source/app/tests']
from test_blocks import approve, recipe, compose
from test_quality import release

print(json.dumps([recipe(), release(approve(compose(recipe())))]))
