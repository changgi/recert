NODE := /workspace/.node/node-v22.23.5-linux-x64/bin/node

.PHONY: test e2e live audit check serve og dict i18n samples

test:
	$(NODE) --test tests/recert.test.js

e2e:
	python3 scripts/e2e_check.py --shots snapshots

live:
	python3 scripts/live_check.py

audit:
	bash scripts/audit_local.sh 8183 reports/d17

check:
	python3 harness/check.py --with-e2e

serve:
	python3 scripts/static_server.py . 8080

og:
	python3 scripts/make_og.py

samples:
	python3 scripts/make_samples.py

dict:
	python3 scripts/build_dict.py

i18n: dict
	python3 scripts/build_i18n.py data/i18n-ko-en.json i18n.js scripts/i18n.template.js
