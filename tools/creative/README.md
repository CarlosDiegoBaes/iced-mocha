# creative tools

Run from your product workspace; point at the iced mocha checkout if it is elsewhere. These scripts use Python 3.10+ and isolated optional environments. They do not automatically grant paid access, set up an account, or install unknown MCP servers.

## Discover and install

```sh
python tools/creative/discover_tools.py --list-mcp
python tools/creative/install_tools.py huggingface blender canva
python tools/creative/install_tools.py huggingface blender --apply
```

The last command authorizes known package downloads from PyPI, never global installs. Direct packages are version pinned; transitives are resolved by pip (not a fully hashed lock). Blender prefers a working local executable; use `--force-bpy` after a failed CLI render to install the official bpy wheel in a separate Python 3.11 environment. Download size can be hundreds of MB. If Python 3.11 or the wheel/platform is unavailable, install official Blender or ask for approval to install the necessary system prerequisite. All install failures remain failures; never substitute procedural pictures of people/food.

Canva and other native MCP services require the agent's actual configured connection. Discover the active tools and their capabilities (the optional CLI list may not include every in-session tool). Use the official Canva connector/OAuth flow; if it is not connected, offer setup and ask only for account authorization. Do not invent a connector, authenticate without permission, or log credentials. See [Canva image generation](https://www.canva.dev/docs/apps/mcp/tools/generate-image/), [Blender command-line rendering](https://docs.blender.org/manual/en/latest/advanced/command_line/render.html), [Hugging Face inference](https://huggingface.co/docs/huggingface_hub/en/package_reference/inference_client). No universal API for all MCP providers is assumed.

## Test real output

```sh
python tools/creative/test_tools.py --require blender
python tools/creative/test_tools.py --hf-model OWNER/MODEL --hf-provider auto --allow-remote --license-confirmed --require huggingface
python tools/creative/test_tools.py --external canva path/to/export.png JOB_ID --require canva
```

Use an actual verified model ID and provider, with a compatible task, checked model card/license and estimated pricing. Set HF_TOKEN securely in the invoking environment (not in project files or command arguments). Remote requests can cost money; both flags are explicit assertions of prior authorization and rights review, not billing enforcement. Without metering, do not claim a hard cap. Never ask for secrets in a transcript. The HF SDK is installed locally only; model inference is remote. For native tools, run a genuine generation call, poll until complete, export PNG, and attach non-secret provider job evidence; the external recorder verifies file integrity, not the truth of a caller's claim. Use unique names for each provider. The agent must test *each* available image generator, including other connected services, not merely one successful Blender render. Unavailable/unauthorized tools are not passed. Use `--require` for each essential provider; zero valid output returns nonzero.

All probe results live in timestamped `.mocha/creative/probes/` directories. A real Blender smoke-test image proves rendering works, not that a photo looks good. Verify image-model capabilities separately when the brief requires realism.

## Image quality gate

Follow [the image gate](IMAGE-GATE.md). Image models are the default for representational images; compare actual outputs from suitable available models, not just capabilities. The supplied evidence-checker blocks missing candidate/reference assets or invalid receipts; only independent visual judgment can approve quality. Run it before production and again before release.

## Generate

```sh
python tools/creative/generate_assets.py huggingface --model OWNER/MODEL --task text-to-image --prompt "original product campaign, soft directional light" --output assets/campaign.png --allow-remote --license-confirmed
python tools/creative/generate_assets.py huggingface --model OWNER/MODEL --task image-to-image --reference assets/campaign.png --prompt "same light and lens, new composition" --output assets/variant.png --allow-remote --license-confirmed
python tools/creative/generate_assets.py blender --scene assets/product.blend --output assets/product.png
python tools/creative/generate_assets.py record-external --source path/to/export.png --output assets/canva.png --provider canva --job JOB_ID
```

HF tasks also include text-to-video and image-to-video, output as MP4; FFmpeg/ffprobe must be installed to validate and remove audio. Reference images must be original or authorized. Use only approved local Blender scenes (autoexec off) in an isolated workspace. PNG/MP4 outputs are checked before publication and receive adjacent JSON metadata; no overwriting. Receipts are not proof of aesthetic quality or commercial rights. Inspect real pixels, compare 3–4 alternatives for important assets, document licensing, style and independent selection in ASSETS.md. Label synthetic cosmetics swatches, people and other realistic visuals so no one mistakes them for actual product or customer evidence.

Keep .mocha/creative/envs and credentials out of Git. Do not publish proprietary source images or sensitive provider responses.

## Tests

```sh
python -m unittest discover -s tests -v
```

Unit tests cover mocked inference, installation plans, credentials, file validation and failures; actual provider checks are separate. No live Hugging Face or Canva access is implied by a passing unit suite.
