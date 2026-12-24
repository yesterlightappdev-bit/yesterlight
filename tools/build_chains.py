"""Builds src/data/chains.json, the "How we got here" chains.

    python3 tools/build_chains.py CHAINS.json

Run it after tools/build_events.py. A step whose event is in the app opens its story. One whose event isn't keeps the
drawing alone.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
# The transistor was written for the app itself, so its id differs from the one in the events file.
SAME = {'12-23_1947_bell-labs-shows-off-the-transi': '12-23_1947_transistor'}

# Written but still being checked, so they stay out of the app.
WAITING = {'darien-to-overdraft', 'typewriter-to-phone-keyboard', 'morse-to-barcode', 'shipwreck-to-weather-app', 'great-fire-to-insurance',
           'smog-to-air-quality', 'ice-hole-to-freezer', 'wedding-to-christmas-tree', 'titanic-to-lifeboat-drill', 'word-cross-to-phone-puzzle'}


def curly(text):
    text = re.sub(r"(^|[\s(“])'", r'\1‘', text).replace("'", '’')
    return re.sub(r'(^|[\s(])"', r'\1“', text).replace('"', '”')


events = {e['id']: e for day in json.loads((ROOT / 'src/data/events.json').read_text()).values() for e in day}
drawings = (ROOT / 'src/lib/drawings/chains.ts').read_text()
drawn = json.loads((ROOT / 'tools/drawn.json').read_text()) | {e['id']: e['scene'] for e in json.loads((ROOT / 'tools/featured.json').read_text()) if e.get('scene')}
chains = [c for c in json.loads(Path(sys.argv[1]).read_text()) if c['id'] not in WAITING]
for chain in chains:
    del chain['start_event']  # always the first step's event
    for number, step in enumerate(chain['steps'], 1):
        if f"'chain/{chain['id']}/{number}'" in drawings:
            step['scene'] = f"chain/{chain['id']}/{number}"
        step['event_id'] = SAME.get(step['event_id'], step['event_id'])
        if step['event_id'] and step['event_id'] not in events:
            if not (scene := drawn.get(step['event_id'])):
                sys.exit(f"{chain['id']}: {step['event_id']} has no drawing")
            step['event_id'], step['scene'] = None, scene
        for key in ('when', 'headline', 'text', 'link'):
            if step.get(key):
                step[key] = curly(step[key])
    chain['title'] = curly(chain['title'])
(ROOT / 'src/data/chains.json').write_text(json.dumps(chains, ensure_ascii=False, indent=1) + '\n')
print(len(chains), 'chains,', sum(len(c['steps']) for c in chains), 'steps')
