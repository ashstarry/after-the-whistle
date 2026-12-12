"""Built-in knowledge for free-text trips: who runs what around Seattle, which sites
are official, which are not. Station page URLs were checked by hand on 2026-12-12."""
import re
from urllib.parse import urlsplit

ST_STATION = "https://www.soundtransit.org/ride-with-us/stops-stations/{}-station"
# name -> slug. Every slug answered 200 on 2026-12-12.
STATIONS = {
    "Lynnwood City Center": "lynnwood-city-center", "Mountlake Terrace": "mountlake-terrace",
    "Shoreline North/185th": "shoreline-north-185th", "Shoreline South/148th": "shoreline-south-148th",
    "Northgate": "northgate", "Roosevelt": "roosevelt", "U District": "u-district",
    "University of Washington": "university-washington", "Capitol Hill": "capitol-hill",
    "Westlake": "westlake", "Symphony": "symphony", "Pioneer Square": "pioneer-square",
    "International District/Chinatown": "international-district-chinatown",
    "Stadium": "stadium", "SODO": "sodo", "Beacon Hill": "beacon-hill", "Mount Baker": "mount-baker",
    "Columbia City": "columbia-city", "Othello": "othello", "Rainier Beach": "rainier-beach",
    "Tukwila International Boulevard": "tukwila-international-boulevard",
    "SeaTac/Airport": "seatac-airport", "Angle Lake": "angle-lake",
    "Kent Des Moines": "kent-des-moines", "Star Lake": "star-lake",
    "Federal Way Downtown": "federal-way-downtown", "South Bellevue": "south-bellevue",
    "East Main": "east-main", "Bellevue Downtown": "bellevue-downtown", "Wilburton": "wilburton",
    "Spring District": "spring-district", "BelRed": "belred", "Overlake Village": "overlake-village",
    "Redmond Technology": "redmond-technology", "Marymoor Village": "marymoor-village",
    "Downtown Redmond": "downtown-redmond", "Judkins Park": "judkins-park",
    "Mercer Island": "mercer-island", "King Street": "king-street", "Tukwila": "tukwila",
    "Tacoma Dome": "tacoma-dome", "Edmonds": "edmonds", "Mukilteo": "mukilteo",
    "Everett": "everett", "Kent": "kent", "Auburn": "auburn", "Sumner": "sumner",
    "Puyallup": "puyallup", "Lakewood": "lakewood", "South Tacoma": "south-tacoma",
}
ALIASES = {
    "uw": "University of Washington", "husky stadium": "University of Washington",
    "university street": "Symphony", "chinatown": "International District/Chinatown",
    "international district": "International District/Chinatown", "id chinatown": "International District/Chinatown",
    "seatac": "SeaTac/Airport", "sea tac": "SeaTac/Airport", "airport": "SeaTac/Airport",
    "sea tac airport": "SeaTac/Airport", "downtown bellevue": "Bellevue Downtown",
    "bellevue": "Bellevue Downtown", "shoreline north": "Shoreline North/185th",
    "shoreline south": "Shoreline South/148th", "lynnwood": "Lynnwood City Center",
    "redmond": "Downtown Redmond", "federal way": "Federal Way Downtown",
    "tukwila international blvd": "Tukwila International Boulevard",
    "university district": "U District",
}


def _norm(name):
    name = re.sub(r"[^a-z0-9 ]+", " ", name.lower().replace("&", " and "))
    name = re.sub(r"\b(link|light rail|sounder|station|stn|the)\b", " ", name)
    return " ".join(name.split())


_BY_NORM = {_norm(k): k for k in STATIONS} | {_norm(k): v for k, v in ALIASES.items()}


def station(name):
    """A Sound Transit station name -> (official name, page URL), or None."""
    key = _norm(name or "")
    hit = _BY_NORM.get(key)
    return (f"{hit} Station", ST_STATION.format(STATIONS[hit])) if hit else None


def stations_in(text):
    """Station names followed by the word 'station', in the order they appear."""
    norm = " " + re.sub(r"[^a-z0-9 ]+", " ", (text or "").lower().replace("&", " and ")) + " "
    norm = " ".join(norm.split())
    found = []
    for key in sorted(_BY_NORM, key=len, reverse=True):
        for match in re.finditer(rf"(?<![a-z0-9]){re.escape(key)} station\b", norm):
            if not any(a <= match.start() < b for a, b, _ in found):
                found.append((match.start(), match.end(), key))
    names = []
    for _, _, key in sorted(found):
        hit = station(key)
        if hit and hit not in names:
            names.append(hit)
    return names


# Organizations and their own sites. Given to the model as hints and used to judge results.
AGENCIES = {
    "Sound Transit (Link light rail, Sounder trains, ST Express buses, station lifts)": "soundtransit.org",
    "King County Metro (buses, Access paratransit, water taxi)": "kingcounty.gov",
    "City of Seattle / SDOT (sidewalks, streetcar, curb ramps, street closures)": "seattle.gov",
    "Seattle Center (campus, Monorail station at Seattle Center)": "seattlecenter.com",
    "Seattle Center Monorail": "seattlemonorail.com",
    "Washington State Ferries / WSDOT": "wsdot.wa.gov",
    "Port of Seattle (Sea-Tac Airport)": "portseattle.org",
    "Bellevue city": "bellevuewa.gov",
    "University of Washington": "washington.edu",
}
VENUES = {
    "Seattle Art Museum": "seattleartmuseum.org", "T-Mobile Park / Mariners": "mlb.com",
    "Lumen Field": "lumenfield.com", "Seahawks": "seahawks.com", "Sounders FC": "soundersfc.com",
    "Climate Pledge Arena": "climatepledgearena.com", "Husky Stadium / UW Athletics": "gohuskies.com",
    "Museum of Flight": "museumofflight.org", "Space Needle": "spaceneedle.com",
    "Chihuly Garden and Glass": "chihulygardenandglass.com", "MoPOP": "mopop.org",
    "Pike Place Market": "pikeplacemarket.org", "Seattle Aquarium": "seattleaquarium.org",
    "Woodland Park Zoo": "zoo.org", "Paramount / Moore / Neptune theaters": "stgpresents.org",
    "Benaroya Hall / Seattle Symphony": "seattlesymphony.org", "Seattle Public Library": "spl.org",
    "Wing Luke Museum": "wingluke.org", "Museum of History & Industry": "mohai.org",
    "Pacific Science Center": "pacificsciencecenter.org", "Burke Museum": "burkemuseum.org",
    "Seattle Waterfront Park": "waterfrontparkseattle.org", "Harborview / UW Medicine": "uwmedicine.org",
    "Bellevue Arts Museum": "bellevuearts.org", "Kraken": "nhl.com",
}
OFFICIAL = {"soundtransit.org", "kingcounty.gov", "seattle.gov", "wsdot.wa.gov", "wsdot.com",
            "portseattle.org", "seattlecenter.com", "seattlemonorail.com", "washington.edu",
            "bellevuewa.gov", "redmond.gov", "tacoma.gov", "piercetransit.org",
            "communitytransit.org", "commtrans.org", "wa.gov", *VENUES.values()}
# Never official, whatever they say: aggregators, blogs, maps, reviews, social, travel guides.
BLOCKED = ["tripadvisor.com", "yelp.com", "google.com", "maps.apple.com", "wikipedia.org",
           "reddit.com", "facebook.com", "instagram.com", "x.com", "twitter.com", "youtube.com",
           "tiktok.com", "pinterest.com", "timeout.com", "thrillist.com", "theinfatuation.com",
           "expedia.com", "booking.com", "viator.com", "getyourguide.com", "wanderlog.com",
           "moovitapp.com", "rome2rio.com", "transitapp.com", "visitseattle.org", "seattle.eater.com",
           "seattlemet.com", "thestranger.com", "seattletimes.com", "komonews.com", "king5.com",
           "kiro7.com", "mynorthwest.com", "seattlepi.com", "wheeltheworld.com", "seattleattractions.com",
           "eventbrite.com", "ticketmaster.com", "stubhub.com", "seatgeek.com", "vividseats.com",
           "seattlesouthside.com", "medium.com", "substack.com", "quora.com", "foursquare.com",
           "lonelyplanet.com", "fodors.com", "frommers.com", "travelandleisure.com", "cntraveler.com",
           "seattlerefined.com", "parentmap.com", "do206.com", "allevents.in", "mapquest.com",
           "waze.com", "uber.com", "lyft.com", "airbnb.com", "hotels.com", "kayak.com"]
REGION = re.compile(r"\b(seattle|bellevue|redmond|tacoma|everett|lynnwood|shoreline|tukwila|sea-?tac|"
                    r"kirkland|renton|federal way|kent|auburn|burien|issaquah|mercer island|edmonds|"
                    r"bothell|puyallup|lakewood|king county|puget sound|capitol hill|ballard|fremont|"
                    r"northgate|sodo|belltown|queen anne|university district|u district)\b", re.I)


def host(url):
    name = (urlsplit(url).hostname or "").lower()
    return name[4:] if name.startswith("www.") else name


def matches(name, domain):
    domain = domain.lower().strip().removeprefix("www.").split("/")[0]
    return bool(domain) and (name == domain or name.endswith("." + domain))


def blocked(url):
    name = host(url)
    return any(matches(name, d) for d in BLOCKED)


def official(url, extra=()):
    """True for public agencies and the organizations' own sites."""
    name = host(url)
    if not name or blocked(url):
        return False
    if name.endswith((".gov", ".wa.us")) or ".gov." in name:
        return True
    return any(matches(name, d) for d in (*OFFICIAL, *extra) if d)


def same_page(url):
    parts = urlsplit(url)
    return (host(url), parts.path.rstrip("/").lower(), parts.query)


def hints():
    """Compact text for the model: who runs what."""
    agencies = "; ".join(f"{k}: {v}" for k, v in AGENCIES.items())
    venues = "; ".join(f"{k}: {v}" for k, v in VENUES.items())
    stations = ", ".join(STATIONS)
    return (f"Agencies and their sites: {agencies}. Venues and their sites: {venues}. "
            f"Sound Transit station names: {stations}.")
