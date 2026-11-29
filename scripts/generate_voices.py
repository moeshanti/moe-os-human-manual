#!/usr/bin/env python3
"""
Generates warm, lively neural human MP3 voiceovers for Moe (upbeat Andrew Multilingual)
and Haloush (warm grounded Ava Multilingual), pronouncing Haloush cleanly as "هَلّوش"
and Fairuz naturally as "Fayrouz".
"""

import asyncio
import os
import sys
import time
import edge_tts

OUT_DIR = "/Users/mohammadelshanti/MoeManual-Haloush-Fun/public/assets/voices"
MOE_VOICE = "en-US-AndrewMultilingualNeural"
MOE_PITCH = "+5Hz"
HALA_VOICE = "en-US-AvaMultilingualNeural"
HALA_PITCH = "-4Hz"

CLIPS = [
    # Welcome
    ("op_welcome", HALA_VOICE, "+5%", HALA_PITCH, "Ooh, a 3D keyboard! Okay, let's see what happens!"),
    ("moe_welcome", MOE_VOICE, "+9%", MOE_PITCH, "Hey, هَلّوش! Welcome to your official Moe controller—just try not to hit Orange Shift plus White unless you want me overthinking all night!"),

    # Primary Keys
    ("op_blue", HALA_VOICE, "+5%", HALA_PITCH, "Blue button! Make Moe laugh!"),
    ("moe_blue", MOE_VOICE, "+9%", MOE_PITCH, "Yes! Now we're talking! هَلّوش, zero wrong buttons pushed today."),

    ("op_white", HALA_VOICE, "+4%", HALA_PITCH, "Just pressing White—keeping things nice and chill."),
    ("moe_white", MOE_VOICE, "+8%", MOE_PITCH, "Nice and calm! هَلّوش, just keep your finger far away from Orange Shift while touching White!"),

    ("op_black_tap", HALA_VOICE, "+5%", HALA_PITCH, "Oops! My finger slipped onto Black!"),
    ("moe_black_tap", MOE_VOICE, "+4%", MOE_PITCH, "Fine. هَلّوش, please do not ask me if you pushed a wrong button right now!"),

    ("op_black_hold", HALA_VOICE, "+6%", HALA_PITCH, "Whoa okay—bad button, bad button! Let me fix it!"),
    ("moe_black_hold", MOE_VOICE, "+7%", MOE_PITCH, "Hey! You held the Black button! Do not ask me if I'm mad—play Fayrouz or cash in a uni favor right now!"),

    # Combos
    ("op_shift_white", HALA_VOICE, "+5%", HALA_PITCH, "Wait... did I push a wrong button?!"),
    ("moe_shift_white", MOE_VOICE, "+8%", MOE_PITCH, "No, no, I'm totally fine, هَلّوش! Just writing a four-page essay in my head because you pressed Orange Shift plus White!"),

    ("op_shift_blue", HALA_VOICE, "+6%", HALA_PITCH, "Orange Shift plus Blue! Maximum hype!"),
    ("moe_shift_blue", MOE_VOICE, "+10%", MOE_PITCH, "Yes! Maximum enthusiasm unlocked! Get ready for legendary weekend plans and three excited voice notes!"),

    ("op_shift_black", HALA_VOICE, "+5%", HALA_PITCH, "Uh oh... why did he just put on sunglasses?!"),
    ("moe_shift_black", MOE_VOICE, "+3%", MOE_PITCH, "Thank you for your feedback. Let's circle back next quarter. Warm regards."),

    ("op_alt_blue", HALA_VOICE, "+5%", HALA_PITCH, "Okay, hit me with your best roast!"),
    ("moe_alt_blue", MOE_VOICE, "+9%", MOE_PITCH, "How have we known each other since university and you still ask if you pushed a wrong button right after pushing Black?!"),

    ("op_alt_white", HALA_VOICE, "+4%", HALA_PITCH, "Wait, what's the two AM philosopher mode?"),
    ("moe_alt_white", MOE_VOICE, "+7%", MOE_PITCH, "Wait, look at it from the other angle... have you ever noticed doors are just horizontal walls?"),

    ("op_alt_black", HALA_VOICE, "+5%", HALA_PITCH, "Hey! Don't leave me on read!"),
    ("moe_alt_black", MOE_VOICE, "+3%", MOE_PITCH, "Seen at seven oh four. Typing... and stopped typing. Think about what you did!"),

    # Flowers, Music, Jokes & Gifts (Moe sends -> Haloush accepts)
    ("op_food", HALA_VOICE, "+5%", HALA_PITCH, "Ooh, accepting fresh flowers from you, Moe! You actually have great taste!"),
    ("moe_food", MOE_VOICE, "+9%", MOE_PITCH, "Bringing you fresh flowers, هَلّوش! Seeing you smile instantly puts me in the best mood!"),

    ("op_shift_food", HALA_VOICE, "+5%", HALA_PITCH, "Wait—a giant bouquet just for me?! Accepting immediately!"),
    ("moe_shift_food", MOE_VOICE, "+9%", MOE_PITCH, "Sending a whole garden bouquet straight for my bestie! هَلّوش, zero wrong buttons today!"),

    ("op_alt_food", HALA_VOICE, "+5%", HALA_PITCH, "Midnight jasmine and wildflowers from Moe?! Best surprise ever!"),
    ("moe_alt_food", MOE_VOICE, "+9%", MOE_PITCH, "Picked out midnight jasmine just for you! All button crimes officially forgiven!"),

    ("op_drink", HALA_VOICE, "+5%", HALA_PITCH, "Sharing a classic Fayrouz track with you!"),
    ("moe_drink", MOE_VOICE, "+9%", MOE_PITCH, "Yes, Fayrouz! هَلّوش, you always know the exact song to light up the whole room!"),

    ("op_shift_drink", HALA_VOICE, "+5%", HALA_PITCH, "Hold everything—opening the Fayrouz Jukebox for you!"),
    ("moe_shift_drink", MOE_VOICE, "+8%", MOE_PITCH, "Now we're talking! Fayrouz and flowers instantly melt any bad mood. Pure peace!"),

    ("op_alt_drink", HALA_VOICE, "+6%", HALA_PITCH, "Turning the speakers to one hundred—car karaoke time!"),
    ("moe_alt_drink", MOE_VOICE, "+10%", MOE_PITCH, "Wait a second—nobody can hit those high notes at two AM, why are we screaming?!"),

    ("op_love", HALA_VOICE, "+5%", HALA_PITCH, "Wait, I have a ridiculous joke for you, Moe!"),
    ("moe_love", MOE_VOICE, "+9%", MOE_PITCH, "Seriously! هَلّوش, why do your jokes get me every single time?! You could press Black twice and I'd still crack up!"),

    ("op_alt_love", HALA_VOICE, "+5%", HALA_PITCH, "Okay, brace yourself—worst dad joke of the year!"),
    ("moe_alt_love", MOE_VOICE, "+8%", MOE_PITCH, "Ugh, why did I actually laugh at a dad joke?! That was so terrible it looped back to genius!"),

    ("op_shift_love", HALA_VOICE, "+5%", HALA_PITCH, "Bringing up that legendary university inside joke!"),
    ("moe_shift_love", MOE_VOICE, "+9%", MOE_PITCH, "No way—we agreed never to mention that uni story in public! Mood completely restored!"),

    ("op_gift", HALA_VOICE, "+5%", HALA_PITCH, "Ooh, a surprise gift from Moe?! Don't mind if I accept!"),
    ("moe_gift", MOE_VOICE, "+9%", MOE_PITCH, "Surprise gift delivered straight to you! Always happy to spoil my favorite friend!"),

    ("op_shift_gift", HALA_VOICE, "+5%", HALA_PITCH, "Accepting the VIP Luxury Gift from Moe—okay, you win!"),
    ("moe_shift_gift", MOE_VOICE, "+9%", MOE_PITCH, "VIP Luxury Gift accepted! Gold confetti and pure good vibes!"),

    ("op_bribe", HALA_VOICE, "+5%", HALA_PITCH, "Here's a little surprise treat for you, Moe!"),
    ("moe_bribe", MOE_VOICE, "+9%", MOE_PITCH, "A surprise treat for me?! Shameless bribery works every single time!"),

    ("op_shift_bribe", HALA_VOICE, "+6%", HALA_PITCH, "Deploying the VIP Luxury Bribe!"),
    ("moe_shift_bribe", MOE_VOICE, "+9%", MOE_PITCH, "Boom! Your VIP Luxury Bribe wiped out the entire meltdown! Everything is golden!"),

    # Secrets & Panic Reset
    ("op_shift_alt", HALA_VOICE, "+5%", HALA_PITCH, "Wait—what happens if I press Shift AND Alt together?!"),
    ("moe_shift_alt", MOE_VOICE, "+9%", MOE_PITCH, "Wait a second—how did you find the secret cheat code?! Who showed you Page 404?!"),

    ("op_blue_5x", HALA_VOICE, "+6%", HALA_PITCH, "Blue, Blue, Blue, Blue, Blue!"),
    ("moe_blue_5x", MOE_VOICE, "+10%", MOE_PITCH, "Five Blue presses in a row?! One hundred percent! You just maxed out the happiness gauge!"),

    ("op_reset", HALA_VOICE, "+5%", HALA_PITCH, "Hitting the emergency fix button! Cute baby photo deployed!"),
    ("moe_reset", MOE_VOICE, "+8%", MOE_PITCH, "Okay, cute baby photo and a good joke worked. Crisis officially over!"),

    # University Favors (Zero romance!)
    ("op_favor_fairuz_song", HALA_VOICE, "+5%", HALA_PITCH, "Hold everything Moe—I'm putting on a Fayrouz classic right now!"),
    ("moe_favor_fairuz_song", MOE_VOICE, "+8%", MOE_PITCH, "Alright, truce! Fayrouz literally fixes everything between us. All button crimes forgiven!"),

    ("op_favor_uni_nostalgia", HALA_VOICE, "+5%", HALA_PITCH, "Come on Moe, we survived university together! You literally cannot stay mad! هَلّوش is your uni bestie!"),
    ("moe_favor_uni_nostalgia", MOE_VOICE, "+8%", MOE_PITCH, "Okay fine, pulling the university card is an unfair cheat code. I'm smiling!"),

    ("op_favor_whatsapp_sticker", HALA_VOICE, "+5%", HALA_PITCH, "Sending you a hilarious baby sticker on WhatsApp right now—check your chat!"),
    ("moe_favor_whatsapp_sticker", MOE_VOICE, "+9%", MOE_PITCH, "Wait a second! Where do you even find these hilarious baby stickers?! Mood instantly saved!"),

    ("op_favor_bestie_immunity", HALA_VOICE, "+5%", HALA_PITCH, "Cashing in my official Uni Bestie Immunity Pass! All wrong buttons officially deleted!"),
    ("moe_favor_bestie_immunity", MOE_VOICE, "+9%", MOE_PITCH, "Alright, immunity pass accepted! Even after pushing Black, I can't stop laughing!"),
]


async def synth_one(filename, voice, rate, pitch, text):
    path = os.path.join(OUT_DIR, f"{filename}.mp3")
    has_arabic = any("\u0600" <= ch <= "\u06FF" for ch in text)

    if not has_arabic and "MultilingualNeural" in voice:
        target_voice = voice.replace("MultilingualNeural", "Neural")
        timeout_sec = 15
        backoff_base = 1.0
        texts_to_try = [text]
    else:
        target_voice = voice
        timeout_sec = 18
        backoff_base = 2.0
        texts_to_try = [text]
        alt = text.replace("—", ", ")
        if alt not in texts_to_try:
            texts_to_try.append(alt)

    last_err = None
    for candidate_text in texts_to_try:
        for attempt in range(3):
            try:
                comm = edge_tts.Communicate(candidate_text, target_voice, rate=rate, pitch=pitch)
                await asyncio.wait_for(comm.save(path), timeout=timeout_sec)
                if os.path.exists(path) and os.path.getsize(path) > 500:
                    print(f"OK {filename} ({target_voice})")
                    return has_arabic
            except Exception as err:
                last_err = err
                await asyncio.sleep(backoff_base * (attempt + 1))

    raise RuntimeError(f"Failed synthesizing {filename} ({target_voice}): {last_err}") from last_err


async def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    args = sys.argv[1:]
    resume = "--resume" in args
    only_set = set()
    if "--only" in args:
        idx = args.index("--only")
        only_set = {a for a in args[idx + 1 :] if not a.startswith("--")}
    now = time.time()
    processed = 0
    for fn, v, r, p, t in CLIPS:
        if only_set and fn not in only_set:
            continue
        path = os.path.join(OUT_DIR, f"{fn}.mp3")
        if resume and os.path.exists(path) and os.path.getsize(path) > 500 and (now - os.path.getmtime(path)) < 3600:
            print(f"SKIP {fn} (fresh)")
            continue
        used_multi = await synth_one(fn, v, r, p, t)
        processed += 1
        await asyncio.sleep(1.2 if used_multi else 0.15)
    print(f"Generated {processed} neural voice clips in {OUT_DIR}")


if __name__ == "__main__":
    asyncio.run(main())
