# creative toolchain verification

Python 3.12.16; Blender 4.3.2. All 14 unit tests passed (`python -m unittest discover -s tests -v`). The real Blender diagnostic initially failed because this build lacked denoising support; disabling denoising for the diagnostic fixed it. The final required Blender smoke check passed and its actual PNG is included. Rendering an approved local .blend scene separately also passed (128×128 PNG, SHA-256 87d80cf9edbd2de232b57fa650ce6dd92e1946284f1da7974048c5febd97b8b6).

Hugging Face inference was mocked in the unit suite; the live SDK install, remote models, and paid inference were not verified here (no HF token or authorized inference). Canva uses the connected native MCP tool and external artifact validation; live Canva generation was not tested. The initial all-unavailable/failed probe returned nonzero. These results are capability checks, not a visual quality evaluation.
