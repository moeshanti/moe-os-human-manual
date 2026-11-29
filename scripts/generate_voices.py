#!/usr/bin/env python3
"""
Generates warm, natural neural human MP3 voiceovers for Moe (male) and Haloush (female)
using edge-tts (Microsoft Neural Voices: Andrew & Ava).
"""

import asyncio
import os
import edge_tts

OUT_DIR = "/Users/mohammadelshanti/MoeManual-Haloush-Fun/public/assets/voices"
MOE_VOICE = "en-US-AndrewNeural"
HALA_VOICE = "en-US-AvaNeural"

CLIPS = [
    # Welcome
    ("op_welcome", HALA_VOICE, "+4%", "Ooh, a 3D keyboard! Okay, let's see what happens!"),
    ("moe_welcome", MOE_VOICE, "+2%", "Hey Haloush! Welcome to your official Moe controller—just try not to hit Orange Shift plus White unless you want me overthinking all night!"),

    # Primary Keys
    ("op_blue", HALA_VOICE, "+4%", "Blue button! Make Moe laugh!"),
    ("moe_blue", MOE_VOICE, "+2%", "Ha ha! Now we're talking, Haloush! Zero wrong buttons pushed today."),

    ("op_white", HALA_VOICE, "+3%", "Just pressing White—keeping things nice and chill."),
    ("moe_white", MOE_VOICE, "+1%", "Nice and calm! Just keep your finger far away from Orange Shift while touching White!"),

    ("op_black_tap", HALA_VOICE, "+5%", "Oops! My finger slipped onto Black!"),
    ("moe_black_tap", MOE_VOICE, "+0%", "Fine. Please do not ask me if you pushed a wrong button right now!"),

    ("op_black_hold", HALA_VOICE, "+6%", "Whoa okay—bad button, bad button! Let me fix it!"),
    ("moe_black_hold", MOE_VOICE, "+3%", "Hey! You held the Black button! Do not ask me if I'm mad—bring coffee or cash in a uni favor right now!"),

    # Combos
    ("op_shift_white", HALA_VOICE, "+4%", "Wait... did I push a wrong button?!"),
    ("moe_shift_white", MOE_VOICE, "+2%", "No, no, I'm totally fine, Haloush! Just writing a four-page essay in my head because you pressed Orange Shift plus White!"),

    ("op_shift_blue", HALA_VOICE, "+5%", "Orange Shift plus Blue! Maximum hype!"),
    ("moe_shift_blue", MOE_VOICE, "+4%", "Yes! Maximum enthusiasm unlocked! Get ready for legendary plans and three excited voice notes!"),

    ("op_shift_black", HALA_VOICE, "+4%", "Uh oh... why did he just put on sunglasses?!"),
    ("moe_shift_black", MOE_VOICE, "-2%", "Thank you for your feedback. Let's circle back next quarter. Warm regards."),

    ("op_alt_blue", HALA_VOICE, "+4%", "Okay, hit me with your best roast!"),
    ("moe_alt_blue", MOE_VOICE, "+3%", "How have we known each other since university and you still ask if you pushed a wrong button right after pushing Black?!"),

    ("op_alt_white", HALA_VOICE, "+3%", "Wait, what's the two AM philosopher mode?"),
    ("moe_alt_white", MOE_VOICE, "+1%", "Wait, look at it from the other angle... have you ever noticed doors are just horizontal walls?"),

    ("op_alt_black", HALA_VOICE, "+5%", "Hey! Don't leave me on read!"),
    ("moe_alt_black", MOE_VOICE, "-1%", "Seen at seven oh four. Typing... and stopped typing. Think about what you did!"),

    # Care & Bribes
    ("op_food", HALA_VOICE, "+4%", "Here! Eat something before you get hangry!"),
    ("moe_food", MOE_VOICE, "+2%", "Oh thank goodness! Turns out eighty percent of my mood swings are literally just hunger."),

    ("op_shift_food", HALA_VOICE, "+5%", "Serving a five-star royal feast!"),
    ("moe_shift_food", MOE_VOICE, "+4%", "Five star royal feast?! You just cured hunger and world peace at the exact same time!"),

    ("op_alt_food", HALA_VOICE, "+5%", "Three AM shawarma and extra garlic fries coming right up!"),
    ("moe_alt_food", MOE_VOICE, "+4%", "Three AM shawarma and garlic fries?! All button crimes are officially forgiven!"),

    ("op_drink", HALA_VOICE, "+4%", "Iced decaf coming right up!"),
    ("moe_drink", MOE_VOICE, "+2%", "Ahh, smooth iced decaf! Now I'm back in business."),

    ("op_alt_drink", HALA_VOICE, "+5%", "Hehe... oops, I might have grabbed regular espresso!"),
    ("moe_alt_drink", MOE_VOICE, "+8%", "Wait a second—was that NOT decaf?! I can hear Wi-Fi signals right now!"),

    ("op_love", HALA_VOICE, "+3%", "Aww, sending you some love, Moe! Don't be grumpy!"),
    ("moe_love", MOE_VOICE, "+2%", "Aww, Haloush! Honestly, you could press Black twice and I'd still smile right after this!"),

    ("op_alt_love", HALA_VOICE, "+4%", "Time for over-the-top dramatic poetry!"),
    ("moe_alt_love", MOE_VOICE, "+2%", "Shall I compare thee to a summer's day? Thou art way funnier and never push Black on purpose!"),

    ("op_shift_love", HALA_VOICE, "+4%", "Sending a massive Uni Bestie hug!"),
    ("moe_shift_love", MOE_VOICE, "+3%", "Bestie hug received! Patience is back at one hundred percent and I'm smiling ear to ear!"),

    ("op_gift", HALA_VOICE, "+4%", "Here's a little surprise bribe for you!"),
    ("moe_gift", MOE_VOICE, "+3%", "A surprise gift?! My favorite love language: shameless bribery!"),

    ("op_shift_gift", HALA_VOICE, "+5%", "Deploying the VIP Luxury Bribe!"),
    ("moe_shift_gift", MOE_VOICE, "+4%", "Boom! VIP Luxury Bribe accepted! Everything is golden!"),

    # Secrets & Panic Reset
    ("op_shift_alt", HALA_VOICE, "+5%", "Wait—what happens if I press Shift AND Alt together?!"),
    ("moe_shift_alt", MOE_VOICE, "+3%", "Wait a second—how did you find the secret cheat code?! Who showed you Page 404?!"),

    ("op_blue_5x", HALA_VOICE, "+8%", "Blue, Blue, Blue, Blue, Blue!"),
    ("moe_blue_5x", MOE_VOICE, "+5%", "Five Blue presses in a row?! One hundred degrees! You just broke the happiness thermometer!"),

    ("op_reset", HALA_VOICE, "+5%", "Hitting the emergency fix button! Cute baby photo deployed!"),
    ("moe_reset", MOE_VOICE, "+2%", "Okay, cute baby photo and a good joke worked. Crisis officially over!"),

    # University Favors
    ("op_favor_uni_nostalgia", HALA_VOICE, "+3%", "Come on Moe, we survived university together! You literally cannot stay mad at me!"),
    ("moe_favor_uni_nostalgia", MOE_VOICE, "+2%", "Ugh, okay fine, bringing up university finals is an unfair cheat code. I'm smiling!"),

    ("op_favor_coffee_on_me", HALA_VOICE, "+4%", "Okay truce! Next iced coffee run is completely on me, extra foam, zero debate!"),
    ("moe_favor_coffee_on_me", MOE_VOICE, "+3%", "Now THAT is fluent diplomacy! Coffee gauge maxed out and all is forgiven!"),

    ("op_favor_you_pick_dinner", HALA_VOICE, "+4%", "Tonight YOU pick the restaurant, and I promise I won't say 'I don't mind' even once!"),
    ("moe_favor_you_pick_dinner", MOE_VOICE, "+4%", "Wait—for real?! Zero menu scrolling for forty minutes?! Best night ever!"),

    ("op_favor_bestie_immunity", HALA_VOICE, "+5%", "Cashing in my official Uni Bestie Immunity Pass! All wrong buttons officially deleted!"),
    ("moe_favor_bestie_immunity", MOE_VOICE, "+4%", "Alright, immunity pass accepted! Even after pushing Black, I can't help laughing!"),
]


async def synth_one(sem, filename, voice, rate, text):
    async with sem:
        path = os.path.join(OUT_DIR, f"{filename}.mp3")
        for attempt in range(3):
            try:
                comm = edge_tts.Communicate(text, voice, rate=rate)
                await comm.save(path)
                if os.path.exists(path) and os.path.getsize(path) > 500:
                    return
            except Exception:
                if attempt == 2:
                    raise
                await asyncio.sleep(0.6)


async def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    sem = asyncio.Semaphore(5)
    await asyncio.gather(*(synth_one(sem, fn, v, r, t) for fn, v, r, t in CLIPS))
    print(f"Generated {len(CLIPS)} neural voice clips in {OUT_DIR}")


if __name__ == "__main__":
    asyncio.run(main())
