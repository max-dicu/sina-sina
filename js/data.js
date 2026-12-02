'use strict';
// THE SINA SINA RESTAURANT – Daten: Zutaten, Rezepte, Gäste, Shop, Erfolge
(function () {
  const D = window.SS = window.SS || {};
  // step: wo die Zutat verarbeitet wird (cut = Schneidebrett, grill, pan = Pfanne, boil = Topf, fry = Fritteuse, null = direkt verwendbar)
  // shape: wie sie aussieht · col: Rohfarbe · cook: Farbe gar · price: Einkaufspreis
  D.ING = [
    ['broetchen', 'Brötchen', 'bun', 0xd89a4a, null, null, 2], ['brot', 'Brot', 'bread', 0xc8904a, 'cut', null, 2], ['teig', 'Pizzateig', 'dough', 0xf0dca8, null, null, 2],
    ['kaese', 'Käse', 'cheese', 0xf2c23a, 'cut', null, 2], ['tomate', 'Tomaten', 'tomato', 0xd8281a, 'cut', null, 1], ['salat', 'Salat', 'lettuce', 0x5ab83a, 'cut', null, 1],
    ['zwiebel', 'Zwiebeln', 'onion', 0xe8d8c8, 'cut', null, 1], ['gurke', 'Gurken', 'cucumber', 0x3a7a2a, 'cut', null, 1], ['kartoffel', 'Kartoffeln', 'potato', 0xc8a058, 'fry', 0xf0c040, 1],
    ['fleisch', 'Fleisch', 'patty', 0xb83a3a, 'grill', 0x5a2a14, 3], ['huhn', 'Hähnchen', 'chicken', 0xf0c8a8, 'grill', 0xc8803a, 3], ['fisch', 'Fisch', 'fish', 0xc8d0d8, 'pan', 0xd8a060, 3],
    ['ei', 'Eier', 'egg', 0xf4ecd8, 'pan', 0xfff4e0, 1], ['nudeln', 'Nudeln', 'noodles', 0xf0d890, 'boil', 0xf8e4a0, 2], ['reis', 'Reis', 'rice', 0xf4f0e4, 'boil', 0xffffff, 1],
    ['sauce', 'Tomatensauce', 'sauce', 0xc8301a, null, null, 1], ['pilze', 'Pilze', 'mushroom', 0xc8b090, 'cut', null, 2], ['speck', 'Speck', 'bacon', 0xd87a6a, 'pan', 0x9a3a1a, 2],
    ['wurst', 'Würstchen', 'sausage', 0xd88a7a, 'grill', 0x8a3a1a, 2], ['schoko', 'Schokolade', 'choco', 0x5a2a14, null, null, 2], ['erdbeere', 'Erdbeeren', 'berry', 0xe8203a, 'cut', null, 2],
    ['eis', 'Vanilleeis', 'icecream', 0xfff4d8, null, null, 2],
    // aus deinem Universum
    ['carolinaSpeck', 'Carolina-Speck', 'bacon', 0xf0e0a8, 'pan', 0xd8a840, 4], ['walrossfleisch', 'Walrossfleisch', 'patty', 0x8a4a5a, 'grill', 0x3a1a1a, 5], ['alienKaese', 'Alien-Käse', 'cheese', 0x6aff6a, 'cut', null, 4],
    ['ninaNudeln', 'Nina-Nudeln', 'noodles', 0xe8a0c0, 'boil', 0xf0b8d0, 3], ['puschaPilze', 'Pusha-Pilze', 'mushroom', 0x8a5ad8, 'cut', null, 3], ['ruslanWurst', 'Ruslan-Würstchen', 'sausage', 0xc85a3a, 'grill', 0x6a1a0a, 4],
    ['viktorSauce', 'Viktor-Sauce', 'sauce', 0x3a3a4a, null, null, 3], ['richardBrot', 'Richard-Brot', 'bread', 0x8a5a2a, 'cut', null, 3], ['danielGewuerz', 'Daniel-Gewürze', 'spice', 0xe87a1a, null, null, 3],
    ['verschluckerFleisch', 'Verschlucker-Fleisch', 'patty', 0xd88aa8, 'grill', 0x7a3a4a, 6]
  ].map(([id, n, shape, col, step, cook, price]) => ({ id, n, shape, col, step, cook, price }));
  D.ING_BY = {}; for (const i of D.ING) D.ING_BY[i.id] = i;
  // Rezepte: c = Behälter (teller | schale), oven = muss in den Ofen (Pizza/Auflauf), need = Zutaten (verarbeitet)
  const R = (id, n, type, need, price, o) => Object.assign({ id, n, type, need, price, c: type === 'soup' || type === 'bowl' || type === 'dessert' || type === 'salad' ? 'schale' : 'teller', oven: type === 'pizza' || type === 'gratin', unlock: 0 }, o || {});
  D.REC = [
    R('burger', 'Klassik-Burger', 'burger', ['broetchen', 'fleisch', 'salat'], 14, { start: 1 }), R('kaeseburger', 'Käseburger', 'burger', ['broetchen', 'fleisch', 'kaese'], 16, { start: 1 }),
    R('pommes', 'Pommes', 'plate', ['kartoffel'], 7, { start: 1 }), R('salatteller', 'Gemischter Salat', 'salad', ['salat', 'tomate', 'gurke'], 9, { start: 1 }),
    R('margherita', 'Pizza Margherita', 'pizza', ['teig', 'sauce', 'kaese'], 15, { start: 1 }), R('spiegelei', 'Spiegelei auf Brot', 'plate', ['brot', 'ei'], 8, { start: 1 }),
    R('baconburger', 'Bacon-Burger', 'burger', ['broetchen', 'fleisch', 'speck', 'kaese'], 20, { unlock: 60 }), R('chickenburger', 'Chicken-Burger', 'burger', ['broetchen', 'huhn', 'salat', 'tomate'], 19, { unlock: 60 }),
    R('fischteller', 'Fisch mit Pommes', 'plate', ['fisch', 'kartoffel'], 18, { unlock: 80 }), R('nudelsauce', 'Nudeln mit Tomatensauce', 'bowl', ['nudeln', 'sauce'], 13, { unlock: 50 }),
    R('pilzpizza', 'Pilzpizza', 'pizza', ['teig', 'sauce', 'kaese', 'pilze'], 18, { unlock: 70 }), R('wurstpizza', 'Würstchen-Pizza', 'pizza', ['teig', 'sauce', 'kaese', 'wurst'], 19, { unlock: 80 }),
    R('reisteller', 'Hähnchen mit Reis', 'plate', ['huhn', 'reis'], 17, { unlock: 70 }), R('omelett', 'Pilz-Omelett', 'plate', ['ei', 'pilze', 'zwiebel'], 12, { unlock: 50 }),
    R('currywurst', 'Currywurst mit Pommes', 'plate', ['wurst', 'kartoffel', 'sauce'], 15, { unlock: 60 }), R('tomatensuppe', 'Tomatensuppe', 'soup', ['tomate', 'zwiebel', 'sauce'], 10, { unlock: 40 }),
    R('nudelauflauf', 'Nudelauflauf', 'gratin', ['nudeln', 'kaese', 'speck'], 18, { unlock: 90 }), R('sandwich', 'Käse-Sandwich', 'sandwich', ['brot', 'kaese', 'tomate'], 9, { unlock: 30 }),
    R('club', 'Club-Sandwich', 'sandwich', ['brot', 'huhn', 'speck', 'salat'], 17, { unlock: 90 }), R('eisbecher', 'Erdbeer-Eisbecher', 'dessert', ['eis', 'erdbeere'], 9, { unlock: 40 }),
    R('schokoeis', 'Schoko-Eis', 'dessert', ['eis', 'schoko'], 9, { unlock: 40 }), R('doppelburger', 'Doppel-Burger', 'burger', ['broetchen', 'fleisch', 'fleisch', 'kaese'], 24, { unlock: 120 }),
    R('fischsandwich', 'Fisch-Sandwich', 'sandwich', ['brot', 'fisch', 'salat'], 14, { unlock: 70 }), R('bratkartoffeln', 'Bratkartoffeln mit Ei', 'plate', ['kartoffel', 'ei', 'speck'], 13, { unlock: 60 }),
    // Universum-Gerichte
    R('walrossburger', 'Walross-Burger', 'burger', ['broetchen', 'walrossfleisch', 'zwiebel', 'kaese'], 30, { unlock: 150, fav: 'walross' }),
    R('carolinapizza', 'Carolina-Speck-Pizza', 'pizza', ['teig', 'sauce', 'carolinaSpeck', 'kaese'], 32, { unlock: 160, fav: 'carolina' }),
    R('aliensuppe', 'Alien-Nudelsuppe', 'soup', ['nudeln', 'alienKaese', 'pilze'], 28, { unlock: 140, fav: 'alien' }),
    R('verschluckerplatte', 'Verschlucker-Spezialplatte', 'plate', ['verschluckerFleisch', 'kartoffel', 'wurst', 'ei'], 45, { unlock: 220, fav: 'verschlucker' }),
    R('ruslanburger', 'Ruslan-Riesenburger', 'burger', ['broetchen', 'ruslanWurst', 'fleisch', 'speck', 'kaese'], 38, { unlock: 200, fav: 'ruslan' }),
    R('ninaauflauf', 'Nina-Nudelauflauf', 'gratin', ['ninaNudeln', 'kaese', 'pilze'], 30, { unlock: 150, fav: 'nina' }),
    R('pushamenue', 'Pusha-Spezialmenü', 'bowl', ['puschaPilze', 'eis', 'wurst'], 27, { unlock: 140, fav: 'pusha' }),
    R('viktorpasta', 'Viktors schwarze Pasta', 'bowl', ['nudeln', 'viktorSauce', 'zwiebel'], 26, { unlock: 130, fav: 'viktor' }),
    R('richardplatte', 'Richards Kämpferplatte', 'plate', ['richardBrot', 'fleisch', 'ei', 'speck'], 30, { unlock: 160, fav: 'richard' }),
    R('danielcurry', 'Daniels Scharfes Curry', 'bowl', ['reis', 'huhn', 'danielGewuerz'], 26, { unlock: 130, fav: 'daniel' }),
    R('masikfisch', 'Masiks Fischplatte', 'plate', ['fisch', 'fisch', 'reis'], 24, { unlock: 110, fav: 'masik' }),
    R('backroomssuppe', 'Backrooms-Suppe (gelblich)', 'soup', ['nudeln', 'ei', 'zwiebel'], 22, { unlock: 110, fav: 'nina2' }),
    R('alienpizza', 'Alien-Pizza', 'pizza', ['teig', 'alienKaese', 'puschaPilze', 'viktorSauce'], 36, { unlock: 190, fav: 'alien' }),
    R('walrossplatte', 'Walross-Riesenportion', 'plate', ['walrossfleisch', 'walrossfleisch', 'kartoffel', 'fisch'], 48, { unlock: 240, fav: 'walross' }),
    R('carolinaeis', 'Carolinas Speck-Eis', 'dessert', ['eis', 'carolinaSpeck', 'schoko'], 25, { unlock: 150, fav: 'carolina' }),
    R('sinasinateller', 'Sina-Sina-Teller', 'plate', ['richardBrot', 'carolinaSpeck', 'walrossfleisch', 'danielGewuerz'], 55, { unlock: 300 }),
    R('universumburger', 'Universums-Burger', 'burger', ['broetchen', 'verschluckerFleisch', 'alienKaese', 'ruslanWurst', 'viktorSauce'], 60, { unlock: 350 })
  ];
  D.REC_BY = {}; for (const r of D.REC) D.REC_BY[r.id] = r;
  // Gäste: model = wie sie gebaut werden · h = Größe · app = Portionen · pat = Geduld (s) · fav = Lieblingsgerichte · lines = Sprüche
  D.CUST = {
    walross: { n: 'Das Walross', model: 'mdm:walross', h: 1.5, app: [2, 4], pat: 95, tip: 1.3, fav: ['walrossburger', 'walrossplatte', 'fischteller', 'doppelburger', 'burger'], lines: ['ÖÖÖRK! Hunger!', 'Mehr Fleisch! Mehr!', '*schmatz schmatz*', 'Das war … ÖÖRK … nur die Vorspeise.'], bad: 'ÖRK?! Das schmeckt nach Teppich!' },
    pusha: { n: 'Pusha', model: 'mdm:pusha', h: 1.2, app: [1, 2], pat: 80, tip: 1.1, weird: true, fav: ['pushamenue', 'currywurst', 'schokoeis'], lines: ['Wuff! Ich will alles gemischt!', 'Eis mit Wurst. Wuff. Jetzt.', '*wedelt dramatisch*'], bad: 'WUUUUFF?! DAS IST EIN VERBRECHEN!' },
    masik: { n: 'Masik', model: 'mdm:masik', h: .9, app: [1, 1], pat: 70, tip: 1.0, fav: ['masikfisch', 'fischteller', 'fischsandwich'], lines: ['Miau. Fisch.', '*starrt dich an*', 'Mrrrau … endlich.'], bad: 'FFFFFT!' },
    nina: { n: 'Nina', model: 'ch:nina', h: 1.6, app: [1, 2], pat: 55, tip: 1.2, impatient: true, fav: ['ninaauflauf', 'nudelauflauf', 'tomatensuppe'], lines: ['Na, Kinder, wird das heute noch?', 'Meine Walrosse warten draußen.', 'Ach, wie bei Oma!'], bad: 'Das ess ich nicht mal mit dem Besen!' },
    nina2: { n: 'Nina 2 (Backrooms-Oma)', model: 'ch:nina2', h: 1.55, app: [1, 1], pat: 120, tip: 1.5, creepy: true, fav: ['backroomssuppe', 'omelett', 'spiegelei'], lines: ['hehehe … hehe …', 'ich war schon immer hier.', '*summt die Spülmaschine nach*'], bad: 'dann bleib ich eben. für immer.' },
    ruslan: { n: 'Ruslan', model: 'ch:ruslan', h: 2.25, app: [2, 3], pat: 70, tip: 1.1, fav: ['ruslanburger', 'doppelburger', 'baconburger', 'currywurst'], lines: ['Zwei Burger. Nein, drei.', 'Willkommen in MEINEM Restaurant … ach nein, deinem.', 'Gutes Essen. Fast so gut wie meine Garage.'], bad: 'Das bringe ich in meine Garage.' },
    viktor: { n: 'Viktor', model: 'ch:viktor', h: 1.95, app: [1, 1], pat: 75, tip: 1.2, group: ['richard', 'daniel'], fav: ['viktorpasta', 'nudelsauce', 'eisbecher'], lines: ['…', 'Schwarze Sauce. Wie meine Seele.', '*tippt mit langen Fingern auf den Tisch*'], bad: '…!!' },
    richard: { n: 'Richard', model: 'ch:richard', h: 1.85, app: [1, 2], pat: 65, tip: 1.2, group: ['viktor', 'daniel'], fav: ['richardplatte', 'baconburger', 'club'], lines: ['Für Kämpfer nur das Beste!', 'Proteiiiin!', 'Ich habe einen ganzen Markt eingeräumt. Ich hab Hunger.'], bad: 'Das ist schlimmer als Ruslans Kantine!' },
    daniel: { n: 'Daniel', model: 'mdm:daniel', h: 1.7, app: [1, 1], pat: 70, tip: 1.1, group: ['viktor', 'richard'], fav: ['danielcurry', 'reisteller', 'chickenburger'], lines: ['Mehr Gewürz!', 'Scharf? Noch schärfer!', 'Mmmh, das brennt gut.'], bad: 'Zu fad! Viel zu fad!' },
    alien: { n: 'Alien von Carolina', model: 'alien', h: 1.3, app: [1, 2], pat: 85, tip: 1.6, weird: true, fav: ['aliensuppe', 'alienpizza'], lines: ['GLORP. Kombination 7-B, bitte.', 'Erdenspeise … faszinierend.', 'bip bop … lecker.'], bad: 'GLORP?! Ihr Planet hat versagt.' },
    carolina: { n: 'Carolina', model: 'ch:carolina', h: 2.0, app: [2, 3], pat: 80, tip: 1.4, fav: ['carolinapizza', 'carolinaeis', 'nudelauflauf'], lines: ['Mein Speck. In meiner Pizza. Perfekt.', 'Noch eine Portion. Und noch eine.', 'Ihr wart so nett zu mir …'], bad: 'Ich merke mir dein Gesicht.' },
    verschlucker: { n: 'Der Verschlucker', model: 'mdm:bernhard', h: 2.3, app: [3, 6], pat: 90, tip: 1.5, fast: true, fav: ['verschluckerplatte', 'doppelburger', 'walrossplatte', 'pommes'], lines: ['HUNGER.', '*SCHLUUUUCK*', 'Alles. Ich will ALLES.'], bad: 'ICH VERSCHLUCKE DICH GLEICH MIT.' }
  };
  D.CUST_ORDER = ['masik', 'nina', 'richard', 'viktor', 'daniel', 'pusha', 'walross', 'ruslan', 'nina2', 'alien', 'carolina', 'verschlucker'];
  D.CUST_REP = { masik: 0, nina: 0, richard: 0, viktor: 1, daniel: 1, pusha: 2, walross: 3, ruslan: 4, nina2: 5, alien: 6, carolina: 7, verschlucker: 8 };
  // Shop
  D.SHOP = [
    { id: 'tisch3', cat: 'Einrichtung', n: 'Tisch Nr. 3', d: '+1 Tisch mit 2 Plätzen', price: 120 }, { id: 'tisch4', cat: 'Einrichtung', n: 'Tisch Nr. 4', d: '+1 Tisch mit 2 Plätzen', price: 180, need: 'tisch3' },
    { id: 'tisch5', cat: 'Einrichtung', n: 'Großer Tisch', d: '+1 Tisch mit 4 Plätzen (Gruppen!)', price: 320, need: 'tisch4' },
    { id: 'pflanzen', cat: 'Deko', n: 'Pflanzen', d: 'Große Topfpflanzen · Gäste +5 % zufriedener', price: 90 }, { id: 'bilder', cat: 'Deko', n: 'Bilder aus dem Universum', d: 'Bilder von Walross, Ruslan und Carolina · +5 %', price: 110 },
    { id: 'lichterkette', cat: 'Deko', n: 'Lichterketten', d: 'Warme Lichter über dem Gastraum · +5 %', price: 130 }, { id: 'aquarium', cat: 'Deko', n: 'Walross-Aquarium', d: 'Ein Mini-Walross schwimmt im Aquarium · +8 %', price: 260 },
    { id: 'grill2', cat: 'Küche', n: 'Zweiter Grill', d: '2 weitere Grillplätze', price: 200 }, { id: 'turbo', cat: 'Küche', n: 'Turbo-Herd', d: 'Alles gart 35 % schneller', price: 280 },
    { id: 'fritteuse2', cat: 'Küche', n: 'Doppel-Fritteuse', d: '2. Korb in der Fritteuse', price: 160 }, { id: 'ofen2', cat: 'Küche', n: 'Steinofen', d: 'Pizza in halber Zeit', price: 240 },
    { id: 'kuehl', cat: 'Küche', n: 'Großer Kühlschrank', d: 'Zutaten 30 % billiger', price: 220 }, { id: 'messer', cat: 'Küche', n: 'Profi-Messer', d: 'Schneiden doppelt so schnell', price: 150 },
    { id: 'boden2', cat: 'Stil', n: 'Edler Holzboden', d: 'Dunkles Parkett im Gastraum', price: 150 }, { id: 'wand2', cat: 'Stil', n: 'Grüne Tapete', d: 'Klassische Restaurant-Tapete', price: 120 },
    { id: 'terrasse', cat: 'Ausbau', n: 'Anbau: Wintergarten', d: 'Ausbaustufe 2 · großer Glasanbau mit 3 Tischen', price: 600 }, { id: 'lounge', cat: 'Ausbau', n: 'Anbau: Universum-Lounge', d: 'Ausbaustufe 3 · Lounge mit Bühne, 3 Tische, +10 % Trinkgeld', price: 1400, need: 'terrasse' }
  ];
  D.ACH = [
    ['erstes', 'Erstes Gericht serviert'], ['zehn', '10 Gerichte serviert'], ['hundert', '100 Gerichte serviert'], ['verbrannt', 'Etwas verbrannt (passiert den Besten)'], ['perfekt', '5 perfekte Gerichte hintereinander'],
    ['verschlucker', 'Den Verschlucker satt bekommen'], ['walross', 'Ein Walross 3× bedient'], ['alle', 'Alle Gäste aus dem Universum bedient'], ['tausend', '1.000 Münzen verdient'], ['fuenf', '5 Sterne Ruf erreicht'],
    ['entdecker', 'Ein Rezept selbst entdeckt'], ['ausbau', 'Restaurant ausgebaut']
  ];
})();
