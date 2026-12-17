import unittest

from server.replan import verified_value


class RouteChecks(unittest.TestCase):
    def test_correct_line_order_and_corroboration(self):
        schedule = "S Line trains depart King Street Station approximately 10, 20 and 30 minutes after the game ends."
        other = schedule.replace("S Line", "N Line")
        page = other + " " + schedule
        self.assertEqual(verified_value("st-gameday", schedule, page, page), [10, 20, 30])
        original = schedule.replace("30", "45")
        for invalid in (other, "", original, original + " " + schedule, schedule.replace("30", "15"),
                        schedule.replace("30", "180"), schedule.replace("after", "before")):
            self.assertIsNone(verified_value("st-gameday", schedule, page, invalid))
            self.assertIsNone(verified_value("st-gameday", schedule, invalid, page))
        self.assertIsNone(verified_value("st-gameday", other, page, page))

    def test_station_and_direction_must_match_both_copies(self):
        outage = "SeaTac/Airport Station - South elevator is out of service."
        restored = "SeaTac/Airport Station - South elevator is back in service."
        for quote, status in [(outage, False), (restored, True)]:
            self.assertIs(verified_value("st-seatac-lift", quote, quote, quote), status)
        for text in ("", None, "No alerts", restored, restored + " " + outage,
                     outage.replace("South", "North"), outage.replace("SeaTac/Airport", "Other"),
                     outage.replace("is out", "will be out")):
            self.assertIsNone(verified_value("st-seatac-lift", outage, text, outage))
            self.assertIsNone(verified_value("st-seatac-lift", outage, outage, text))
