// ============================================================
// Strijd om Olympus — speldata: goden, gebouwen, eenheden, gunsten
// ============================================================

// Eigenschappen (m) zijn vermenigvuldigers op 1, behalve loy (vaste optelling).
// Wonderen (p): cost = devotie, cd = afkoeltijd in s, r = straal, awe = ontzag bij omliggende steden,
// tgt = waar het wonder op mikt, ops = bouwstenen die de simulatie uitvoert.
const GODS = [
  { id: 'zeus', n: 'Zeus', t: 'Koning der goden', dom: 'Hemel en bliksem', c: '#f2c230', fem: 0, city: 'Olympia',
    pro: ['Wonderen treffen 20% harder', 'Wekt 15% meer ontzag bij vreemde volken'], con: ['Bouwen kost 12% meer marmer', 'Ontrouw: steden verliezen sneller hun trouw'],
    m: { mir: 1.2, awe: 1.15, build: 1.12, loy: -8 }, ai: { war: .55, pious: .7, grow: .5 },
    hero: 'Herakles', myth: ['Pegasos', 'wing', '#f4f1ea', '#f2c230'], won: 'Zeusbeeld van Olympia',
    lore: 'Zeus wierp zijn vader Kronos van de troon en verdeelde de wereld door het lot: hij kreeg de hemel, Poseidon de zee, Hades de onderwereld.',
    p: [
      { id: 'bliksem', n: 'Bliksemschicht', ic: 'bolt', cost: 35, cd: 14, r: 2.6, awe: 10, tgt: 'enemy', d: 'Een schicht die legers en stadsmuren verschroeit.', ops: [['bolt', 75, 90]] },
      { id: 'goudregen', n: 'Gouden regen', ic: 'coins', cost: 60, cd: 50, r: 9, awe: 6, tgt: 'ocity', d: 'Zoals bij Danaë: goud valt over je stad. Brons, groei en trouw.', ops: [['res', 'bronze', 70], ['cbuff', 'growth', 2.2, 35], ['loyal', 15]] },
      { id: 'donder', n: 'Donderstorm', ic: 'storm', cost: 100, cd: 55, r: 6, awe: 16, tgt: 'enemy', d: 'Een onweer blijft hangen en slaat keer op keer in.', ops: [['zone', { k: 'storm', t: 14, rate: .8, n: 32, m: 22 }]] },
      { id: 'toorn', n: 'Toorn van Zeus', ic: 'crown', cost: 230, cd: 160, r: 9, awe: 40, tgt: 'enemy', d: 'Achttien schichten tegelijk. Weinig blijft overeind.', ops: [['zone', { k: 'storm', t: 6, rate: .33, n: 80, m: 60 }]] }] },

  { id: 'hera', n: 'Hera', t: 'Koningin van de Olympos', dom: 'Huwelijk en heerschappij', c: '#1f9c96', fem: 1, city: 'Argos',
    pro: ['Steden groeien 20% sneller', 'Trouw van je volk +12'], con: ['Troepen trainen duurt 25% langer', 'Rivalen vergeven haar minder snel'],
    m: { growth: 1.2, loy: 12, trainT: 1.25, rel: -8 }, ai: { war: .4, pious: .6, grow: .8 },
    hero: 'Iason', myth: ['Argos Panoptes', 'giant', '#c9a27e', '#1f9c96'], won: 'Heraion van Samos',
    lore: 'Hera zette de honderd ogen van haar wachter Argos Panoptes na zijn dood in de staart van de pauw.',
    p: [
      { id: 'huwelijk', n: 'Heilig huwelijk', ic: 'rings', cost: 40, cd: 32, r: 9, awe: 6, tgt: 'ocity', d: 'Bruiloften in de hele stad: snelle groei en trouw.', ops: [['cbuff', 'growth', 2.6, 35], ['loyal', 20]] },
      { id: 'jaloezie', n: 'Vloek der jaloezie', ic: 'eye', cost: 60, cd: 38, r: 9, awe: 8, tgt: 'ecity', d: 'Tweedracht in een vijandige stad: trouw keldert, productie halveert.', ops: [['eloyal', 28], ['ccurse', 'prod', .5, 40]] },
      { id: 'pauw', n: 'Pauwenmantel', ic: 'feather', cost: 80, cd: 60, r: 9, awe: 8, tgt: 'ocity', d: 'Een schild van ogen. De stad is 25 seconden onschendbaar.', ops: [['shield', 25], ['heal', 90]] },
      { id: 'bevel', n: 'Bevel van de koningin', ic: 'crown', cost: 220, cd: 160, r: 7, awe: 25, tgt: 'eunit', d: 'Tot vier vijandige legers knielen en lopen over.', ops: [['charm', 4]] }] },

  { id: 'poseidon', n: 'Poseidon', t: 'Aardschudder', dom: 'Zee, paarden en aardbevingen', c: '#2467d6', fem: 0, city: 'Korinthe',
    pro: ['Vloten varen 50% sneller en vechten 30% harder', 'Land vormen kost 40% minder', 'Havens leveren 2,5 keer zoveel, ruiterij +25% aanval', 'Legers hebben 10% meer weerstand', 'Marmer over zee: bouwen kost 20% minder'], con: ['Akkers leveren 5% minder graan'],
    m: { naval: 1.5, navalAtk: 1.3, terra: .6, port: 2.5, cav: 1.25, food: .95, hp: 1.1, build: .8 }, ai: { war: .6, pious: .6, grow: .7 },
    hero: 'Theseus', myth: ['Cycloop', 'giant', '#8fa88f', '#2467d6'], won: 'Tempel van Sounion',
    lore: 'Poseidon en Athena streden om Athene. Hij sloeg een zoute bron uit de rots, zij gaf een olijfboom. De stad koos Athena.',
    p: [
      { id: 'golf', n: 'Vloedgolf', ic: 'wave', cost: 36, cd: 22, r: 5, awe: 14, tgt: 'enemy', d: 'Een muur van water beukt legers en huizen weg.', ops: [['wave', 95, 170]] },
      { id: 'eiland', n: 'Eiland uit zee', ic: 'island', cost: 60, cd: 35, r: 7, awe: 12, tgt: 'land', d: 'Hef in één keer een heel stuk zeebodem boven water.', ops: [['raise', 3.2]] },
      { id: 'beving', n: 'Aardbeving', ic: 'quake', cost: 95, cd: 60, r: 8, awe: 16, tgt: 'ecity', d: 'De grond splijt. Gebouwen storten in, muren scheuren.', ops: [['quake', 40, 380, 4]] },
      { id: 'ketos', n: 'Toorn der zee', ic: 'trident', cost: 220, cd: 160, r: 7, awe: 38, tgt: 'enemy', d: 'De zee verzwelgt het land zelf. Wat laag ligt, verdrinkt.', ops: [['wave', 150, 320], ['lower', 1.7]] }] },

  { id: 'demeter', n: 'Demeter', t: 'Moeder van het graan', dom: 'Oogst en vruchtbaarheid', c: '#7fae2e', fem: 1, city: 'Eleusis',
    pro: ['Akkers leveren 40% meer graan', 'Steden groeien 25% sneller'], con: ['Legers vallen 8% zwakker aan'],
    m: { food: 1.4, growth: 1.25, atk: .92 }, ai: { war: .4, pious: .6, grow: .95 },
    hero: 'Triptolemos', myth: ['Woudreus', 'giant', '#5c7a3a', '#c9d65a'], won: 'Telesterion van Eleusis',
    lore: 'Toen Hades haar dochter Persephone roofde, liet Demeter niets meer groeien. Zo kreeg de wereld de winter.',
    p: [
      { id: 'overvloed', n: 'Overvloed', ic: 'wheat', cost: 35, cd: 28, r: 9, awe: 7, tgt: 'ocity', d: 'De akkers barsten open. Direct graan en dubbele oogst.', ops: [['res', 'food', 90], ['cbuff', 'food', 2, 35]] },
      { id: 'woud', n: 'Levend woud', ic: 'tree', cost: 55, cd: 32, r: 5, awe: 9, tgt: 'enemy', d: 'Bomen schieten op, wortels grijpen en wurgen vijandige legers.', ops: [['forest'], ['zone', { k: 'roots', t: 12, dps: 13, slow: .3 }]] },
      { id: 'honger', n: 'Hongersnood', ic: 'skull', cost: 85, cd: 55, r: 9, awe: 10, tgt: 'ecity', d: 'De akkers van een rivaal verdorren. Hun volk sterft en twijfelt.', ops: [['ccurse', 'food', 0, 45], ['kill', .18], ['eloyal', 18]] },
      { id: 'winter', n: 'Moeders rouw', ic: 'snow', cost: 210, cd: 170, r: 0, awe: 0, tgt: 'self', d: 'Eeuwige winter voor alle rivalen: geen oogst en trage legers.', ops: [['allcurse', 'food', .1, 45], ['allslow', .55, 40], ['awe', 14]] }] },

  { id: 'athena', n: 'Athena', t: 'Godin van de wijsheid', dom: 'Strategie en ambacht', c: '#9fb2c8', fem: 1, city: 'Athene',
    pro: ['Legers hebben 25% meer weerstand', 'Muren zijn 40% sterker', 'Kiest gunsten uit vier in plaats van drie', 'Steden groeien 8% sneller'], con: ['Tempels brengen 5% minder devotie op'],
    m: { hp: 1.25, wall: 1.4, wise: 1, faith: .95, growth: 1.08 }, ai: { war: .55, pious: .6, grow: .75 },
    hero: 'Odysseus', myth: ['Bronzen uil', 'wing', '#b98a4a', '#9fb2c8'], won: 'Parthenon',
    lore: 'Athena werd volwassen en in volle wapenrusting geboren uit het hoofd van Zeus.',
    p: [
      { id: 'aegis', n: 'Aegis', ic: 'shield', cost: 45, cd: 34, r: 6, awe: 5, tgt: 'ounit', d: 'Het schild van Athena: je legers en stad vangen 60% minder klappen.', ops: [['ubuff', 'hp', 2.5, 18], ['shield', 10]] },
      { id: 'list', n: 'Krijgslist', ic: 'owl', cost: 55, cd: 38, r: 7, awe: 5, tgt: 'ounit', d: 'Een briljant plan: je legers slaan 60% harder en lopen sneller.', ops: [['ubuff', 'atk', 1.6, 22], ['ubuff', 'spd', 1.3, 22]] },
      { id: 'medusa', n: 'Blik van Medusa', ic: 'gorgon', cost: 90, cd: 55, r: 5, awe: 14, tgt: 'eunit', d: 'Vijanden verstenen 12 seconden en brokkelen af.', ops: [['stun', 12], ['dmg', 60, 0]] },
      { id: 'parthenon', n: 'Stad van Athena', ic: 'temple', cost: 200, cd: 170, r: 10, awe: 28, tgt: 'ocity', d: 'Muren rijzen uit de grond, wonden sluiten, het volk zingt.', ops: [['wallup'], ['shield', 25], ['loyal', 60], ['cbuff', 'prod', 2, 60], ['heal', 400]] }] },

  { id: 'apollo', n: 'Apollo', t: 'De stralende', dom: 'Zon, muziek en voorspelling', c: '#ff9a1f', fem: 0, city: 'Delphi',
    pro: ['Boogschutters +40% aanval', 'Theaters en orakels leveren dubbel op'], con: ['Hoplieten en ruiters hebben 6% minder weerstand'],
    m: { bow: 1.4, culture: 2, melee: .94 }, ai: { war: .5, pious: .75, grow: .65 },
    hero: 'Orpheus', myth: ['Griffioen', 'wing', '#c98a3a', '#ff9a1f'], won: 'Orakel van Delphi',
    lore: 'In Delphi doodde Apollo de slang Python en stichtte er zijn orakel: de Pythia sprak er namens hem.',
    p: [
      { id: 'straal', n: 'Zonnestraal', ic: 'sun', cost: 40, cd: 20, r: 3, awe: 9, tgt: 'enemy', d: 'Geconcentreerd zonlicht brandt een plek kaal.', ops: [['zone', { k: 'sunray', t: 5, dps: 32, cdps: 46 }]] },
      { id: 'genees', n: 'Genezend lied', ic: 'lyre', cost: 40, cd: 28, r: 7, awe: 6, tgt: 'ounit', d: 'Muziek heelt je legers en kalmeert je stad.', ops: [['heal', 160], ['loyal', 14]] },
      { id: 'pest', n: 'Pestpijlen', ic: 'arrow', cost: 85, cd: 50, r: 6, awe: 10, tgt: 'enemy', d: 'Zoals voor Troje: een plaag die van leger op stad overslaat.', ops: [['zone', { k: 'plague', t: 16, dps: 9, cdps: 8, popk: .012 }], ['eloyal', 12]] },
      { id: 'zonnewagen', n: 'Zonnewagen', ic: 'chariot', cost: 220, cd: 160, r: 8, awe: 38, tgt: 'enemy', d: 'De wagen scheert over het slagveld. Vijanden branden, jouw volk juicht.', ops: [['zone', { k: 'sunray', t: 9, dps: 38, cdps: 75 }], ['allbuff', 'faith', 1.8, 40]] }] },

  { id: 'artemis', n: 'Artemis', t: 'Vrouwe van het wild', dom: 'Jacht, maan en woud', c: '#8fd9bd', fem: 1, city: 'Efeze',
    pro: ['Bossen in je gebied leveren graan', 'Legers bewegen 15% sneller', 'Boogschutters +10% aanval'], con: ['Steden groeien 30% trager'],
    m: { wood: 1, spd: 1.15, bow: 1.1, growth: .7 }, ai: { war: .55, pious: .5, grow: .5 },
    hero: 'Atalante', myth: ['Hinde van Keryneia', 'beast', '#d9a05a', '#f2d060'], won: 'Tempel van Artemis te Efeze',
    lore: 'De tempel van Artemis in Efeze was een van de zeven wereldwonderen van de oudheid.',
    p: [
      { id: 'jacht', n: 'Wilde jacht', ic: 'wolf', cost: 50, cd: 36, r: 3, awe: 6, tgt: 'enemy', d: 'Twee roedels wolven springen uit de schaduw en vechten 45 seconden.', ops: [['summon', 'wolf', 2, 45]] },
      { id: 'sluier', n: 'Maansluier', ic: 'moon', cost: 40, cd: 34, r: 7, awe: 3, tgt: 'ounit', d: 'Je legers worden onzichtbaar en snel. De eerste slag verrast.', ops: [['ubuff', 'inv', 1, 16], ['ubuff', 'spd', 1.6, 16], ['ubuff', 'atk', 1.35, 24]] },
      { id: 'zwijn', n: 'Kalydonisch zwijn', ic: 'boar', cost: 95, cd: 70, r: 3, awe: 14, tgt: 'ecity', d: 'Een reusachtig everzwijn dat muren en akkers sloopt.', ops: [['summon', 'boar', 1, 60]] },
      { id: 'pijlen', n: 'Zilveren pijlenregen', ic: 'arrow', cost: 210, cd: 155, r: 9, awe: 34, tgt: 'enemy', d: 'De maan zelf schiet. Duizenden pijlen over een heel slagveld.', ops: [['zone', { k: 'arrows', t: 9, dps: 38, cdps: 46 }]] }] },

  { id: 'ares', n: 'Ares', t: 'Slachter van mannen', dom: 'Oorlog en bloedlust', c: '#c81e1e', fem: 0, city: 'Sparta',
    pro: ['Legers vallen 25% harder aan', 'Troepen kosten 40% minder', 'Legers hebben 10% meer weerstand', 'Elke gesneuvelde vijand geeft devotie'], con: ['Trouw van je volk −4'],
    m: { atk: 1.25, train: .6, blood: 1, hp: 1.1, loy: -4 }, ai: { war: .85, pious: .5, grow: .6 },
    hero: 'Penthesileia', myth: ['Vuurros', 'beast', '#3a2320', '#ff5a1f'], won: 'Areopagus',
    lore: 'De Areopagus in Athene is de Heuvel van Ares. Volgens de mythe stond hij er zelf terecht voor moord.',
    p: [
      { id: 'bloeddorst', n: 'Bloeddorst', ic: 'sword', cost: 35, cd: 26, r: 7, awe: 5, tgt: 'ounit', d: 'Je legers slaan 70% harder, maar vangen ook meer klappen.', ops: [['ubuff', 'atk', 1.7, 18], ['ubuff', 'hp', .85, 18]] },
      { id: 'angst', n: 'Phobos en Deimos', ic: 'skull', cost: 55, cd: 36, r: 6, awe: 10, tgt: 'eunit', d: 'Angst en Verschrikking jagen vijandige legers op de vlucht.', ops: [['fear', 8], ['dmg', 25, 0]] },
      { id: 'tanden', n: 'Drakentanden', ic: 'fang', cost: 90, cd: 60, r: 3, awe: 12, tgt: 'enemy', d: 'Gezaaide tanden worden krijgers: drie bendes Spartoi, 60 seconden lang.', ops: [['summon', 'spartoi', 3, 60]] },
      { id: 'avatar', n: 'Ares daalt neer', ic: 'helm', cost: 220, cd: 165, r: 4, awe: 34, tgt: 'enemy', d: 'De oorlogsgod betreedt zelf het slagveld, 40 seconden lang.', ops: [['summon', 'avatar', 1, 40], ['ubuff', 'atk', 1.4, 30]] }] },

  { id: 'aphrodite', n: 'Aphrodite', t: 'Uit schuim geboren', dom: 'Liefde en verleiding', c: '#f06ba0', fem: 1, city: 'Paphos',
    pro: ['Bekeert vreemde steden 12% sneller', 'Trouw van je volk +5'], con: ['Legers vallen 15% zwakker aan', 'Muren zijn 15% zwakker'],
    m: { awe: 1.12, loy: 5, atk: .85, wall: .85 }, ai: { war: .3, pious: .8, grow: .6 },
    hero: 'Aeneas', myth: ['Zwanenwagen', 'wing', '#ffffff', '#f06ba0'], won: 'Heiligdom van Paphos',
    lore: 'Paris gaf de gouden appel aan Aphrodite. Haar beloning, de mooie Helena, werd de aanleiding voor de Trojaanse Oorlog.',
    p: [
      { id: 'verleiding', n: 'Verleiding', ic: 'heart', cost: 50, cd: 34, r: 9, awe: 13, tgt: 'ecity', d: 'Een stad wordt verliefd op jouw naam. Geloof stijgt, trouw aan de rivaal daalt.', ops: [['eloyal', 11]] },
      { id: 'betover', n: 'Betovering', ic: 'lips', cost: 70, cd: 45, r: 5, awe: 6, tgt: 'eunit', d: 'Eén vijandig leger loopt over uit liefde.', ops: [['charm', 1]] },
      { id: 'rozen', n: 'Rozenregen', ic: 'rose', cost: 60, cd: 45, r: 10, awe: 12, tgt: 'ocity', d: 'Je stad groeit, geneest en aanbidt je.', ops: [['loyal', 35], ['cbuff', 'growth', 2.2, 40], ['cbuff', 'faith', 1.6, 40]] },
      { id: 'gordel', n: 'Gordel van Aphrodite', ic: 'swan', cost: 210, cd: 160, r: 11, awe: 40, tgt: 'ecity', d: 'Niemand kan haar weerstaan. Wapens vallen, harten breken, steden buigen.', ops: [['stun', 14], ['eloyal', 38]] }] },

  { id: 'hephaistos', n: 'Hephaistos', t: 'De goddelijke smid', dom: 'Vuur en metaal', c: '#b0602f', fem: 0, city: 'Lemnos',
    pro: ['Groeven en mijnen leveren 35% meer', 'Belegeringstuigen +40% aanval'], con: ['Legers bewegen 10% trager', 'Mank en verstoten: 10% minder ontzag'],
    m: { ore: 1.35, siege: 1.4, spd: .9, awe: .9 }, ai: { war: .55, pious: .55, grow: .7 },
    hero: 'Daidalos', myth: ['Bronzen stier', 'beast', '#c07a35', '#ffb347'], won: 'Hephaisteion',
    lore: 'Hera wierp hem van de Olympos omdat hij kreupel was. Hij nam wraak met een gouden troon die haar vastgreep.',
    p: [
      { id: 'smidse', n: 'Goddelijke smidse', ic: 'anvil', cost: 50, cd: 42, r: 7, awe: 4, tgt: 'ounit', d: 'Je legers krijgen blijvend beter brons: +12% aanval en weerstand.', ops: [['forge', .12]] },
      { id: 'ketens', n: 'Onbreekbare ketens', ic: 'chain', cost: 50, cd: 34, r: 5, awe: 7, tgt: 'eunit', d: 'Onzichtbare ketens houden vijanden 14 seconden vast.', ops: [['stun', 14]] },
      { id: 'vulkaan', n: 'Vulkaan', ic: 'volcano', cost: 115, cd: 75, r: 6, awe: 18, tgt: 'enemy', d: 'Een berg barst uit de aarde. Lava, vuur en nieuw erts.', ops: [['volcano', 4.5], ['zone', { k: 'lava', t: 14, dps: 24, cdps: 38 }]] },
      { id: 'talos', n: 'Talos', ic: 'giant', cost: 220, cd: 165, r: 3, awe: 28, tgt: 'any', d: 'De bronzen reus die Kreta bewaakte marcheert 75 seconden voor jou.', ops: [['summon', 'talos', 1, 75]] }] },

  { id: 'hermes', n: 'Hermes', t: 'Bode der goden', dom: 'Handel, reizen en dieven', c: '#4cc3f0', fem: 0, city: 'Kyllene',
    pro: ['Legers bewegen 35% sneller', 'Elke stad levert extra brons uit handel', 'Kolonisten kosten de helft', 'Steden groeien 10% sneller'], con: ['Muren zijn 15% zwakker'],
    m: { spd: 1.35, trade: 1, settle: .5, wall: .85, growth: 1.1 }, ai: { war: .5, pious: .4, grow: .8 },
    hero: 'Perseus', myth: ['Gouden ram', 'beast', '#f0c84a', '#fff2b0'], won: 'Heiligdom van Kyllene',
    lore: 'Op de dag van zijn geboorte stal Hermes de runderen van Apollo, en van een schildpad maakte hij de eerste lier.',
    p: [
      { id: 'dief', n: 'Meesterdief', ic: 'purse', cost: 35, cd: 30, r: 9, awe: 3, tgt: 'ecity', d: 'Steel een deel van de voorraad van de god die hier heerst.', ops: [['steal', .2]] },
      { id: 'sandalen', n: 'Gevleugelde sandalen', ic: 'sandal', cost: 50, cd: 40, r: 8, awe: 4, tgt: 'land', d: 'Verplaats je geselecteerde legers meteen naar de gekozen plek.', ops: [['teleport']] },
      { id: 'slaap', n: 'Staf van de slaap', ic: 'staff', cost: 75, cd: 45, r: 7, awe: 9, tgt: 'eunit', d: 'De caduceus wiegt een heel leger 13 seconden in slaap.', ops: [['stun', 13]] },
      { id: 'bode', n: 'Bode der goden', ic: 'wingfoot', cost: 180, cd: 170, r: 0, awe: 0, tgt: 'self', d: 'Alle legers razendsnel en sterker, handel bloeit, wonderen zijn meteen weer klaar.', ops: [['allubuff', 'spd', 2, 40], ['allubuff', 'atk', 1.35, 40], ['res', 'bronze', 120], ['resetcd']] }] },

  { id: 'dionysos', n: 'Dionysos', t: 'De tweemaal geborene', dom: 'Wijn, extase en waanzin', c: '#8b35bd', fem: 0, city: 'Thebe',
    pro: ['Trouw van je volk +10', 'Theaters leveren dubbel op', 'Bekeert vreemde steden 15% sneller'], con: ['Dronken arbeiders: mijnen en groeven -8%'],
    m: { loy: 10, culture: 2, awe: 1.15, ore: .92 }, ai: { war: .55, pious: .65, grow: .75 },
    hero: 'Ariadne', myth: ['Panter', 'beast', '#2c2233', '#b45ae0'], won: 'Theater van Dionysos',
    lore: 'Het Griekse toneel ontstond uit de feesten voor Dionysos in Athene, met wedstrijden tussen dichters.',
    p: [
      { id: 'bacchanaal', n: 'Bacchanaal', ic: 'grape', cost: 40, cd: 32, r: 9, awe: 10, tgt: 'ocity', d: 'Een feest zonder einde: trouw, devotie en een babygolf.', ops: [['loyal', 25], ['cbuff', 'faith', 1.7, 35], ['cbuff', 'growth', 1.8, 35]] },
      { id: 'roes', n: 'Wijnroes', ic: 'cup', cost: 55, cd: 38, r: 6, awe: 8, tgt: 'eunit', d: 'Stomdronken vijanden vallen elkaar aan.', ops: [['confuse', 13]] },
      { id: 'maenaden', n: 'Maenaden', ic: 'thyrsos', cost: 80, cd: 55, r: 3, awe: 10, tgt: 'enemy', d: 'Drie groepen razende volgelingen, snel en meedogenloos.', ops: [['summon', 'maenad', 3, 50]] },
      { id: 'waanzin', n: 'Grote waanzin', ic: 'mask', cost: 210, cd: 160, r: 12, awe: 36, tgt: 'enemy', d: 'Heel het slagveld verliest zijn verstand. Zelfs steden keren zich af.', ops: [['confuse', 16], ['eloyal', 30], ['ccurse', 'prod', .3, 40]] }] },

  { id: 'hades', n: 'Hades', t: 'Heer van de onderwereld', dom: 'Doden en rijkdom', c: '#6a6590', fem: 0, city: 'Ephyra',
    pro: ['Elke gesneuvelde soldaat, ook van jou, geeft devotie', 'Rijkdom onder de aarde: mijnen +25%'], con: ['Steden groeien 12% trager', 'Gevreesd: 10% minder ontzag'],
    m: { souls: 1, ore: 1.25, growth: .88, awe: .9 }, ai: { war: .6, pious: .6, grow: .7 },
    hero: 'Sisyphos', myth: ['Kerberos', 'beast3', '#2a2530', '#d83a3a'], won: 'Nekromanteion',
    lore: 'De Grieken noemden hem liever Plouton, de rijke, omdat alle schatten onder de aarde van hem zijn.',
    p: [
      { id: 'zielen', n: 'Zielenoogst', ic: 'soul', cost: 40, cd: 24, r: 4, awe: 8, tgt: 'enemy', d: 'Ruk zielen los uit een leger en krijg er devotie voor terug.', ops: [['dmg', 75, 80], ['soulgain', 4]] },
      { id: 'helm', n: 'Helm der duisternis', ic: 'helm', cost: 40, cd: 36, r: 7, awe: 3, tgt: 'ounit', d: 'Je legers verdwijnen uit het zicht en slaan toe uit het niets.', ops: [['ubuff', 'inv', 1, 16], ['ubuff', 'atk', 1.45, 24]] },
      { id: 'rijs', n: 'Verrijs, doden', ic: 'skull', cost: 80, cd: 55, r: 3, awe: 12, tgt: 'any', d: 'Drie schimmenlegers klimmen uit het graf, 65 seconden lang.', ops: [['summon', 'shade', 3, 65]] },
      { id: 'poort', n: 'Poort van de onderwereld', ic: 'gate', cost: 230, cd: 170, r: 6, awe: 34, tgt: 'enemy', d: 'De aarde opent zich. Levenden worden verslonden, schimmen stromen uit.', ops: [['zone', { k: 'portal', t: 18, dps: 28, cdps: 40, spawn: 'shade', every: 4 }]] }] },

  { id: 'hestia', n: 'Hestia', t: 'Hoedster van de haard', dom: 'Huis, gastvrijheid en vuur', c: '#ff6a4d', fem: 1, city: 'Delos',
    pro: ['Trouw van je volk +6', 'Bouwen kost 5% minder', 'Steden zijn 10% taaier'], con: ['Eén leger minder', 'Legers vallen 20% zwakker aan', 'Steden groeien 10% trager'],
    m: { loy: 6, build: .95, wall: 1.1, cap: -1, atk: .8, growth: .9 }, ai: { war: .15, pious: .8, grow: .95 },
    hero: 'Alkestis', myth: ['Phoenix', 'wing', '#ff8a2f', '#ffe08a'], won: 'Prytaneion',
    lore: 'Elke Griekse stad hield in het prytaneion een vuur voor Hestia brandend. Kolonisten namen er gloeiende kolen van mee.',
    p: [
      { id: 'haard', n: 'Haardvuur', ic: 'flame', cost: 35, cd: 28, r: 9, awe: 6, tgt: 'ocity', d: 'Warmte in elk huis: groei, trouw en 30 seconden hogere productie.', ops: [['loyal', 20], ['cbuff', 'growth', 2, 30], ['cbuff', 'prod', 1.5, 30]] },
      { id: 'xenia', n: 'Gastvrijheid', ic: 'bread', cost: 60, cd: 38, r: 9, awe: 12, tgt: 'ecity', d: 'De heilige gastvrijheid opent deuren. Neutrale dorpen luisteren graag.', ops: [['eloyal', 8]] },
      { id: 'vlam', n: 'Heilige vlam', ic: 'fire', cost: 75, cd: 48, r: 7, awe: 10, tgt: 'any', d: 'Een kring van vuur verbrandt vijanden en verwarmt de jouwen.', ops: [['zone', { k: 'hearth', t: 16, dps: 20, heal: 12 }]] },
      { id: 'eeuwig', n: 'Eeuwige vlam', ic: 'hearth', cost: 200, cd: 170, r: 0, awe: 0, tgt: 'self', d: 'Al je steden zijn 30 seconden onschendbaar en vol vertrouwen.', ops: [['allshield', 30], ['allloyal', 50], ['allbuff', 'faith', 2, 45], ['awe', 16]] }] },

  { id: 'persephone', n: 'Persephone', t: 'Koningin van twee werelden', dom: 'Lente en dood', c: '#e04fc4', fem: 1, city: 'Lokroi',
    pro: ['Lente en zomer: steden groeien 45% sneller', 'Herfst en winter: legers vallen 25% harder aan'], con: ['Akkers liggen in de winter helemaal stil'],
    m: { dual: 1 }, ai: { war: .5, pious: .6, grow: .7 },
    hero: 'Adonis', myth: ['Schimmenhert', 'beast', '#4a3a5c', '#e04fc4'], won: 'Heiligdom te Lokroi',
    lore: 'Ze at granaatappelpitten in de onderwereld. Daarom brengt ze elk jaar een deel van de tijd bij Hades door.',
    p: [
      { id: 'lente', n: 'Lentebloei', ic: 'flower', cost: 40, cd: 30, r: 9, awe: 9, tgt: 'ocity', d: 'Bloemen overal: graan, groei en genezing.', ops: [['res', 'food', 55], ['cbuff', 'growth', 2.4, 35], ['heal', 90], ['loyal', 10]] },
      { id: 'granaat', n: 'Granaatappel', ic: 'pome', cost: 60, cd: 38, r: 9, awe: 16, tgt: 'ecity', d: 'Wie proeft, is gebonden. Een vreemde stad raakt aan jou gehecht.', ops: [['eloyal', 22]] },
      { id: 'dodendans', n: 'Dodendans', ic: 'soul', cost: 85, cd: 55, r: 5, awe: 11, tgt: 'enemy', d: 'Schimmen dansen door het leger: schade, traagheid en twee schimmenlegers.', ops: [['zone', { k: 'roots', t: 9, dps: 10, slow: .4 }], ['summon', 'shade', 2, 50]] },
      { id: 'wissel', n: 'Wisseling der seizoenen', ic: 'season', cost: 200, cd: 170, r: 0, awe: 0, tgt: 'self', d: 'Lente bij jou, winter bij hen. Je groeit en oogst terwijl zij verstijven.', ops: [['allcurse', 'food', .15, 45], ['allslow', .65, 40], ['allbuff', 'food', 2, 45], ['allbuff', 'growth', 2, 45]] }] },

  { id: 'hekate', n: 'Hekate', t: 'Heerseres van de kruispunten', dom: 'Magie en nacht', c: '#5a4be0', fem: 1, city: 'Lagina',
    pro: ['Wonderen kosten 20% minder devotie', 'Wonderen zijn 20% sneller weer klaar'], con: ['Legers hebben 8% minder weerstand', 'Groeven en mijnen -10%'],
    m: { cost: .8, cd: .8, hp: .92, ore: .9 }, ai: { war: .5, pious: .8, grow: .7 },
    hero: 'Medea', myth: ['Hellehond', 'beast', '#231c33', '#7dffb0'], won: 'Heiligdom te Lagina',
    lore: 'Grieken zetten beeldjes van een drievoudige Hekate op kruispunten en brachten haar er bij nieuwe maan eten.',
    p: [
      { id: 'fakkels', n: 'Toverfakkels', ic: 'torch', cost: 40, cd: 20, r: 3.4, awe: 8, tgt: 'enemy', d: 'Groen vuur dat blijft kleven.', ops: [['dmg', 45, 80], ['zone', { k: 'witchfire', t: 7, dps: 13, cdps: 16 }]] },
      { id: 'zwijnen', n: 'Zwijnentoverij', ic: 'pig', cost: 60, cd: 42, r: 4.5, awe: 10, tgt: 'eunit', d: 'De les van Kirke: vijandige soldaten worden 12 seconden varkens.', ops: [['pig', 12]] },
      { id: 'kruispunt', n: 'Vloek der kruispunten', ic: 'key', cost: 75, cd: 60, r: 9, awe: 10, tgt: 'ecity', d: 'De god van deze stad kan 40 seconden geen wonderen doen.', ops: [['silence', 40], ['eloyal', 15]] },
      { id: 'nacht', n: 'Nacht van Hekate', ic: 'moon', cost: 200, cd: 160, r: 0, awe: 0, tgt: 'self', d: 'Drie manen rijzen. Je steelt devotie van elke rivaal en hun volk beeft.', ops: [['stealfaith', .4], ['allcurse', 'faith', .4, 40], ['allshock', 12], ['awe', 14]] }] },
];

// Mythologische verhoudingen bij de start van het spel
const BONDS = { 'zeus,hera': -15, 'ares,aphrodite': 45, 'athena,ares': -45, 'demeter,hades': -55, 'demeter,persephone': 65, 'hades,persephone': 35,
  'athena,poseidon': -35, 'apollo,artemis': 65, 'hephaistos,ares': -40, 'hephaistos,aphrodite': -20, 'hermes,apollo': 25, 'hera,dionysos': -40, 'zeus,athena': 40,
  'zeus,poseidon': -20, 'zeus,hades': -15, 'hestia,zeus': 25, 'hestia,hera': 25, 'hekate,persephone': 40, 'hekate,demeter': 30, 'hera,aphrodite': -30, 'athena,aphrodite': -25, 'hera,hephaistos': -30, 'dionysos,hephaistos': 30, 'hermes,zeus': 25 };

const RES = { food: 'Graan', marble: 'Marmer', bronze: 'Brons', faith: 'Devotie' };

// s = voetafdruk in tegels, lvl = minimaal stadsniveau, max = per stadsniveau
const BLD = {
  huis: { n: 'Huis', s: 1, t: 5, cost: {}, d: 'Je volk bouwt huizen vanzelf op vlakke grond.' },
  boerderij: { n: 'Akker', s: 2, t: 8, cost: { marble: 22 }, max: [4, 6, 8, 10], w: 8, ic: 'wheat', d: 'Graan. Levert meer op vruchtbare grond, bijna niets in de winter.' },
  groeve: { n: 'Marmergroeve', s: 2, t: 10, cost: { marble: 35 }, max: [2, 3, 4, 5], w: 8, ic: 'block', need: 'marble', d: 'Marmer. Moet naast een witte marmerader staan.' },
  mijn: { n: 'Bronsmijn', s: 2, t: 10, cost: { marble: 40 }, max: [2, 3, 4, 5], w: 8, ic: 'ingot', need: 'ore', d: 'Brons. Moet naast een koperkleurige ertsader staan.' },
  tempel: { n: 'Tempel', s: 3, t: 18, cost: { marble: 80, bronze: 20 }, max: [1, 2, 3, 4], w: 8, ic: 'temple', d: 'Devotie. Hoe hoger de tempel ligt, hoe meer hij opbrengt. Verspreidt je geloof.' },
  kazerne: { n: 'Kazerne', s: 2, t: 14, cost: { marble: 60, bronze: 25 }, max: [1, 2, 2, 3], w: 4, ic: 'sword', d: 'Hier train je troepen. Plaats voor twee extra legers.' },
  agora: { n: 'Agora', s: 2, t: 12, cost: { marble: 65 }, max: [1, 1, 2, 2], w: 8, lvl: 2, ic: 'coins', d: 'Marktplein. Brons uit handel, meer bij elke stad die je bezit.' },
  haven: { n: 'Haven', s: 2, t: 14, cost: { marble: 60, bronze: 15 }, max: [1, 1, 1, 2], w: 6, ic: 'ship', need: 'coast', d: 'Vis en trieren. Zonder haven varen je legers op trage vlotten.' },
  theater: { n: 'Theater', s: 3, t: 16, cost: { marble: 95, bronze: 35 }, max: [0, 1, 1, 1], w: 6, lvl: 2, ic: 'mask', d: 'Trouw in deze stad en ontzag bij je buren.' },
  orakel: { n: 'Orakel', s: 2, t: 16, cost: { marble: 80, faith: 60 }, max: [0, 1, 1, 1], w: 4, lvl: 2, ic: 'eye', d: 'Devotie, en je ziet vooraf hoe goden gaan stemmen in de raad.' },
  toren: { n: 'Wachttoren', s: 1, t: 10, cost: { marble: 45, bronze: 15 }, max: [2, 3, 4, 6], w: 2, ic: 'tower', d: 'Schiet op vijanden die te dichtbij komen.' },
  standbeeld: { n: 'Kolossaal beeld', s: 2, t: 20, cost: { marble: 110, bronze: 60 }, max: [0, 1, 1, 2], w: 0, lvl: 2, ic: 'statue', d: 'Straalt ontzag uit: vreemde steden in de buurt gaan in je geloven.' },
  wonder: { n: 'Wereldwonder', s: 4, t: 60, cost: { marble: 380, bronze: 200, faith: 150 }, max: [0, 0, 1, 1], w: 10, lvl: 3, ic: 'crown', one: 1, d: 'Eén per god. Grote sprong in roem, devotie en heerschappij.' },
};
const BLD_ORDER = ['boerderij', 'groeve', 'mijn', 'tempel', 'kazerne', 'haven', 'toren', 'agora', 'theater', 'orakel', 'standbeeld', 'wonder'];

const UNIT = {
  hoplet: { n: 'Hoplieten', men: 12, hp: 21, atk: 1.0, rng: 1.5, spd: 1.35, cost: { food: 40, bronze: 30 }, t: 14, pop: 8, ic: 'shield', beats: 'ruiter', d: 'Muur van schilden. Sterk tegen ruiterij.' },
  boog: { n: 'Boogschutters', men: 10, hp: 12, atk: 1.05, rng: 6, spd: 1.45, cost: { food: 40, bronze: 25 }, t: 13, pop: 7, ic: 'arrow', beats: 'hoplet', d: 'Grote afstand, dun harnas. Sterk tegen hoplieten.' },
  ruiter: { n: 'Ruiterij', men: 6, hp: 33, atk: 2.3, rng: 1.6, spd: 2.4, cost: { food: 65, bronze: 45 }, t: 18, pop: 6, ic: 'horse', beats: 'boog', d: 'Snel. Rijdt boogschutters onder de voet.' },
  ram: { n: 'Belegeraars', men: 2, hp: 110, atk: 2.5, rng: 5, spd: .95, siege: 11, cost: { food: 30, marble: 60, bronze: 55 }, t: 22, pop: 5, ic: 'ram', d: 'Katapulten. Slopen muren, weerloos tegen troepen.' },
  held: { n: 'Held', men: 1, hp: 430, atk: 27, rng: 1.7, spd: 1.8, siege: 1.4, cost: { food: 80, bronze: 60, faith: 90 }, t: 25, pop: 1, ic: 'helm', rank: 2, one: 1, d: 'Eén tegelijk. Wordt sterker met elke overwinning.' },
  myth: { n: 'Mythisch wezen', men: 1, hp: 640, atk: 33, rng: 1.9, spd: 1.6, siege: 1.8, cost: { food: 100, bronze: 90, faith: 110 }, t: 30, pop: 2, ic: 'beast', rank: 3, d: 'Een schepsel dat alleen jouw naam gehoorzaamt.' },
  // opgeroepen en neutrale wezens
  wolf: { n: 'Wolvenroedel', men: 6, hp: 21, atk: 1.7, rng: 1.4, spd: 2.5, sum: 1 },
  boar: { n: 'Kalydonisch zwijn', men: 1, hp: 700, atk: 30, rng: 2, spd: 1.7, siege: 3, sum: 1 },
  spartoi: { n: 'Spartoi', men: 8, hp: 24, atk: 1.5, rng: 1.5, spd: 1.6, sum: 1 },
  maenad: { n: 'Maenaden', men: 8, hp: 17, atk: 2, rng: 1.4, spd: 2.1, sum: 1 },
  shade: { n: 'Schimmen', men: 8, hp: 21, atk: 1.4, rng: 1.5, spd: 1.6, sum: 1 },
  avatar: { n: 'Ares zelf', men: 1, hp: 1700, atk: 85, rng: 2.6, spd: 2, siege: 2, sum: 1 },
  talos: { n: 'Talos', men: 1, hp: 1900, atk: 52, rng: 2.6, spd: 1.25, siege: 3.2, sum: 1 },
  monster: { n: 'Monster', men: 1, hp: 850, atk: 30, rng: 2.2, spd: 1.5, siege: 1, sum: 1 },
  typhon: { n: 'Typhon', men: 1, hp: 2600, atk: 70, rng: 3, spd: 1.3, siege: 3, sum: 1 },
};
const TRAIN = ['hoplet', 'boog', 'ruiter', 'ram', 'held', 'myth'];

const MONSTERS = [
  { n: 'Hydra van Lerna', k: 'hydra', c: '#4f8a4a', rel: 'gif' }, { n: 'Leeuw van Nemea', k: 'lion', c: '#d2a24a', rel: 'vacht' },
  { n: 'Minotauros', k: 'mino', c: '#7a4a35', rel: 'draad' }, { n: 'Medusa', k: 'gorgon', c: '#6fa58a', rel: 'hoofd' }, { n: 'Chimaira', k: 'chim', c: '#b5562f', rel: 'vuur' }];
const RELICS = {
  gif: { n: 'Gif van de Hydra', d: 'Je legers vallen 12% harder aan.', m: { atk: 1.12 } },
  vacht: { n: 'Nemeïsche leeuwenhuid', d: 'Je legers hebben 12% meer weerstand.', m: { hp: 1.12 } },
  draad: { n: 'Draad van Ariadne', d: 'Je legers bewegen 20% sneller.', m: { spd: 1.2 } },
  hoofd: { n: 'Hoofd van Medusa', d: 'Je muren en steden zijn 25% sterker.', m: { wall: 1.25 } },
  vuur: { n: 'Vuur van de Chimaira', d: 'Je wonderen treffen 20% harder.', m: { mir: 1.2 } },
};

// Gunsten: bij elke nieuwe rang kies je er één
const RANKS = ['Vergeten god', 'Aanbeden god', 'Vereerde god', 'Gevreesde god', 'Grote Olympiër', 'Kandidaat voor de troon'];
const RANK_AT = [0, 140, 450, 1050, 2000, 3300];
const BOONS = [
  { id: 'zaad', n: 'Gezegend zaaigoed', ic: 'wheat', d: 'Akkers +25%.', m: { food: 1.25 } },
  { id: 'wieg', n: 'Wieg der volkeren', ic: 'house', d: 'Steden groeien 25% sneller.', m: { growth: 1.25 } },
  { id: 'steen', n: 'Handen van steen', ic: 'block', d: 'Bouwen kost 20% minder.', m: { build: .8 } },
  { id: 'ader', n: 'Diepe aders', ic: 'ingot', d: 'Groeven en mijnen +30%.', m: { ore: 1.3 } },
  { id: 'koor', n: 'Koor van priesters', ic: 'temple', d: 'Tempels en gebed +25% devotie.', m: { faith: 1.25 } },
  { id: 'mare', n: 'Mare over zee', ic: 'horn', d: 'Vreemde steden bekeer je 35% sneller.', m: { awe: 1.35 } },
  { id: 'brons', n: 'Gehard brons', ic: 'sword', d: 'Legers vallen 15% harder aan.', m: { atk: 1.15 } },
  { id: 'falanx', n: 'Heilige falanx', ic: 'shield', d: 'Legers hebben 18% meer weerstand.', m: { hp: 1.18 } },
  { id: 'cyclo', n: 'Cyclopische muren', ic: 'tower', d: 'Muren en steden 40% sterker.', m: { wall: 1.4 } },
  { id: 'nectar', n: 'Nectar en ambrozijn', ic: 'cup', d: 'Wonderen kosten 15% minder.', m: { cost: .85 } },
  { id: 'echo', n: 'Echo van de berg', ic: 'horn', d: 'Wonderen zijn 20% sneller klaar.', m: { cd: .8 } },
  { id: 'macht', n: 'Rauwe oerkracht', ic: 'bolt', d: 'Wonderen treffen 25% harder.', m: { mir: 1.25 } },
  { id: 'wind', n: 'Wind van Aiolos', ic: 'wave', d: 'Legers 15% sneller, vloten 30%.', m: { spd: 1.15, naval: 1.3 } },
  { id: 'strat', n: 'Veldheren', ic: 'helm', d: 'Twee legers extra.', m: { cap: 2 } },
  { id: 'soldij', n: 'Krijgersadel', ic: 'coins', d: 'Troepen kosten 25% minder.', m: { train: .75 } },
  { id: 'wet', n: 'Wetten van Solon', ic: 'scroll', d: 'Trouw +12 in al je steden.', m: { loy: 12 } },
  { id: 'gaia', n: 'Zegen van Gaia', ic: 'island', d: 'Land vormen kost de helft.', m: { terra: .5 } },
  { id: 'offer', n: 'Bloedoffer', ic: 'skull', d: 'Devotie +45%, maar steden groeien 20% trager.', m: { faith: 1.45, growth: .8 }, risk: 1 },
  { id: 'hybris', n: 'Hybris', ic: 'crown', d: 'Legers +30% aanval, maar trouw -15.', m: { atk: 1.3, loy: -15 }, risk: 1 },
  { id: 'pact', n: 'Pact met de Titanen', ic: 'giant', d: 'Wonderen +50% kracht, maar 20% duurder.', m: { mir: 1.5, cost: 1.2 }, risk: 1 },
  { id: 'schat', n: 'Hoorn des overvloeds', ic: 'purse', d: 'Meteen 200 graan, 160 marmer en 120 brons.', give: { food: 200, marble: 160, bronze: 120 } },
];

// Gebeden van stervelingen. Elke keuze: [knop, kosten, effect-functienaam-argumenten]
// eff: loy = trouw in de stad, fame = roem, res = voorraad, pop = factor, awe = ontzag rondom, unit = leger
const PRAYERS = [
  { id: 'droogte', q: '{c} smeekt om regen. De putten staan droog en de priesters wijzen naar de hemel.', ch: [['Laat het regenen', { faith: 30 }, { loy: 22, fame: 22, res: { food: 60 } }], ['Eis eerst een offer', {}, { loy: -12, res: { faith: 40 } }], ['Zwijg', {}, { loy: -8 }]] },
  { id: 'bruid', q: 'Een jong stel in {c} vraagt je zegen. Hun families staan elkaar naar het leven.', ch: [['Zegen het huwelijk', { faith: 20 }, { loy: 14, pop: 1.12, fame: 14 }], ['Laat de families vechten', {}, { loy: -10, res: { bronze: 45 } }]] },
  { id: 'profeet', q: 'Een valse profeet in {c} beweert dat jij niet bestaat. Er luisteren mensen naar hem.', ch: [['Straf hem in het openbaar', { faith: 25 }, { loy: 8, awe: 14, fame: 20 }], ['Verschijn hem in een droom', { faith: 45 }, { loy: 26, fame: 30 }], ['Lach erom', {}, { loy: -14 }]] },
  { id: 'schip', q: 'Vissers uit {c} zijn vermist op zee. De vrouwen branden wierook op het strand.', ch: [['Breng ze thuis', { faith: 28 }, { loy: 18, fame: 18, res: { food: 35 } }], ['Geef ze aan de zee', {}, { loy: -10, res: { faith: 30 } }]] },
  { id: 'steen', q: 'Bouwmeesters in {c} willen je een beeld schenken, maar het marmer raakt op.', ch: [['Schenk marmer', { marble: 50 }, { loy: 16, fame: 38 }], ['Laat ze het in hout doen', {}, { loy: -3, fame: 6 }]] },
  { id: 'wees', q: 'Oorlogswezen uit het binnenland kloppen aan bij {c}. De graanschuren zijn krap.', ch: [['Voed ze', { food: 60 }, { pop: 1.18, loy: 10, fame: 16 }], ['Maak er soldaten van', { food: 30 }, { unit: 'hoplet', loy: -8 }], ['Stuur ze weg', {}, { loy: -6 }]] },
  { id: 'wijn', q: '{c} wil drie dagen feesten ter ere van jou. Er zal niet gewerkt worden.', ch: [['Drink mee', { food: 45 }, { loy: 28, fame: 14 }], ['Terug aan het werk', {}, { loy: -9, res: { marble: 40 } }]] },
  { id: 'moord', q: 'Een koopman in {c} doodde zijn gast. De heilige gastvrijheid is geschonden.', ch: [['Stuur de Erinyen', { faith: 30 }, { loy: 12, awe: 12, fame: 20 }], ['Neem zijn bezit', {}, { loy: -7, res: { bronze: 60 } }]] },
  { id: 'hovaardij', q: 'Een weefster uit {c} zegt dat ze beter is dan de goden. Ze heeft gelijk ook.', ch: [['Verander haar in een spin', { faith: 20 }, { awe: 18, loy: -6, fame: 18 }], ['Maak haar jouw priesteres', { faith: 35 }, { loy: 18, fame: 28 }]] },
  { id: 'ziekte', q: 'Koorts in {c}. De eersten zijn al begraven buiten de poort.', ch: [['Genees de zieken', { faith: 40 }, { loy: 24, fame: 26 }], ['Sluit de poorten', {}, { pop: .85, loy: -4 }]] },
  { id: 'veldheer', q: 'Een veteraan in {c} zag jou in een droom en verzamelt krijgers in jouw naam.', ch: [['Geef hem wapens', { bronze: 40 }, { unit: 'hoplet', loy: 6, fame: 10 }], ['Laat hem rusten', {}, { loy: 5 }]] },
  { id: 'schat', q: 'Kinderen uit {c} vonden een kist uit de tijd van de Titanen.', ch: [['Open de kist', {}, { gamble: 1 }], ['Offer hem in de tempel', {}, { res: { faith: 45 }, fame: 12 }]] },
];

// Voorstellen in de raad van Olympus
const COUNCIL = [
  { id: 'spelen', n: 'De Olympische Spelen', d: 'Elke god legt 40 brons in. De god met het trouwste volk wint 160 roem en 100 devotie.', ic: 'laurel' },
  { id: 'bestand', n: 'Ekecheiria, het heilige bestand', d: 'Steden kunnen 75 seconden niet worden aangevallen.', ic: 'dove' },
  { id: 'vloed', n: 'De vloed van Deukalion', d: 'De zee stijgt een minuut lang. Wat laag aan de kust ligt, verdrinkt.', ic: 'wave' },
  { id: 'typhon', n: 'Ontketen Typhon', d: 'Het monster dat zelfs Zeus vreesde, valt de sterkste god aan.', ic: 'giant' },
  { id: 'tol', n: 'Tol op de hoogmoed', d: 'De wonderen van de sterkste god kosten twee minuten lang 60% meer.', ic: 'chain' },
  { id: 'prometheus', n: 'Het vuur van Prometheus', d: 'Alle steden werken anderhalve minuut 40% harder, maar geloven minder in goden: trouw -15.', ic: 'fire' },
  { id: 'goud', n: 'Een gouden eeuw', d: 'Alle steden groeien anderhalve minuut twee keer zo snel.', ic: 'sun' },
  { id: 'moirai', n: 'De schaar van de Moirai', d: 'De schikgodinnen halveren het grootste leger van de sterkste god.', ic: 'scissors' },
];

const CONQUEST = [
  { id: 'bekeer', n: 'Bekeer de stad', d: 'Je krijgt de stad, maar het volk mort: trouw begint laag.', ic: 'temple' },
  { id: 'plunder', n: 'Plunder en brand', d: 'Grote buit en roem. De stad verdwijnt van de kaart, buren vrezen je.', ic: 'fire' },
  { id: 'genade', n: 'Toon genade', d: 'Je krijgt de stad met hogere trouw en alle goden waarderen het, maar je geeft 60 graan en 40 devotie.', ic: 'dove' },
];

const SEASONS = ['Lente', 'Zomer', 'Herfst', 'Winter'];
const SEASON_FOOD = [1, 1.25, 1.1, .4];
const CITY_LVL = ['Dorp', 'Stad', 'Polis', 'Metropool'];
const CITY_POP = [0, 55, 115, 190];
const CITY_R = [7, 8, 9.5, 11];
const HOUSE_MAX = [8, 13, 19, 26];
const HOUSE_CAP = [6, 8, 9.5, 11];
const FOCUS = {
  balans: { n: 'In balans', d: 'Geen nadruk.', m: {} },
  oogst: { n: 'Oogst', d: 'Graan +35%, groei +20%, devotie −20%.', m: { food: 1.35, growth: 1.2, faith: .8 } },
  ambacht: { n: 'Ambacht', d: 'Marmer en brons +40%, trouw -6.', m: { ore: 1.4, loy: -6 } },
  vroomheid: { n: 'Vroomheid', d: 'Devotie +40%, trouw +6, marmer en brons −25%.', m: { faith: 1.4, loy: 6, ore: .75 } },
  oorlog: { n: 'Krijg', d: 'Trainen 50% sneller, stad 30% taaier, groei −25%.', m: { trainT: .5, wall: 1.3, growth: .75 } },
};
const NAMES = ['Mykene', 'Naxos', 'Rhodos', 'Samos', 'Milete', 'Knossos', 'Megara', 'Chalkis', 'Paros', 'Andros', 'Kos', 'Lindos', 'Pylos', 'Tiryns', 'Phokaia', 'Smyrna', 'Thasos', 'Melos', 'Syrakuse', 'Kroton', 'Tarente', 'Kyrene', 'Byzantion', 'Abdera', 'Chios', 'Lesbos', 'Aigina', 'Ithaka', 'Phaistos', 'Troizen', 'Larisa', 'Pella', 'Amphipolis', 'Olynthos', 'Gela', 'Akragas', 'Selinous', 'Massalia', 'Emporion', 'Sinope', 'Trapezous', 'Halikarnassos', 'Knidos', 'Priene', 'Kolophon', 'Teos'];
