"""Narration with Chatterbox (Resemble AI, MIT licence; runs on CPU). Several takes per phrase -> takes/NN_S.wav
usage: make_voice.py <part> <parts>"""
import os, sys, torch, torchaudio as ta
HERE = os.path.dirname(os.path.abspath(__file__))
PHRASES = [  # (text, exaggeration, cfg)
 ("Why is he telling a man to cut the only rope holding him up?", 0.65, 0.4),
 ("It's 1854, in New York, and Elisha Otis sells elevators.", 0.5, 0.45),
 ("Well, he tries to. Nobody wants to ride one.", 0.55, 0.45),
 ("Because ropes snap. And when the rope goes, everything goes.", 0.65, 0.4),
 ("Otis swears his is different. But every buyer asks the same thing.", 0.5, 0.45),
 ("And if the rope breaks?", 0.85, 0.35),
 ("So he stops explaining.", 0.5, 0.4),
 ("At the Crystal Palace, in front of a huge crowd, he climbs on with his barrels and crates, and goes up.", 0.55, 0.45),
 ("High above everyone, he looks at the man with the blade, and says:", 0.6, 0.4),
 ("Cut it!", 1.0, 0.35),
 ("The rope snaps! The crowd screams! And the platform drops...", 0.85, 0.4),
 ("a few inches.", 0.5, 0.4),
 ("All safe, gentlemen. All safe.", 0.7, 0.4),
 ("See, the rope wasn't just lifting him. It was holding the brake open.", 0.6, 0.4),
 ("Its pull keeps a big wagon spring bent. Cut the rope, the spring snaps flat, and jams two iron hooks into the teeth on the rails.", 0.6, 0.45),
 ("So the very thing everyone was afraid of, is what stops the fall.", 0.55, 0.4),
 ("Three years later, a five-story shop on Broadway puts in his first passenger elevator.", 0.5, 0.45),
 ("And the top floor, where servants slept because nobody else wanted the stairs?", 0.55, 0.45),
 ("That became the penthouse.", 0.55, 0.4),
 ("And if the rope breaks?", 0.8, 0.35),
 ("Then you stop.", 0.5, 0.4),
]
if __name__ == "__main__":
    from chatterbox.tts import ChatterboxTTS
    part, parts = int(sys.argv[1]), int(sys.argv[2])
    torch.set_num_threads(2)
    m = ChatterboxTTS.from_pretrained("cpu")
    for s in range(3):
        for i, (t, ex, cfg) in enumerate(PHRASES):
            if i % parts != part: continue
            torch.manual_seed(100 * s + i)
            w = m.generate(t, exaggeration=ex, cfg_weight=cfg, temperature=.75)
            ta.save(f"{HERE}/takes/{i:02d}_{s}.wav", w, m.sr)
            print(i, s, w.shape[1] / m.sr, flush=True)
