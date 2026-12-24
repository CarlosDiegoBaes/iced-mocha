# the image gate

Images carry the product's identity. Default to real image-model output for hero images, editorial imagery, concept art, architecture, lifestyle, product campaigns and illustration, including stylized imagery. No SVG, canvas, CSS, Python drawing, rasterized vectors or procedural stand-ins for those slots. A working Blender smoke test is not an image generator. Authorized existing photography can be used when it is the right asset. Use precise 3D only for actual geometry, consistent views, interactive models or exact packaging/labels; make marketing and portfolio imagery with image models or authorized photography, or use authorized image editing on the exact render when appropriate. Icons, charts, technical drawings and genuinely functional graphics may use code. Do not force imagery into a product that doesn't need it.

## Find the best available model

Discover and actually test the connected image services and suitable models (including Hugging Face); consult their current model cards, capabilities, rights, costs and hardware. Install supported local tools or official integrations when authorized. Compare at least two suitable model/provider options when available using the same representative brief, intended crop and reference style. Save actual images and non-secret receipts. If only one works, record why and judge by the same standard; never claim it is best in the world. Do not choose a model because it is first, cheapest, already installed or easiest to call. Do not use an undisclosed or unsupported capability as evidence. If no suitable model works for an image-model slot, or all available outputs fail the standard, stop and ask for access or a design decision; no drawn fallback.

## Select with eyes, not prompts

- Collect at least two actual, relevant professional reference images per photographic/editorial/illustrative or precise-3D slot; save authorized PNG reference crops or screenshots and source URLs locally. References are for comparison, not copying or unauthorized image conditioning. A reference must be visible to the reviewer, not merely listed in a prompt.
- Freeze art direction: palette, light, lens, materials, framing, grain, subject and appropriate diversity of scenes. Generate 3–4 meaningfully distinct candidates for each main image; retain one or more candidates for supporting images. For main images, vary composition, perspective, environment or execution, not just the seed. Reuse the selected lead asset as an authorized style reference where suitable; don't make every scene the same shape.
- Give a fresh reviewer the actual candidate pixels and reference pixels side by side, without provider labels, at native scale and the intended desktop/mobile crop. Require individual written judgments of composition, material/light or deliberate illustration craft, believable geometry/anatomy, details/text, concept fit, crop and consistency. Reject plastic textures, uncanny people, broken geometry, nonsensical elements, random typography, flat lighting when inappropriate, repetitive scenes and generic stock-like composition.
- Pass only if the selected image scores at least 8/10 using the existing visual scale, no material defect remains, and the reviewer can explain with specific visible evidence why the selected image belongs beside the references. A high overall site score cannot waive an image failure. Report limitations rather than make a quality claim based on model reputation. If no candidate passes, regenerate, change the model or revise the creative direction within limits; otherwise stop.
- Use generated image disclosures honestly. No fictional buildings, swatches, customers or product claims presented as real. Preserve original candidate assets and receipts locally, optimize the approved asset for delivery and review the actual deployed crop.

## Blocking evidence check

Before production code, write `.mocha/IMAGE-GATE.json` covering every visual image slot (including functional graphics and repeated variants). Run:

```sh
python tools/creative/check_image_gate.py --workspace /path/to/product
```

When the iced mocha checkout is elsewhere, use its full script path. Nonzero exit blocks production. The checker verifies declared evidence and receipts, not image quality, source authenticity, or inventory completeness; the fresh reviewer must compare the actual pixels, verify provenance and audit every planned slot. No self-approval. Repeat the check and visual audit in taste-test; new/replaced images return to the gate. Save stdout in the run evidence.

Example structure (replace placeholders with real paths and actual reviewer/model IDs; all paths are relative to the product workspace):

```json
{
  "images": [
    {
      "slot": "homepage hero",
      "method": "image-model",
      "reason": "Original editorial architecture campaign",
      "main": true,
      "references": [
        {"url": "https://example.com/reference-one", "path": ".mocha/refs/one.png"},
        {"url": "https://example.com/reference-two", "path": ".mocha/refs/two.png"}
      ],
      "reviewer": "actual-fresh-agent-id",
      "review": ".mocha/reviews/hero.md",
      "approved": true,
      "candidates": [
        {"path": ".mocha/candidates/a.png", "receipt": ".mocha/candidates/a.png.json", "model": "actual-model-id"},
        {"path": ".mocha/candidates/b.png", "receipt": ".mocha/candidates/b.png.json", "model": "actual-model-id"},
        {"path": ".mocha/candidates/c.png", "receipt": ".mocha/candidates/c.png.json", "model": "actual-model-id"}
      ],
      "selected": ".mocha/candidates/b.png"
    }
  ]
}
```

Use the existing generate_assets.py receipts for generated candidates, including real exported native tool jobs. For native providers that do not disclose a model ID, record provider and job evidence and mark the model "undisclosed by provider". Do not invent a model. For `authorized-photo`, use raster source paths and candidate `rights` evidence instead of generation receipts. For `precise-3d`, require a specific reason for exact geometry/labels and production scene receipts; no diagnostic geometry. For `functional-graphic`, list slot, method, reason, and review file; the reviewer must verify that it is not a substitute for editorial/marketing imagery. A genuinely image-free product requires an empty `images` array, a `no_images_reason` and `inventory_review` file from a fresh reviewer. Unavailable evidence is failure, not approval.

Keep references and generation logs private where rights or credentials require it. No secret-bearing provider responses in Git.
