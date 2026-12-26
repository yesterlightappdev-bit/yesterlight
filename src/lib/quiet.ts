/**
 * Days whose story is a loss that should be met quietly: their picture stays calm and they offer no unrelated trail.
 * Chosen by reading each day, not by its words. Old battles, natural deaths long ago and good news about a dark thing
 * (a camp freed is still here, slavery ending isn't) were judged one by one. Named by date and year.
 */
export const QUIET = new Set([
  '01-27_1945', // Auschwitz
  '02-17_1600', // Bruno burned
  '02-21_1952', // Bengali language students
  '03-07_1965', // Selma
  '03-11_2011', // Japan earthquake and tsunami
  '03-25_1911', // Triangle factory fire
  '03-27_1977', // Tenerife air crash
  '04-04_1968', // Martin Luther King Jr.
  '04-07_1994', // Rwanda
  '04-10_1815', // Tambora
  '04-15_1912', // Titanic
  '04-17_1961', // Bay of Pigs
  '04-18_1906', // San Francisco
  '04-25_1915', // Gallipoli
  '04-26_1986', // Chernobyl
  '05-18_1980', // Mount St Helens
  '05-19_1935', // Lawrence of Arabia
  '05-31_1921', // Tulsa
  '06-05_1981', // AIDS
  '06-06_1944', // D-Day
  '06-07_1954', // Turing
  '06-12_1942', // Anne Frank
  '06-25_1950', // Korean War
  '06-28_1969', // Stonewall
  '07-02_1937', // Earhart
  '07-16_1945', // first atomic bomb
  '07-27_1953', // Korean armistice
  '07-28_1914', // First World War
  '07-29_1890', // van Gogh
  '08-06_1945', // Hiroshima
  '08-12_-30', // Cleopatra
  '08-13_1961', // Berlin Wall goes up
  '08-16_1819', // Peterloo
  '08-24_79', // Pompeii
  '08-27_1883', // Krakatoa
  '08-27_1896', // Zanzibar
  '08-31_1997', // Diana
  '09-01_1939', // Second World War
  '09-07_1936', // last Tasmanian tiger
  '09-11_2001', // September 11
  '09-15_1916', // tanks on the Somme
  '09-18_1970', // Hendrix
  '09-22_1692', // Salem
  '10-12_1492', // Columbus: what followed for the people already there
  '10-25_1955', // Sadako Sasaki
  '11-01_1755', // Lisbon
  '11-03_1957', // Laika
  '11-11_1918', // Armistice
  '11-16_1532', // Cajamarca
  '11-19_1863', // Gettysburg
  '11-20_1945', // Nuremberg
  '11-22_1963', // Kennedy
  '11-25_1960', // the Mirabal sisters
  '12-05_1952', // London smog
  '12-06_1917', // Halifax
  '12-07_1941', // Pearl Harbor
  '12-25_1914', // Christmas truce
  '12-26_2004', // Indian Ocean tsunami
  '12-30_1896', // Rizal
]);

/** Days that sound like a loss and were read and left lively. A test asks for a decision on any other day that does. */
export const LIVELY = new Set([
  '01-14_1742', '01-21_1950', '03-15_-44', '03-17_461', '03-28_1979', '04-23_1616', '04-27_1521',
  '05-13_1888', '06-03_1924', '06-10_-323', '06-19_1865', '06-30_1908', '08-02_1939', '08-10_1628', '08-14_1040',
  '08-22_1485', '09-02_1666', '09-26_1983', '09-28_1928', '10-07_1849', '10-31_1926', '11-12_1970',
]);
