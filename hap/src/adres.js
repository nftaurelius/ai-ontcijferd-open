// Het adres van het doorgeefluik voor "Samen spelen" (zie server/). Het staat in site/src/tools/hap/config.json; bouw.mjs vult het in.
// Leeg = de knop is er niet en het spel maakt nooit verbinding.
export const SERVER = typeof __HAP_SERVER__ === "string" ? __HAP_SERVER__ : "";
