"""Writes lines.json (the script) for "What if you could choose your speed every morning?".

N = the Narrator (the curly-haired host, who is also "you" in the story).
C = a character line; fx is a tape-speed factor (0.5 = slowed down and deep, 2 = chipmunk).
"""
import json, os

N = lambda shot, text, pause=0.45: {"shot": shot, "text": text, "pause": pause}
C = lambda shot, id, voice, text, pause=0.4, fx=1.0: {"shot": shot, "id": id, "voice": voice, "lang": "en-us", "text": text, "en": "", "pause": pause, "fx": fx}

L = [
 # ---------------------------------------------------------------- hook
 N("hook", "This glass of milk is falling. Right now. At full speed.", 0.5),
 N("hook2", "It just doesn't look like it... because today, I'm moving a hundred times faster than everything else on Earth.", 0.4),
 N("hook3", "Which means I've got about forty-five seconds before it hits the floor. Plenty of time.", 0.7),
 N("hook4", "Every morning, I get to choose my speed. Twice as fast. Half as slow. Or a hundred times faster than normal life.", 0.35),
 N("hook4", "Sounds like a superpower, right? It is. Until it almost ruins my whole life.", 0.6),
 N("title", "So... what if you could choose your speed every morning?", 1.0),
 # ---------------------------------------------------------------- the dial
 N("dial1", "It started on a Monday. I woke up, and next to my alarm clock, there was this. A dial. No box. No instructions. Just a sticky note.", 0.35),
 N("dial2", "It said: choose your speed. Resets at midnight.", 0.6),
 N("rules", "I figured out the rules pretty fast. Rule one: the dial changes my speed, not the world's. Rule two: whatever I pick, I'm stuck with it until midnight. And rule three: nobody else can see the dial. Just me.", 0.35),
 N("rules2", "So on day one, I start small.", 0.6),
 # ---------------------------------------------------------------- monday 2x
 N("mon1", "Two times speed.", 0.4),
 N("mon1b", "Instantly, everything feels... lazy. My alarm clock goes off, but it sounds like this.", 1.6),
 N("mon2", "I brush my teeth in one minute. I shower in three. I'm dressed, packed, and eating breakfast before my alarm even finishes ringing.", 0.5),
 N("mon3", "Then Mom walks in.", 0.2),
 C("mon3", "mom1", "af_heart", "Good morning, sweetie!", 0.3, 0.5),
 N("mon3", "To me, everyone sounds like they're talking underwater. And to her, I sound like this.", 0.2),
 C("mon3", "you1", "am_fenrir", "Morning, Mom! Love you, bye!", 0.6, 2.0),
 N("mon4", "And here's the cool part. My brain isn't just moving faster. It's thinking faster too. And some animals live like this every single day.", 0.3),
 N("mon4b", "A housefly sees the world about four times slower than you do. That's why it's so hard to swat. To a fly, your hand is moving in slow motion.", 0.6),
 N("mon5", "At school, tests are easy. I get twice as much time to think as everyone else.", 0.4),
 N("mon6", "And dodgeball? I'm untouchable. Every ball looks like a balloon drifting through the air.", 0.6),
 N("mon6b", "Even my reflexes are faster. When my friend Leo knocks his juice off the lunch table, I catch it before it hits the floor. Everyone thinks I'm a ninja.", 0.6),
 N("mon7", "But by ten o'clock, I'm starving. Moving twice as fast means burning energy twice as fast. I eat breakfast. Second breakfast. Lunch. Second lunch. A snack. And a snack for the snack.", 0.6),
 N("mon8", "And here's something nobody tells you. If I lived at two times every single day, I'd also get older twice as fast. Every day for you would be two days for me.", 0.35),
 N("mon8", "Monday was fun. But it was a lot.", 0.7),
 # ---------------------------------------------------------------- tuesday 0.5x
 N("tue1", "So on Tuesday, I try the other direction. Half speed.", 0.3),
 N("tue1b", "Now the whole world is on fast-forward. People zip around me like they've had ten coffees.", 0.2),
 C("tue1b", "mom2", "af_heart", "Sweetie, you're going to miss the bus!", 0.3, 2.0),
 N("tue2", "And I do. Twice.", 0.7),
 N("tue3", "But here's the good part. Boring things are over in no time. A one-hour math class? To me, it feels like thirty minutes.", 0.5),
 N("tue4", "The bad part: so is everything else. In soccer, the ball is in the net before I've even turned around. Lunch break ends before I've unwrapped my sandwich.", 0.6),
 N("tue5", "And by the evening, I can barely remember the day. It just... went by.", 0.4),
 N("tue6", "Funny thing is, a lot of grown-ups say life starts to feel like this as they get older. Scientists think that's partly because when every day is the same, your brain stores fewer new memories. So looking back, the time seems to vanish.", 0.5),
 N("tue7", "So I decide: no more slow. On Wednesday, I go big.", 0.7),
 # ---------------------------------------------------------------- wednesday 10x
 N("wed1", "Ten times speed.", 0.4),
 N("wed1b", "The first thing I notice is the sound. Everything gets deep. Really deep. A bird starts singing outside my window... and it sounds like a whale.", 0.5),
 N("wed2", "That's because sound is just vibrations in the air. If I'm ten times faster, those vibrations feel ten times slower. And slower vibrations sound lower.", 0.6),
 N("wed3", "Then it starts raining. Except, for me, rain doesn't really fall anymore. A raindrop falls at about thirty kilometers an hour. At ten times speed, it drifts down like a snowflake.", 0.3),
 N("wed3b", "I walk to school between the drops. I arrive completely dry.", 0.6),
 N("wed4", "But walking at ten times speed means I'm moving at about fifty kilometers an hour. As fast as a car in the city. The wind in my face never stops.", 0.6),
 N("wed4b", "There are perks, though. Between two ticks of the classroom clock, I can finish a whole page of homework. By lunch, I've done the homework for the entire month.", 0.6),
 N("wed5", "I try to talk to my friend Maya.", 0.2),
 C("wed5", "you2", "am_fenrir", "Hey Maya! Guess what? I'm ten times faster today!", 0.3, 4.0),
 N("wed5", "To her, it sounds like a mosquito with hiccups.", 0.7),
 N("wed6", "And then the worst part hits me. At ten times speed, a six-hour school day lasts, for me, two and a half days. Every lesson feels like a week. And every recess, I'm alone, because everyone around me is basically a statue.", 0.4),
 N("wed7", "By Wednesday night, I've lived almost a whole week in one day. So on Thursday, I go slow. Really slow.", 0.7),
 # ---------------------------------------------------------------- thursday 0.01x
 N("thu1", "One hundredth speed.", 0.4),
 N("thu1b", "Now every second of mine is almost two minutes for everyone else. I brush my teeth, and when I look up... the morning is gone.", 0.5),
 N("thu2", "Outside, the city turns into a river of light. Cars are just streaks. People are ghosts. The sun crosses the whole sky in about seven minutes.", 0.5),
 N("thu2b", "The moon rises like a balloon. Clouds boil across the sky like milk in hot coffee.", 0.5),
 N("thu3", "The plant on my windowsill grows like it's dancing. An ice cream cone melts before I can take a second lick.", 0.5),
 N("thu4", "I bend down to tie my shoes. That takes about an hour. When I stand up, it's dark, and the stars are spinning over my head.", 0.3),
 N("thu4b", "For me, the entire day lasts about fourteen minutes. And it's the most beautiful thing I've ever seen.", 0.6),
 N("thu5", "Then midnight comes, the world slows down, and my phone buzzes. Forty-seven messages. Maya's soccer final. A pop quiz. Grandma called. Twice.", 0.4),
 N("thu5b", "I missed an entire day of my life... tying my shoes.", 0.6),
 N("thu6", "Which brings us to Friday. The day I turn it all the way up.", 0.8),
 # ---------------------------------------------------------------- friday 100x
 N("fri1", "One hundred times speed.", 0.4),
 N("fri1b", "And this is where we came in.", 0.6),
 N("fri2", "To me, the world has stopped. Birds hang in the sky. A water fountain looks like glass. A soccer ball floats in the air like a tiny planet.", 0.5),
 N("fri3", "And it's silent. Every sound is way too low for my ears. The whole world is a museum... and I'm the only visitor.", 0.6),
 N("fri4", "But physics doesn't care that I'm having fun. Walking at a hundred times speed means moving at about five hundred kilometers an hour. That's faster than a Formula One car. The air hits me like a wall. My hoodie flaps like a flag in a hurricane.", 0.3),
 N("fri4b", "So I learn to walk... very... slowly.", 0.7),
 N("fri4c", "And I learn something scarier. I toss a pebble, just a gentle toss. To me, it flies at a normal speed. But for the rest of the world, it's going about ten thousand kilometers an hour. Faster than a bullet. It goes straight through a parked car's window.", 0.4),
 N("fri4c", "At a hundred times speed, I'm not just fast. I'm dangerous.", 0.7),
 N("fri5", "Then I see it. A little kid, chasing a ball, stepping into the street. And a truck, coming around the corner.", 0.5),
 N("fri6", "I've got all the time in the world. I run over, and I almost push him... and then I stop. Because at a hundred times speed, even a gentle push would hit him like a truck.", 0.5),
 N("fri7", "So I lift him. Gently. One millimeter at a time. It takes me three whole hours. For everyone else, it takes less than two minutes.", 0.3),
 N("fri7b", "The kid never even knows I was there.", 0.7),
 N("fri8", "And then... I'm starving. Again. At a hundred times speed, one school day lasts, for me, about a month.", 0.3),
 N("fri8b", "I eat everything in the vending machine. I fall asleep on a bench. I wake up, and it's still ten fifteen.", 0.6),
 N("fri9", "I try yelling for help. My voice comes out so high and so fast, it's just a tiny chirp. The only one who notices is a dog.", 0.4),
 N("fri9b", "That's when I understand: the fastest speed is also the loneliest.", 0.8),
 N("fri10", "When midnight finally comes, the world starts moving again. The noise rushes back in. Cars. Birds. People laughing.", 0.3),
 N("fri10b", "And honestly? It's the best sound I've ever heard.", 0.8),
 # ---------------------------------------------------------------- saturday
 N("sat1", "On Saturday, it's Maya's birthday party. And I think I'm being smart. Two times speed. Twice the cake. Twice the fun.", 0.5),
 N("sat1b", "I blow out the candles on her cake before she even takes a breath. She is not thrilled.", 0.5),
 N("sat2", "Then everyone starts singing. I finish the whole song... before they finish the word happy.", 0.6),
 N("sat3", "Someone tells a joke, and by the punchline, I've been waiting so long, I forgot how it started. And in the group photo... I'm just a blur.", 0.6),
 N("sat4", "That's when it clicks. Being faster means you're always waiting for everyone. Being slower means everyone's always waiting for you.", 0.3),
 N("sat4", "Either way... you're alone.", 0.9),
 # ---------------------------------------------------------------- sunday 1x
 N("sun1", "So on Sunday morning, I do something I never expected. I set the dial... to one.", 0.6),
 N("sun2", "Normal speed. Same as everyone. Grandma tells the same story she always tells. Maya laughs at my terrible jokes. And for the first time all week, we're all laughing at the exact same time.", 0.6),
 N("sun3", "It turns out, the best thing about normal speed isn't the speed. It's that you're in it together.", 0.9),
 N("rank", "So here's my official ranking. Half speed: great for the dentist. Two times: perfect for tests, terrible for your stomach. Ten times: amazing in the rain, terrible for friendships. One hundredth: the best sunset of your life, and the worst way to lose a day. And a hundred times: you get to be a hero. A very lonely, very hungry hero.", 0.8),
 N("end1", "Of course... next Monday, the dial is still there. And I'm not going to lie. Monday mornings at two times speed? Still very tempting.", 0.7),
 N("outro", "So, what speed would you choose tomorrow morning? Tell me in the comments. And if you pick a hundred times faster... pack snacks.", 1.0),
]

if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    with open(os.path.join(here, "lines.json"), "w") as f:
        json.dump(L, f, indent=1, ensure_ascii=False)
    print(len(L), "lines", len({l["shot"] for l in L}), "shots", sum(len(l["text"].split()) for l in L), "words")
