# Task: backend-r4 (translations: labels and punctuation)
Read `tasks/_common.md`, `app/server/translate.py`, its tests, and `tasks/notes/backend-r2.md` first.

You may write: `app/server/translate.py`, its tests under `app/server/tests/`, `tasks/notes/backend-r4.md`. Small and safe.

Seen in the browser on the Simplified Chinese card: commas are half-width ASCII (",") inside Chinese sentences, and the labels on the card stay English ("Stadium staff", "No one", "Call station help" is translated but the owner names are not).

1. Punctuation: the prompt asks for the target language's own punctuation and spacing (full-width ，。？！ in Chinese and Japanese, no space between Chinese characters and Latin words is acceptable, Arabic comma and question mark in Arabic, French spacing before ? and !). Do not "fix" punctuation in code except one safe step for zh-Hans, zh-Hant and ja: an ASCII comma, question mark, exclamation mark, colon or semicolon that directly follows a CJK character becomes its full-width form (never inside phone numbers, Latin words, or quoted English).
2. Labels: the translation result gains `labels`: an object with the translated short labels the card and script screens show: every owner label of the case (`owners.<key>.label`, keyed by owner key, with organisation names such as "Sound Transit" kept as written and the role word translated: "Sound Transit staff" -> "Sound Transit 工作人员"), plus fixed interface labels keyed `callNow` ("Call now"), `writeAnswer` ("Write the answer"), `whatToSay` ("What to say on the phone"), `fictional` ("The travelers are fictional."), `noOne` ("No one"), `machine` ("Translated by Claude. Official wording stays in English. No native speaker has reviewed this translation."). They are translated in the same single Claude call as the texts (append them to the list; keep the one-output-per-input check). A saved translation without `labels` counts as stale and is redone.
3. Keep every protection that exists (phone numbers, place names, quoted official wording kept in English with its translation after it).
4. Tests with a mocked Claude for labels, the CJK punctuation step (including a phone number and a quoted English phrase that must not change) and staleness; `cd app && .venv/bin/python -m pytest -q` stays green (57 pass now).

Done means: tests pass; notes show the new response shape.
