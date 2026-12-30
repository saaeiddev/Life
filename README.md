# Life

**Echoes of the Unseen** · A third-person psychological science-fiction adventure by Amir Saeid Dehghan.

[Play Life in your browser](https://saaeiddev.github.io/Life/)

![Aren Vale and the memory of a family](assets/remember.webp)

Six months after a failed LUCIDA experiment, Aren Vale hears his missing sister in the brain activity of a patient. Enter five linked minds, move between memory, dream and idea, and decide what to do with the pain the Curator has been hiding.

## Playing

Choose **New Game**, then **Enter the ward**. Walk to the left console below the gold paper crane. When the prompt appears, press **E**. The first dive starts at the large ring after the two transmissions. The journal keeps your clues. Each Idea world has a separate challenge before its timeline can be reconstructed. Look for pale blue traces in Echo Vision for optional memories.

| Action | Keyboard and mouse | Standard controller |
| --- | --- | --- |
| Move / run | WASD / hold Shift | Left stick / LB |
| Look | Drag mouse or use arrow keys | Right stick |
| Interact / advance | E or Enter in dialogue | A |
| Echo Vision | Q | Y |
| Memory Resonance | F | X |
| Lucid Shift | R | RB |
| Sneak | Hold C | Hold left stick button |
| Journal / pause | Tab / Esc | View / Menu |
| Navigate choices | Arrows / Enter | D-pad / A |

Touch controls appear on coarse-pointer devices. Play in landscape. Use Settings → Graphics → Performance for a lighter render. The score starts on interaction. Continue uses the autosave. For a separate checkpoint use Pause → Save Game and Pause → Load Game. Progress stays in this browser on this origin.

## The five minds

1. **The House That Forgot** — A pianist and a missing part of a duet.
2. **The City Above the Clouds** — The price of a perfect skyline.
3. **The Drowned Station** — A rescue pilot’s unreliable recording.
4. **The Carnival of Borrowed Faces** — A performer and a double that listens.
5. **The White Cathedral** — A scientist, the Quiet, and the decision that joined five people.

This is a compact, stylized WebGL 2 interpretation. Dialogue is written, with ambient subtitles. Local procedural generation varies scene details, optional recollections and responses. If an on-device browser language model is already available it can enrich optional descriptions. No model download, key, backend or external API is required. Story facts and puzzle states are deterministic.

## اجرای بازی

در نقش آرن وِیل وارد ذهن پنج بیمار شوید، سرنخ‌های خاطره را در رؤیا به کار ببرید و دربارهٔ سرنوشت آن‌ها تصمیم بگیرید. بازی به زبان انگلیسی است. برای شروع، گزینهٔ **New Game** و سپس **Enter the ward** را انتخاب کنید. با کلیدهای WASD به کنسول سمت چپ نزدیک شوید و وقتی علامت تعامل ظاهر شد E را بزنید. با Tab دفترچهٔ خاطرات و با Esc منوی توقف باز می‌شود. بازی در همین مرورگر ذخیره می‌شود.

## Development

Serve the repository root over HTTP, for example with `python3 -m http.server 8000`, then open [localhost](http://localhost:8000). No build step. Assets and dependencies use relative paths. Direct file URLs are unsuitable for ES modules.

- `life.js` handles input, camera, narrative, transitions, saves and UI.
- `journey.js` handles objectives, interactions, progression and collision.
- `archive.js` holds case data and the optional generation layer.
- `ideas.js` contains the five environmental challenges and their interactive models.
- `world.js` and `sculpt.js` build and animate the environments and cast.
- `sound.js` mixes the four movements of the original score and interactive effects.
- `vendor.js` bundles Three.js r180, Reflector and mergeGeometries. See [third-party notices](NOTICES.txt).

Original concept, direction and supplied visual references by Amir Saeid Dehghan. Created with OpenAI Codex and OpenAI Sound.
