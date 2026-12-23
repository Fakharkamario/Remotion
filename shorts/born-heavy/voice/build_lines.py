"""Writes lines.json (the script) for "What if you were born wearing a 1,000-pound weight?".

N = narrator (second person: "you" are the curly-haired Narrator character on screen).
C = a character line; fx is a tape-speed factor (1.25 = child).
"""
import json, os

N = lambda shot, text, pause=0.35: {"shot": shot, "text": text, "pause": pause}
C = lambda shot, id, voice, text, pause=0.35, fx=1.0: {"shot": shot, "id": id, "voice": voice, "lang": "en-us", "text": text, "en": "", "pause": pause, "fx": fx}
MOM, DAD, LEO, MAYA, GARY, DRV = "af_heart", "am_michael", "am_puck", "af_bella", "am_onyx", "am_eric"

L = [
 # ---------------------------------------------------------------- hook
 N("hook", "If you stand up right now... this bus falls off the bridge.", 0.5),
 N("hook2", "There are eleven kids inside. Half the bus is hanging over a river. And the only thing holding it up here... is you.", 0.3),
 N("hook2b", "Sitting on the back bumper. Eating a sandwich.", 0.6),
 N("hook3", "Because you weigh one thousand, one hundred and fifty pounds. One hundred and fifty of that is you. The other thousand... is this.", 0.6),
 N("hook4", "You were born wearing it. It doesn't come off. And for seventeen years, it has destroyed your beds, your bikes, and at least one swimming pool.", 0.35),
 N("hook5", "Today, it might save eleven lives. But to understand how you got here, we have to go back... to the worst day of one stork's career.", 0.6),
 N("title", "What if you were born wearing a thousand-pound weight?", 1.2),
 # ---------------------------------------------------------------- day one
 N("born1", "Day one. A stork usually carries about seven pounds. Today's package is one thousand and seven.", 0.4),
 N("born2", "He almost makes it.", 2.2),
 N("born3", "Your parents look down into the crater. And there you are. Seven pounds of baby... in a thousand pounds of solid iron.", 0.3),
 C("born3b", "mom1", MOM, "Aww! Look at that tiny nose!", 0.2),
 C("born3b", "dad1", DAD, "Honey. Look at that tiny... vest.", 0.6),
 N("born4", "The doctors try everything. They pull. They saw. They call in a guy named Gary, with a very big magnet.", 0.9),
 N("born4b", "Now they have two problems.", 0.7),
 N("born5", "How heavy is a thousand pounds? It's a grand piano. It's a horse. It's a grown-up polar bear, giving you a hug. That never ends.", 0.5),
 N("born6", "In real life, this would flatten a baby instantly. So let's give you exactly one superpower: you don't get squished.", 0.3),
 N("born6b", "Your floor, your furniture, and your friends... get no such deal.", 0.6),
 # ---------------------------------------------------------------- age one
 N("one1", "Age one.", 0.5),
 N("one2", "Other babies learn to crawl. You learn to plow.", 0.8),
 N("one3", "Your crib lasts four seconds. Your high chair lasts two. So your parents get you a new bed. It's a parking space.", 0.6),
 N("one4", "Then comes the big moment. Your very first step. Mom films it.", 0.2),
 C("one4", "mom2", MOM, "Come on, sweetie! Come to mommy!", 1.9),
 N("one5", "So does the earthquake center.", 0.7),
 N("one6", "Most living room floors are built to hold about forty pounds per square foot. You are a thousand pounds... on two very small feet.", 1.6),
 N("one7", "And that's how you discover the basement.", 0.7),
 # ---------------------------------------------------------------- age six
 N("six1", "Age six.", 0.5),
 N("six2", "First day of school. You are extremely good at some games. Musical chairs? You win. There are no more chairs.", 0.4),
 N("six2b", "The bouncy castle? For about one second, it's the bounciest castle in history. After that, it's a rug.", 0.7),
 N("six3", "Hide and seek is harder. Your footprints are deep enough to plant trees in.", 0.6),
 N("six4", "Then a kid named Leo invites you onto the seesaw. Leo is brave. Leo is kind. Leo is forty-five pounds.", 0.3),
 C("six4", "leo1", LEO, "This is gonna be so fun!", 1.7, 1.25),
 N("six5", "That's the last anyone sees of Leo... until Thursday.", 0.7),
 N("six6", "What you just did is called a lever. It's not only how heavy you are. It's how far you sit from the middle. Remember that. It's going to save some lives.", 0.6),
 N("six7", "And here's something weird. You don't punch through every sidewalk, because your weight is spread out across your shoes. With each step, you press on the ground about as hard as a car tire.", 0.3),
 N("six8", "A person in high heels actually presses harder than you do. Be more afraid of them.", 0.7),
 N("six9", "And on Thursday...", 1.0),
 C("six9", "leo2", LEO, "Again! Again!", 0.8, 1.25),
 # ---------------------------------------------------------------- age nine: the body
 N("nine1", "Age nine.", 0.5),
 N("nine2", "Something strange is happening inside you. Bones are alive. Load them up, and they build themselves thicker. Stop using them, and they shrink.", 0.4),
 N("nine3", "Tennis players grow thicker bones in the arm that swings the racket. Astronauts, floating around all day, can lose about one percent of their bone every month.", 0.4),
 N("nine4", "You've been wearing a grand piano since birth. Your bones look like this.", 0.9),
 N("nine4b", "The doctor looks at the X-ray. Then at you. Then he asks, very politely, if you swallowed an elephant.", 0.6),
 N("nine5", "And your muscles? The strongest people on Earth can lift about eleven hundred pounds off the floor. For about two seconds.", 0.3),
 N("nine5b", "You do that... to get the remote.", 0.7),
 N("nine6", "But all that lifting burns fuel. A thousand-pound horse needs around fifteen thousand calories a day. So do you. That's thirty cheeseburgers. Every. Single. Day.", 0.4),
 N("nine7", "The all-you-can-eat buffet has your photo on the wall. It's not a compliment.", 0.7),
 # ---------------------------------------------------------------- age eleven: pool
 N("pool1", "Age eleven.", 0.5),
 N("pool2", "Maya's pool party. You were told very clearly: do not get in the pool. But it's really, really hot.", 0.5),
 N("pool3", "You can't float. You can't swim. You sink like an anchor.", 0.4),
 N("pool4", "But then you discover something nobody else can do. Water keeps pushing them up. You? You can just take a walk along the bottom.", 0.7),
 N("pool5", "It's peaceful down here. You find some goggles. A sandal. Somebody's grandpa's teeth.", 0.6),
 N("pool6", "You should have stopped there. But then... you see the diving board.", 2.4),
 N("pool7", "The pool party is over. Mostly because the pool is over.", 0.7),
 # ---------------------------------------------------------------- age thirteen: low point
 N("teen1", "Age thirteen.", 0.6),
 N("teen2", "And suddenly, it's not that funny anymore.", 0.5),
 N("teen3", "A normal family car can carry about nine hundred pounds. Total. So when your family goes somewhere, they drive. And you walk behind.", 0.6),
 N("teen4", "The science club is upstairs. The school dance is upstairs. And the treehouse, with all your friends in it... is very upstairs.", 0.6),
 N("teen4b", "There is an elevator. Maximum load, one thousand pounds. So close. It beeps at you until you leave.", 0.8),
 N("teen5", "People stop inviting you. They're not mean about it. They just figure you'll say no.", 0.7),
 N("teen6", "So one night, you decide it's coming off. You pull. You push. You ask a tow truck.", 1.1),
 N("teen7", "The tow truck asks you to please stop.", 0.7),
 N("teen8", "You lie down in the crater you made, and look up at the Moon. Up there, a thousand pounds would only feel like a hundred and sixty-five. Up there... you could jump.", 1.8),
 N("teen9", "Then you hear footsteps. Light ones. It's Maya. She climbs down from the treehouse, and lies down in the crater, right next to you.", 0.3),
 C("teen9b", "maya1", MAYA, "It's a good crater.", 0.8, 1.06),
 N("teen10", "The next morning, the treehouse is on the ground. They moved it. All of it. For you.", 0.3),
 N("teen10b", "Technically, now it's just a house. It's the best house you've ever been in.", 0.8),
 # ---------------------------------------------------------------- age sixteen: power
 N("pow1", "Age sixteen.", 0.5),
 N("pow2", "You stop asking what the weight takes away. And you start asking what it's good for.", 0.4),
 N("pow3", "Football. The other team sends eleven players at you. Then the coach. Then the mascot. Together, they move you... zero inches.", 0.7),
 N("pow4", "A huge storm hits the town, and everybody has to hold on to something. That something is you.", 0.7),
 N("pow5", "You get a summer job as an anchor. An actual anchor. For a boat. The pay is fine. The view is mostly fish.", 0.6),
 N("pow5b", "And that year, the school dance is on the ground floor. Maya's idea. You do one single jump... and the whole room jumps with you. Everyone agrees it's the best dance ever.", 0.8),
 N("pow6", "And you learn one strange rule. If you and Leo jump off the same wall, you both fall at exactly the same speed. Gravity pulls harder on you, but you're also harder to move. It cancels out.", 0.5),
 N("pow7", "The only difference... is the landing.", 1.8),
 # ---------------------------------------------------------------- age seventeen: the bridge
 N("bus1", "Age seventeen. Friday afternoon. It's been raining all day. And you're walking home behind the school bus, like always.", 0.4),
 N("bus2", "The bridge is slick. The bus slides. It spins...", 2.0),
 N("bus3", "And it stops. Half on the bridge. Half on nothing.", 0.8),
 C("bus4", "drv1", DRV, "Nobody. Move.", 0.5),
 N("bus4", "Every time someone breathes, the front tips a little lower.", 0.6),
 N("bus4b", "Then a backpack slides down the aisle. Slowly. All the way to the front. And the whole bus leans after it.", 1.5),
 N("bus5", "And you realize... you've seen this before. It's a seesaw. And it's not about how heavy you are. It's about how far you sit from the middle.", 0.4),
 N("bus6", "So you run. You haven't really run since you were six. The bridge is not a fan.", 0.7),
 N("bus7", "You don't grab the bus. You don't pull it. You do the one thing you've always been the best at.", 0.5),
 N("bus8", "You sit down.", 2.4),
 N("bus9", "A thousand pounds, at the very back, as far from the middle as you can get. The bus stops tipping. And everybody starts breathing again.", 0.5),
 N("bus10", "One by one, eleven kids climb out the back door. Maya stops, and hands you half of her sandwich.", 0.2),
 C("bus10", "maya2", MAYA, "Don't get up.", 0.6, 1.0),
 N("bus11", "You were not planning to.", 0.7),
 N("bus12", "The driver gets out last. Everyone is safe. And then... you hear it.", 1.4),
 N("bus13", "The bridge could hold the bus. And the bridge could hold you. It was never built to hold both of you, on the same broken edge.", 2.2),
 # ---------------------------------------------------------------- the river
 N("riv1", "You fall at the same speed as anyone else.", 0.4),
 N("riv1b", "It's just the landing that's different.", 2.0),
 N("riv2", "You sink straight to the bottom of the river. But you've been at the bottom before. So you do what you always do. You walk.", 0.5),
 N("riv3", "Except this isn't a pool. It's mud. And every step pulls you deeper. Ankles. Knees. Then you can't take another step at all.", 0.5),
 N("riv4", "You have maybe one minute of air. And for the first time in your life... being strong isn't enough.", 0.8),
 N("riv4b", "Forty seconds. Thirty. You can see the light up there. You just can't reach it.", 0.9),
 N("riv5", "Then a rope drops through the water.", 0.7),
 N("riv6", "Up on the bank, Maya pulls as hard as she can. Nothing. Of course nothing. No normal person can lift a thousand pounds.", 0.4),
 N("riv7", "Then Leo grabs the rope. Then the driver. Then every kid from that bus. Then half the football team. And then, out of nowhere... Gary.", 0.2),
 C("riv7", "gary1", GARY, "I brought the magnet.", 0.8),
 N("riv8", "Here's the math. A thousand pounds, for one person, is impossible. For twenty people, it's fifty pounds each. That's a bag of dog food.", 0.5),
 N("riv9", "They pull. You move one inch. Then a foot. And then, somewhere inside the vest, you hear a sound you've never heard before.", 2.0),
 N("riv10", "Seventeen years, you've been pulling on it alone. It never needed someone stronger. It just needed... someone else.", 1.0),
 # ---------------------------------------------------------------- light
 N("free1", "You're standing on the riverbank. A hundred and fifty pounds. For the first time in your life, you are light.", 0.4),
 N("free2", "So you take one normal step.", 2.2),
 N("free3", "See, your legs have been moving more than a thousand pounds since you were one. And nobody told them they could stop. On paper, legs like that could throw you over a two-story house.", 0.6),
 N("free4", "You land on a roof. You close your eyes, and wait for the crash. And the roof... just holds you.", 1.5),
 N("free5", "The first week is a disaster. You pull off every door handle in the house. You sneeze yourself into a bush. And you give Leo one little high five.", 0.7),
 N("free6", "See you Thursday, Leo.", 0.8),
 N("free6b", "Then your mom asks for a hug. And you're so scared of squeezing too hard, you barely touch her. So she squeezes hard enough for both of you.", 0.9),
 N("free7", "But at night, you can't sleep. Astronauts who come home will sometimes let go of a cup, because they still expect it to float. You have the opposite problem. You keep bracing for a weight that isn't there.", 0.6),
 N("free8", "So you ask your friends for one more favor. You put the treehouse back. Up in the tree. And for the first time ever... you climb.", 0.9),
 # ---------------------------------------------------------------- the point
 N("end1", "And from up here, you can finally see it. Everyone you know was born wearing something. You just can't see theirs.", 0.4),
 N("end2", "Maya has been taking care of her little brother since she was eight. Leo is always the funny one, even on the days he's not okay. Your weight just happened to have the number printed on it.", 0.7),
 N("end3", "So if something in your life feels too heavy to carry alone... maybe it is. That's not weakness. That's just math. Find your twenty people. And hand them the rope.", 1.3),
 N("end4", "Oh, and the vest? They finally pulled it out of the river, and put it in the middle of the town park. Not because it looks nice there. That's just where they dropped it.", 0.8),
 N("outro", "So, would you wear a thousand pounds for seventeen years, if it made you this strong? Tell me in the comments. And Leo, if you're watching this from up there... it's Thursday.", 1.2),
]
if __name__ == "__main__":
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "lines.json")
    json.dump(L, open(out, "w"), indent=1, ensure_ascii=False)
    print(len(L), "lines", len({l["shot"] for l in L}), "shots", sum(len(l["text"].split()) for l in L), "words")
