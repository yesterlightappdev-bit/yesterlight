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

# Trails whose new wording isn't approved yet: the app keeps the version it already has.
HELD = {'transistor-to-phone'}


def curly(text):
    text = re.sub(r"(^|[\s(“])'", r'\1‘', text).replace("'", '’')
    return re.sub(r'(^|[\s(])"', r'\1“', text).replace('"', '”')


events = {e['id']: e for day in json.loads((ROOT / 'src/data/events.json').read_text()).values() for e in day}
drawings = ''.join((ROOT / f'src/lib/drawings/{name}.ts').read_text() for name in ('chains', 'trails'))
drawn = json.loads((ROOT / 'tools/drawn.json').read_text()) | {e['id']: e['scene'] for e in json.loads((ROOT / 'tools/featured.json').read_text()) if e.get('scene')}
current = {c['id']: c for c in json.loads((ROOT / 'src/data/chains.json').read_text())}
chains = [current[c['id']] if c['id'] in HELD else c for c in json.loads(Path(sys.argv[1]).read_text())]
for chain in chains:
    held = chain['id'] in HELD
    if not held:
        del chain['start_event']  # always the first step's event
    for number, step in enumerate(chain['steps'], 1):
        if not held and f"'chain/{chain['id']}/{number}'" in drawings:
            step['scene'] = f"chain/{chain['id']}/{number}"
        step['event_id'] = SAME.get(step.get('event_id'), step.get('event_id'))
        if step['event_id'] and step['event_id'] not in events:
            if not (scene := drawn.get(step['event_id'])):
                sys.exit(f"{chain['id']}: {step['event_id']} has no drawing")
            step['event_id'], step['scene'] = None, scene
        for key in () if held else ('when', 'headline', 'text', 'link'):
            if step.get(key):
                step[key] = curly(step[key])
    if not held:
        chain['title'] = curly(chain['title'])
(ROOT / 'src/data/chains.json').write_text(json.dumps(chains, ensure_ascii=False, indent=1) + '\n')
print(len(chains), 'chains,', sum(len(c['steps']) for c in chains), 'steps')
