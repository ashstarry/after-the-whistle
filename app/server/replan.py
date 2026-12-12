"""Only bind a verified quote to the device or service named by the case."""
import re

SOURCE = {"airport": "st-seatac-lift", "whistle": "st-gameday"}

# Require a current, explicit status in the same notice as the station and
# direction. A numbered elevator alone cannot be mapped to a route.
SOUTH = re.compile(
    r"\bSeaTac\s*/\s*Airport Station\s*[-–—:]\s*(?:the )?south elevator "
    r"(?:(?:is|has) )?(?:currently |now )?"
    r"(?:(?:unavailable|out of service|closed)|"
    r"(?P<open>returned to service|back in service|in service|operational|open))"
    r"(?: until further notice)?(?: due to (?:an? )?(?:unscheduled outage|maintenance))?"
    r"(?=[.!;\n]|$)", re.I)

# The case models three game-relative departures. A different service pattern
# needs review rather than guessing which trip is the last train.
TRAINS = re.compile(
    r"\bS Line trains depart King Street Station (?:approximately |about )?"
    r"(\d{1,3}),\s*(\d{1,3}),? and (\d{1,3}) minutes after the game ends(?=[.!;]|$)", re.I)


def lift_status(text):
    states = {bool(match["open"]) for match in SOUTH.finditer(text.replace("**", ""))}
    return states.pop() if len(states) == 1 else None


def departures(text):
    times = {tuple(map(int, match.groups())) for match in TRAINS.finditer(" ".join(text.split()))}
    if len(times) != 1:
        return None
    first, second, last = times.pop()
    if 0 < first < second < last <= 120:
        return [first, second, last]
    return None


def verified_value(source_id, quote, extracted, page):
    """The selected quote, Tavily and the publisher must agree, including context."""
    parse = {SOURCE["airport"]: lift_status, SOURCE["whistle"]: departures}.get(source_id)
    if not parse or not extracted or not page:
        return None
    value = parse(quote)
    if value is not None and value == parse(extracted) == parse(page):
        return value
    return None
