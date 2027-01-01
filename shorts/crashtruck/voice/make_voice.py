"""Narration with Chatterbox (Resemble AI, MIT licence; runs on CPU). Several takes per phrase -> takes/NN_S.wav
usage: make_voice.py <part> <parts>"""
import os, sys, torch, torchaudio as ta
HERE = os.path.dirname(os.path.abspath(__file__))
PHRASES = [  # (text, exaggeration, cfg)
 ("You're literally paid to let cars crash into you.", .6, .4),
 ("And the hardest part of your job, is fighting the urge to move.", .55, .4),
 ("See, you park this massive truck in the middle of a highway, turn on a giant flashing arrow, and just sit there.", .55, .45),
 ("For hours, cars switch lanes and drive right past you.", .5, .45),
 ("But then, you notice a pair of headlights in your mirror, and they're getting closer.", .65, .4),
 ("You honk! You flash your lights! But the car isn't slowing down.", .8, .4),
 ("The driver's fast asleep.", .6, .4),
 ("Every instinct tells you to get out of the way, but you have to stay exactly where you are.", .65, .4),
 ("So you grip the steering wheel, press your head against the seat, and... BAM!", .85, .35),
 ("The car slams into your truck. But there's a giant metal cushion attached to the back, that crumples like an accordion, absorbing the impact instead of bringing the car to a sudden stop.", .6, .45),
 ("The driver climbs out, looks at your truck, and angrily asks:", .55, .45),
 ("Who the hell parks in the middle of a highway?!", 1.0, .35),
 ("You simply point ahead.", .5, .4),
 ("There are six workers repairing the road in the dark.", .5, .45),
 ("Their jackhammers are so loud, they wouldn't even hear a car coming.", .55, .45),
 ("And suddenly, the driver goes quiet.", .5, .4),
 ("Because if you'd moved your truck even a few seconds earlier, he would've crashed straight into all six of them.", .55, .4),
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
