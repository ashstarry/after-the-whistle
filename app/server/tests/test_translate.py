import json
from unittest.mock import AsyncMock

import pytest

from server import claude, config

URL = "/api/cases/test/translate?lang="


def mock_translation(monkeypatch, answers):
    def respond(model, name, fields, system, data, budget):
        return {"texts": [answers.get(text, text) for text in data["texts"]]}

    report = AsyncMock(side_effect=respond)
    monkeypatch.setattr(claude, "report", report)
    return report


def test_labels_share_one_call_with_card_and_script(site, monkeypatch):
    site.trip["owners"] = {
        "host": {"label": "Stadium staff", "kind": "host"},
        "rail": {"label": "Sound Transit staff", "kind": "transit"},
        "none": {"label": "No one", "kind": "none"},
    }
    config.save_json(site.path, site.trip)
    report = mock_translation(monkeypatch, {
        "Call for help.": "致电求助。",
        "How long?": "需要多久?",
        "Stadium staff": "体育场工作人员",
        "Sound Transit staff": "Sound Transit 工作人员",
        "No one": "无人负责",
        "Call now": "立即拨打",
        "Write the answer": "记下答复",
        "What to say on the phone": "打电话时怎么说",
        "Read the script": "朗读通话稿",
        "Print the script": "打印通话稿",
        "min": "分钟",
        "The travelers are fictional.": "旅客为虚构人物。",
        "Translated by Claude. Official wording stays in English. "
        "No native speaker has reviewed this translation.": "由 Claude 翻译,官方原文保留英文。未经母语者审核。",
    })
    data = site.client.get(URL + "zh-Hans").json()
    assert data["machine"] is True
    assert "help2" not in data
    assert data["card"]["steps"] == [{"owner": "host", "text": "致电求助。"}]
    assert data["script"]["asks"] == [{"q": "需要多久？", "dial": "wait"}]
    assert data["labels"] == {
        "host": "体育场工作人员", "rail": "Sound Transit 工作人员", "none": "无人负责",
        "callNow": "立即拨打", "writeAnswer": "记下答复", "whatToSay": "打电话时怎么说",
        "readScript": "朗读通话稿", "printScript": "打印通话稿", "min": "分钟",
        "fictional": "旅客为虚构人物。", "noOne": "无人负责",
        "machine": "由 Claude 翻译，官方原文保留英文。未经母语者审核。",
    }
    report.assert_awaited_once()
    _, name, fields, _, payload, _ = report.await_args.args
    assert name == "translate_trip" and payload["texts"].count("No one") == 1
    assert fields["texts"]["minItems"] == fields["texts"]["maxItems"] == len(payload["texts"])


@pytest.mark.parametrize("trip, index", [
    ("airport", 0), ("clinic", 1), ("dimsum", 1), ("encore", 1),
    ("ferry", 1), ("market", 1), ("show", 0), ("whistle", None),
])
def test_second_help_matches_card_contact(site, monkeypatch, trip, index):
    case = json.loads((config.APP / "data/cases" / trip / "case.json").read_text())
    config.save_json(site.path, {**case, "id": "test"})
    source = case["before"][index]["title"] if index is not None else None
    translated = f"ES {source}"
    if trip == "ferry":
        translated = "Llame o envíe un mensaje a Sound Transit Security al 206-398-5268."
    report = mock_translation(monkeypatch, {source: translated} if source else {})
    data = site.client.get(URL + "es").json()
    if source:
        assert data["help2"] == translated
        assert report.await_args.args[4]["texts"].count(source) == 1
    else:
        assert "help2" not in data
    assert site.client.get(URL + "es").json() == data
    report.assert_awaited_once()


@pytest.mark.parametrize("missing", ["Sound Transit Security", "206-398-5268"])
def test_second_help_protects_contact(site, monkeypatch, missing):
    source = "Call or text Sound Transit Security at 206-398-5268."
    site.trip["before"] = [{"title": source, "tel": "+12063985268"}]
    config.save_json(site.path, site.trip)
    mock_translation(monkeypatch, {source: source.replace(missing, "")})
    assert site.client.get(URL + "es").status_code == 502
    assert not (site.path.parent / "i18n/es.json").exists()


@pytest.mark.parametrize("missing", ["readScript", "printScript", "min", "help2"])
def test_incomplete_saved_translation_is_stale_even_offline(site, monkeypatch, missing):
    site.trip["before"] = [{"title": "Call or text Sound Transit Security at 206-398-5268.",
                            "tel": "+12063985268"}]
    config.save_json(site.path, site.trip)
    path = site.path.parent / "i18n/es.json"
    expected = site.client.get(URL + "es").json()
    stale = json.loads(path.read_text())
    section = stale if missing == "help2" else stale["labels"]
    del section[missing]
    config.save_json(path, stale)
    with monkeypatch.context() as patch:
        patch.delenv("ANTHROPIC_API_KEY")
        assert site.client.get(URL + "es").status_code == 503
    assert site.client.get(URL + "es").json() == expected
    assert json.loads(path.read_text()) == expected
    assert site.client.get(URL + "es").json() == expected
    assert len(site.calls) == 2


@pytest.mark.parametrize("lang", ["zh-Hans", "zh-Hant", "ja", "fr", "ar"])
def test_only_adjacent_cjk_marks_change(site, monkeypatch, lang):
    source = 'Call 206-555-0100. “Lift closed, use exit B!” "Exit 東, level 2"'
    site.trip["script"]["say"] = source
    config.save_json(site.path, site.trip)
    prefix = "到站,等候;好吗?好!电话:ここ,バス?"
    suffix = '206-555-0100, Test Station: OK? 站 ,站. “Lift closed, use exit B!”（请走B出口） "Exit 東, level 2"'
    mock_translation(monkeypatch, {source: prefix + suffix})
    data = site.client.get(URL + lang).json()
    if lang in {"zh-Hans", "zh-Hant", "ja"}:
        prefix = "到站，等候；好吗？好！电话：ここ，バス？"
        # Chinese and Japanese text also gets one space where it meets Latin letters, outside protected spans.
        suffix = suffix.replace("请走B出口", "请走 B 出口")
    assert data["script"]["say"] == prefix + suffix
    assert data["card"]["help"]["tel"] == "206-555-0100"


def test_cached_translation_without_labels_is_replaced_once(site):
    path = site.path.parent / "i18n/es.json"
    config.save_json(path, {"lang": "es", "machine": True, "card": {}, "script": {}})
    data = site.client.get(URL + "es").json()
    assert data["labels"]["callNow"] == "Llame now"
    assert json.loads(path.read_text()) == data
    assert site.client.get(URL + "es").json() == data
    assert len(site.calls) == 1


def test_missing_label_output_is_rejected(site, monkeypatch):
    async def incomplete(model, name, fields, system, data, budget):
        return {"texts": data["texts"][:-1]}

    monkeypatch.setattr(claude, "report", incomplete)
    assert site.client.get(URL + "ja").status_code == 502
    assert not (site.path.parent / "i18n/ja.json").exists()


@pytest.mark.parametrize("missing", ["Test Station", "Lift closed", "206-555-0100"])
def test_missing_protected_wording_is_rejected(site, monkeypatch, missing):
    source = "Test Station says “Lift closed”. Call 206-555-0100."
    site.trip["script"]["say"] = source
    config.save_json(site.path, site.trip)
    mock_translation(monkeypatch, {source: source.replace(missing, "")})
    assert site.client.get(URL + "ja").status_code == 502
    assert not (site.path.parent / "i18n/ja.json").exists()
