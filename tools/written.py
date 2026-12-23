"""Stories written for the app. `lead` is the headline: how the past shaped today.
It must make sense on its own, before the reader knows what the event was.
Fields: date, year, category, lead, title, story, Wikipedia article."""

W = "https://en.wikipedia.org/wiki/"
ROWS = [
 ("12-24", 1968, "Space", "Our picture of Earth as small, blue and fragile began with one photo.", "An astronaut photographs Earth rising over the Moon", "Bill Anders took it from Apollo 8, on the first crewed trip around the Moon. The crew had gone to study the Moon, and Earth stole the show. Environmental campaigners soon adopted the picture.", "Earthrise"),
 ("12-24", 1818, "Music", "A carol written for one village church is now sung all over the world.", "“Silent Night” is sung for the first time", "Joseph Mohr, a young priest in Oberndorf, Austria, had written the words. Franz Xaver Gruber set them to music for Christmas Eve Mass, with a guitar to accompany the singing.", "Silent_Night"),
 ("12-24", 1979, "Space", "Europe can launch its own satellites because of a rocket that first flew today.", "The first Ariane rocket lifts off", "Until then, European countries mostly relied on American rockets to reach orbit. Ariane 1 flew from French Guiana, near the equator, and its descendants still launch from there.", "Ariane_1"),
 ("12-25", 1914, "War", "A Christmas truce still reminds us that enemies can choose to stop.", "Soldiers lay down their guns on the Western Front", "In places along the front, British and German troops climbed out of their trenches to swap gifts, sing carols and bury their dead. It was never official, and nothing on that scale happened again in the war.", "Christmas_truce"),
 ("12-25", 1991, "Politics & power", "Fifteen countries on today’s map came out of one collapse.", "Mikhail Gorbachev resigns, and the Soviet Union ends", "He stepped down in a televised speech on Christmas Day. The Soviet flag was lowered over the Kremlin that evening, and the union was formally dissolved the next day.", "Dissolution_of_the_Soviet_Union"),
 ("12-25", 2021, "Space", "We can now see galaxies from close to the dawn of time.", "The James Webb Space Telescope is launched", "Webb left French Guiana on an Ariane 5 rocket and unfolded itself on the way to its post, about 1.5 million km from Earth. It sees infrared light that has travelled for more than 13 billion years.", "James_Webb_Space_Telescope"),
 ("12-26", 1898, "Science & medicine", "Radiotherapy for cancer grew out of a discovery announced today.", "Marie and Pierre Curie announce radium", "They found it in pitchblende, a uranium ore that gave off more radiation than its uranium could explain. Doctors were soon using radium on tumours. The Curies’ work also damaged their own health.", "Radium"),
 ("12-26", 2004, "Disasters", "The Indian Ocean has a tsunami warning system because of this day.", "A tsunami strikes around the Indian Ocean", "A huge earthquake off Sumatra sent waves across the ocean, killing more than 200,000 people in over a dozen countries. Most had no warning, though some waves took hours to arrive.", "2004_Indian_Ocean_earthquake_and_tsunami"),
 ("12-26", 1860, "Sport", "Football’s oldest derby was first played on Boxing Day, and both clubs still exist.", "Sheffield FC play Hallam FC", "It was the first match between two clubs from the same area, played under Sheffield’s own rules. Sheffield won. The FA had not even been founded yet.", "Rules_derby"),
 ("12-27", 1831, "Science & medicine", "Modern biology rests on ideas that began with a ship leaving Plymouth.", "Charles Darwin sets sail on HMS Beagle", "He was 22 and had been taken on as a gentleman naturalist. The voyage lasted almost five years. What he saw led to his theory of evolution by natural selection, published in 1859.", "Second_voyage_of_HMS_Beagle"),
 ("12-27", 1845, "Science & medicine", "Pain relief in labour is routine now. It began with a country doctor.", "Ether is used in childbirth", "Dr Crawford Long gave it to his wife in Jefferson, Georgia. He had already used ether in surgery but was slow to publish, so others took much of the credit.", "Crawford_Long"),
 ("12-27", 1945, "Money & trade", "Countries that run short of money still turn to a lender set up today.", "The International Monetary Fund is created", "Twenty-nine countries signed up at the end of the Second World War, hoping to avoid another Great Depression. Around 190 are members now.", "International_Monetary_Fund"),
 ("12-28", 1895, "Film & TV", "Going to the cinema started in the basement of a Paris café.", "The Lumière brothers charge people to watch films", "The audience at the Grand Café saw ten short films, each under a minute long. One showed workers leaving the brothers’ own factory.", "Auguste_and_Louis_Lumière"),
 ("12-28", 1895, "Science & medicine", "Doctors can see inside you without cutting, thanks to a paper from today.", "Wilhelm Röntgen reports his discovery of X-rays", "He called them X-rays because he didn’t know what they were. One of his first pictures showed the bones of his wife’s hand, with her ring. Hospitals were using X-rays within months.", "Wilhelm_Röntgen"),
 ("12-28", 1973, "Nature", "Bald eagles recovered in America with help from a law signed today.", "The US Endangered Species Act becomes law", "President Nixon signed it after Congress passed it almost unanimously. The law protects species at risk and the places they live. The bald eagle came off the list in 2007.", "Endangered_Species_Act_of_1973"),
 ("12-29", 2006, "Money & trade", "Britain only finished paying off its Second World War loan in 2006.", "The UK makes its last payment to the US", "Britain was nearly broke when the war ended and borrowed billions from America. It repaid the money over more than 50 years.", "Anglo-American_loan"),
 ("12-29", 1940, "War", "St Paul’s still stands partly because volunteers fought fires on its roof.", "The Second Great Fire of London", "German bombers dropped thousands of firebombs on the City. Almost 200 civilians were killed. A photograph of the cathedral’s dome rising above the smoke became a symbol of the Blitz.", "Second_Great_Fire_of_London"),
 ("12-29", 1989, "Politics & power", "Czechs and Slovaks vote freely today because of a peaceful revolution.", "Playwright Václav Havel becomes president", "He had been in prison earlier the same year. Weeks of mass protest brought down Czechoslovakia’s communist government almost without violence. The country split peacefully in two in 1993.", "Velvet_Revolution"),
 ("12-30", 1927, "Inventions", "Tokyo’s vast underground began as a single 2.2 km line.", "Asia’s first subway opens", "The line ran between Ueno and Asakusa. People queued for hours to take a ride that lasted about five minutes. It’s now part of the Ginza Line.", "Tokyo_Metro_Ginza_Line"),
 ("12-30", 1922, "Politics & power", "Many of eastern Europe’s arguments over borders go back to a union formed today.", "The Soviet Union is founded", "Russia, Ukraine, Belarus and the Transcaucasian republic signed up five years after the revolution. Lines drawn inside the union became international borders when it broke up in 1991.", "Soviet_Union"),
 ("12-30", 1896, "Rights & protest", "The Philippines still stops each year for a novelist.", "José Rizal is executed", "His novels exposed abuses under Spanish rule. Spain had him shot for rebellion in Manila, which only strengthened the push for independence. Rizal Day is a national holiday.", "José_Rizal"),
 ("12-31", 1879, "Inventions", "The electric light in your home was first shown off on New Year’s Eve.", "Thomas Edison demonstrates his light bulb", "Crowds came to Menlo Park, New Jersey, to see it. Others, including Joseph Swan in England, had made bulbs too. Edison’s team also built the system to power them.", "Incandescent_light_bulb"),
 ("12-31", 1907, "Pop culture", "The Times Square countdown exists because fireworks were banned.", "The New Year’s Eve ball drops for the first time", "The owner of The New York Times needed a new spectacle after the city stopped his fireworks. His answer was an iron and wood ball lit by 100 bulbs, lowered down a flagpole.", "Times_Square_Ball"),
 ("12-31", 1999, "Politics & power", "Vladimir Putin’s long hold on power began with a surprise resignation.", "Boris Yeltsin steps down as Russia’s president", "He announced it on television hours before the new millennium and asked Russians to forgive him. Putin, prime minister for only a few months, took over that day.", "Boris_Yeltsin"),
 ("01-01", 1983, "Inventions", "Every website and app you use relies on a switch made today.", "The internet’s common language goes live", "ARPANET, a US research network, moved all its computers to a shared set of rules called TCP/IP. It let separate networks join together, which is what the word “internet” means.", "ARPANET"),
 ("01-01", 1804, "Rights & protest", "Haiti won its freedom, then paid for it until 1947.", "Haiti declares independence after a slave revolution", "It was the only slave revolt to found a nation. In 1825 France demanded a huge payment for its lost “property”, enslaved people included. The debts drained Haiti for over a century.", "Haiti_Independence_Debt"),
 ("01-01", 1999, "Money & trade", "Around 350 million people now share a currency launched today.", "The euro is born", "Eleven countries fixed their exchange rates to it. For three years it existed only on screens and in accounts, until notes and coins arrived in 2002. Twenty-one countries now use it.", "Euro"),
 ("01-02", 1971, "Sport", "Britain’s football grounds were made safer after a disaster on a stairway.", "Sixty-six fans die at Ibrox in Glasgow", "They were crushed as crowds left a Rangers and Celtic match. The inquiry that followed led to a 1975 law on safety at sports grounds.", "1971_Ibrox_disaster"),
 ("01-02", 1959, "Space", "A probe launched today is still circling the Sun.", "Luna 1 heads for the Moon", "The Soviet craft was meant to hit the Moon but missed by about 6,000 km. It became the first human-made object to escape Earth and go into orbit around the Sun.", "Luna_1"),
 ("01-02", 2004, "Space", "We know a building block of life exists in comets because of a flyby today.", "Stardust catches dust from a comet", "The NASA craft flew past Comet Wild 2 and trapped its dust in a light, glassy gel. The samples came back in 2006. Scientists later found glycine, an amino acid, in them.", "Stardust_(spacecraft)"),
 ("01-03", 1977, "Inventions", "The company behind the iPhone became official today.", "Apple Computer is incorporated", "Steve Jobs and Steve Wozniak had started it the year before. A third founder, Ronald Wayne, had already sold his 10% share for $800.", "Apple_Inc."),
 ("01-03", 2009, "Money & trade", "Every cryptocurrency follows from one block of data made today.", "The first bitcoins are created", "Someone using the name Satoshi Nakamoto made the first block and hid a newspaper headline about bank bailouts inside it. Nobody has proved who Nakamoto is.", "Bitcoin"),
 ("01-03", 2019, "Space", "The far side of the Moon had never been explored up close until today.", "China lands Chang’e 4 on the far side", "The far side always faces away from Earth, so radio signals can’t reach it directly. China first sent a relay satellite to pass messages back and forth.", "Chang'e_4"),
 ("01-04", 2004, "Space", "Rovers now last for years on Mars, and one planned for 90 days led the way.", "Spirit lands on Mars", "NASA’s rover was still sending messages in 2010, long after it was expected to stop. Its twin, Opportunity, lasted until 2018.", "Spirit_(rover)"),
 ("01-04", 1958, "Space", "Thousands of satellites circle Earth today. The first one fell back on this day.", "Sputnik 1 burns up", "The Soviet satellite had been in orbit for three months. Its beeps, picked up by radio listeners around the world, had started the space race.", "Sputnik_1"),
 ("01-04", 2010, "Inventions", "The world’s tallest building is still the one that opened today.", "The Burj Khalifa opens in Dubai", "It’s 828 metres high, more than twice the height of the Empire State Building’s roof. It was renamed at the opening after the ruler of Abu Dhabi, which had lent Dubai billions.", "Burj_Khalifa"),
 ("01-05", 1914, "Money & trade", "The eight-hour day became normal partly because a carmaker tried it.", "Ford doubles pay and cuts hours", "Henry Ford offered $5 a day for eight hours, about twice the usual wage. Workers had been quitting his assembly line in droves. Thousands turned up to apply.", "Ford_Motor_Company"),
 ("01-05", 1933, "Inventions", "Safety nets on building sites proved themselves on a bridge begun today.", "Work starts on the Golden Gate Bridge", "A net slung under the deck saved 19 men, who called themselves the Halfway to Hell Club. Eleven workers still died before the bridge opened in 1937.", "Golden_Gate_Bridge"),
 ("01-05", 1895, "Rights & protest", "France’s strict split between church and state followed a false conviction.", "Alfred Dreyfus is publicly stripped of his rank", "The Jewish officer had been wrongly convicted of spying. The row over his case split France for years. He was cleared in 1906, a year after the law separating church and state.", "Dreyfus_affair"),
 ("01-06", 1912, "Science & medicine", "Satellites can measure the continents moving, just as a weatherman claimed.", "Alfred Wegener proposes that continents drift", "He noticed that coastlines and fossils matched across oceans. Most geologists dismissed him, because he couldn’t explain what moved the land. The proof came in the 1960s, after his death.", "Alfred_Wegener"),
 ("01-06", 1838, "Inventions", "Instant messaging began with electric pulses in a New Jersey ironworks.", "Samuel Morse and Alfred Vail show off their telegraph", "They sent a message through two miles of wire. Within a few decades, news that had taken weeks to cross an ocean took minutes.", "Alfred_Vail"),
 ("01-06", 1907, "Books & art", "Child-sized chairs and learning by doing owe a lot to one classroom in Rome.", "Maria Montessori opens her first school", "It was for young children in a poor district. She watched what they chose to do and built her teaching around it. Thousands of schools now use her method.", "Montessori_education"),
]

# Events with a picture of their own (src/lib/scenes.ts). The rest use the one for their category.
SCENES = {
    'Earthrise': 'earthrise',
    'Ariane_1': 'rocket',
    'Christmas_truce': 'truce',
    'James_Webb_Space_Telescope': 'telescope',
    'Second_voyage_of_HMS_Beagle': 'ship',
    'Second_Great_Fire_of_London': 'dome',
    'Tokyo_Metro_Ginza_Line': 'subway',
    'Incandescent_light_bulb': 'bulb',
    'ARPANET': 'switchover',
    'Luna_1': 'luna',
    'Stardust_(spacecraft)': 'comet',
    "Chang'e_4": 'moon',
    'Bitcoin': 'blocks',
    'Spirit_(rover)': 'mars',
    'Sputnik_1': 'reentry',
    'Burj_Khalifa': 'tower',
    'Golden_Gate_Bridge': 'bridge',
    'Alfred_Vail': 'network',
    'Alfred_Wegener': 'drift',
    'International_Monetary_Fund': 'imf',
    'Anglo-American_loan': 'repaid',
    'Rules_derby': 'derby',
    '2004_Indian_Ocean_earthquake_and_tsunami': 'buoy',
    'Euro': 'euro',
}


def events():
    out = []
    for n, (date, year, category, lead, title, story, article) in enumerate(ROWS):
        out.append({"id": f"{date}_{year}_w{n}", "date": date, "year": year, "category": category, "lead": lead,
                    "title": title, "story": [story], "sources": [["Wikipedia", W + article]],
                    **({"scene": SCENES[article]} if article in SCENES else {})})
    return out
