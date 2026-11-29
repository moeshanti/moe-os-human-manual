#!/usr/bin/env python3
"""
Generates warm, natural neural human MP3 voiceovers for Moe (Remy Multilingual)
and Haloush (Emma Multilingual), pronouncing Haloush cleanly as Arabic "هَلّوش"
and Fairuz cleanly as Arabic "فَيروز" in Moe's multilingual clips.
"""

import asyncio
import os
import edge_tts

OUT_DIR = "/Users/mohammadelshanti/MoeManual-Haloush-Fun/public/assets/voices"
MOE_VOICE = "fr-FR-RemyMultilingualNeural"
HALA_VOICE = "en-US-EmmaMultilingualNeural"

CLIPS = [
    # Welcome
    ("op_welcome", HALA_VOICE, "+4%", "Ooh, a 3D keyboard! Okay, let's see what happens!"),
    ("moe_welcome", MOE_VOICE, "+2%", "Hello, هَلّوش! Welcome to your official Moe controller—just try not to hit Orange Shift plus White unless you want me overthinking all night!"),

    # Primary Keys
    ("op_blue", HALA_VOICE, "+4%", "Blue button! Make Moe laugh!"),
    ("moe_blue", MOE_VOICE, "+2%", "Ha ha! Now we're talking, هَلّوش! Zero wrong buttons pushed today."),

    ("op_white", HALA_VOICE, "+3%", "Just pressing White—keeping things nice and chill."),
    ("moe_white", MOE_VOICE, "+1%", "Nice and calm, هَلّوش! Just keep your finger far away from Orange Shift while touching White!"),

    ("op_black_tap", HALA_VOICE, "+5%", "Oops! My finger slipped onto Black!"),
    ("moe_black_tap", MOE_VOICE, "+0%", "Fine. هَلّوش, please do not ask me if you pushed a wrong button right now!"),

    ("op_black_hold", HALA_VOICE, "+6%", "Whoa okay—bad button, bad button! Let me fix it!"),
    ("moe_black_hold", MOE_VOICE, "+3%", "Hey! You held the Black button! Do not ask me if I'm mad—play فَيروز or cash in a uni favor right now!"),

    # Combos
    ("op_shift_white", HALA_VOICE, "+4%", "Wait... did I push a wrong button?!"),
    ("moe_shift_white", MOE_VOICE, "+2%", "No, no, I'm totally fine, هَلّوش! Just writing a four-page essay in my head because you pressed Orange Shift plus White!"),

    ("op_shift_blue", HALA_VOICE, "+5%", "Orange Shift plus Blue! Maximum hype!"),
    ("moe_shift_blue", MOE_VOICE, "+4%", "Yes! Maximum enthusiasm unlocked! Get ready for legendary weekend plans and three excited voice notes!"),

    ("op_shift_black", HALA_VOICE, "+4%", "Uh oh... why did he just put on sunglasses?!"),
    ("moe_shift_black", MOE_VOICE, "-1%", "Thank you for your feedback. Let's circle back next quarter. Warm regards."),

    ("op_alt_blue", HALA_VOICE, "+4%", "Okay, hit me with your best roast!"),
    ("moe_alt_blue", MOE_VOICE, "+3%", "How have we known each other since university and you still ask if you pushed a wrong button right after pushing Black?!"),

    ("op_alt_white", HALA_VOICE, "+3%", "Wait, what's the two AM philosopher mode?"),
    ("moe_alt_white", MOE_VOICE, "+1%", "Wait, look at it from the other angle... have you ever noticed doors are just horizontal walls?"),

    ("op_alt_black", HALA_VOICE, "+5%", "Hey! Don't leave me on read!"),
    ("moe_alt_black", MOE_VOICE, "-1%", "Seen at seven oh four. Typing... and stopped typing. Think about what you did!"),

    # Flowers, Music, Jokes & Gifts (Moe sends -> Haloush accepts)
    ("op_food", HALA_VOICE, "+4%", "Ooh, accepting fresh flowers from you, Moe! You actually have great taste!"),
    ("moe_food", MOE_VOICE, "+2%", "Bringing you fresh flowers, هَلّوش! Seeing you smile instantly puts me in the best mood!"),

    ("op_shift_food", HALA_VOICE, "+5%", "Wait—a giant bouquet just for me?! Accepting immediately!"),
    ("moe_shift_food", MOE_VOICE, "+4%", "A whole garden bouquet delivered straight to you, هَلّوش! Zero wrong buttons today!"),

    ("op_alt_food", HALA_VOICE, "+5%", "Midnight jasmine and wildflowers from Moe?! Best surprise ever!"),
    ("moe_alt_food", MOE_VOICE, "+4%", "Picked out midnight jasmine just for you! All button crimes officially forgiven!"),

    ("op_drink", HALA_VOICE, "+4%", "Sharing a classic Fairuz track with you!"),
    ("moe_drink", MOE_VOICE, "+2%", "Ooh, فَيروز! هَلّوش, you always know the exact song to light up the whole room!"),

    ("op_shift_drink", HALA_VOICE, "+4%", "Hold everything—opening the Fairuz Jukebox for you!"),
    ("moe_shift_drink", MOE_VOICE, "+2%", "Okay, هَلّوش, فَيروز and flowers instantly melt any bad mood. Pure peace!"),

    ("op_alt_drink", HALA_VOICE, "+5%", "Turning the speakers to one hundred—car karaoke time!"),
    ("moe_alt_drink", MOE_VOICE, "+7%", "Wait a second—nobody can hit those high notes at two AM, why are we screaming?!"),

    ("op_love", HALA_VOICE, "+4%", "Wait, I have a ridiculous joke for you, Moe!"),
    ("moe_love", MOE_VOICE, "+2%", "Ha ha! هَلّوش, why do your jokes get me every single time?! You could press Black twice and I'd still crack up!"),

    ("op_alt_love", HALA_VOICE, "+4%", "Okay, brace yourself—worst dad joke of the year!"),
    ("moe_alt_love", MOE_VOICE, "+2%", "Ugh, why did I actually laugh at a dad joke?! That was so terrible it looped back to genius!"),

    ("op_shift_love", HALA_VOICE, "+4%", "Bringing up that legendary university inside joke!"),
    ("moe_shift_love", MOE_VOICE, "+3%", "No way—we agreed never to mention that uni story in public! Haha, mood completely restored!"),

    ("op_gift", HALA_VOICE, "+4%", "Ooh, a surprise gift from Moe?! Don't mind if I accept!"),
    ("moe_gift", MOE_VOICE, "+3%", "Surprise gift delivered straight to you! Always happy to spoil my favorite friend!"),

    ("op_shift_gift", HALA_VOICE, "+5%", "Accepting the VIP Luxury Gift from Moe—okay, you win!"),
    ("moe_shift_gift", MOE_VOICE, "+4%", "VIP Luxury Gift accepted! Gold confetti and pure good vibes!"),

    # Secrets & Panic Reset
    ("op_shift_alt", HALA_VOICE, "+5%", "Wait—what happens if I press Shift AND Alt together?!"),
    ("moe_shift_alt", MOE_VOICE, "+3%", "Wait a second—how did you find the secret cheat code?! Who showed you Page 404?!"),

    ("op_blue_5x", HALA_VOICE, "+8%", "Blue, Blue, Blue, Blue, Blue!"),
    ("moe_blue_5x", MOE_VOICE, "+5%", "Five Blue presses in a row?! One hundred degrees! You just broke the happiness thermometer!"),

    ("op_reset", HALA_VOICE, "+5%", "Hitting the emergency fix button! Cute baby photo deployed!"),
    ("moe_reset", MOE_VOICE, "+2%", "Okay, cute baby photo and a good joke worked. Crisis officially over!"),

    # University Favors (Zero romance!)
    ("op_favor_fairuz_song", HALA_VOICE, "+4%", "Hold everything Moe—I'm putting on a Fairuz classic right now!"),
    ("moe_favor_fairuz_song", MOE_VOICE, "+2%", "Ugh, okay, هَلّوش, فَيروز literally fixes everything between us. All button crimes forgiven!"),

    ("op_favor_uni_nostalgia", HALA_VOICE, "+3%", "Come on Moe, we survived university together! You literally cannot stay mad at هَلّوش!"),
    ("moe_favor_uni_nostalgia", MOE_VOICE, "+2%", "Okay fine, pulling the university card is an unfair cheat code. I'm smiling!"),

    ("op_favor_whatsapp_sticker", HALA_VOICE, "+4%", "Sending you a hilarious baby sticker on WhatsApp right now—check your chat!"),
    ("moe_favor_whatsapp_sticker", MOE_VOICE, "+4%", "Ha ha ha! Okay, هَلّوش, where do you even find these crazy baby stickers?! Mood instantly saved!"),

    ("op_favor_bestie_immunity", HALA_VOICE, "+5%", "Cashing in my official Uni Bestie Immunity Pass! All wrong buttons officially deleted!"),
    ("moe_favor_bestie_immunity", MOE_VOICE, "+4%", "Alright, immunity pass accepted! Even after pushing Black, I can't stop laughing!"),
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
