# Låtens delar – spelet

Pedagogiskt webbspel om **låtdelar** (intro, vers, brygga, refräng, stick, outro, hook,
riff, mellanspel, ad-lib) för musik åk 4–6. Ska ligga på Dannes skolhemsida.

## Vad det är
- **En enda självbärande HTML-fil**: `index.html`. Inga externa filer, inget
  bygge, ingen server. Öppnas med dubbelklick eller laddas upp som den är.
- Fyra lägen: **Ordlista** (lär dig), **Memory** (ord ↔ betydelse), **Bygg låten**
  (placera delarnas namn på rätt textblock i "Regn på rutan"), **Testet** (8 frågor).

## Källa till innehållet
Ordlistan, exemplen, strukturtrappan och låten "Regn på rutan" kommer från Dannes
dokument `Latdelar-ordlista.docx` – texterna är återgivna ordagrant i `DELAR` och `LATEN`.

## Gotchor
- **Färgkoden är genomgående**: varje låtdel har en CSS-variabel `--c-<id>` i `:root`.
  Byter du färg där ändras den i alla fyra lägen. Delens `id` styr allt (`farg(id)`).
- **Ljud AV som standard** (KONFIG.LJUD_PA_START = false) – 25 elevdatorer med ljud
  blir kaos. Web Audio-oscillatorer, aldrig ljudfiler.
- **Distraktorerna i `FRAGOR` är riktiga förväxlingar** (brygga↔stick, hook↔riff,
  intro↔outro), inte slumpade fel. Byt inte ut dem mot slump.
- Fel svar ger alltid en **mikrolektion** (förklaring + delens definition), aldrig bara "fel".
- Svarsalternativens ordning slumpas varje fråga – annars lär sig eleven positionen.
- **Ingen elevdata sparas** utöver rekord i localStorage (`latdelar_*`). Inga namn,
  inget skickas någonstans. Håll det så.
- Touch: allt funkar med tryck (välj kloss → tryck ruta). Drag & släpp finns som bonus
  för mus. Lägg inte in mönster som kräver hover.
- **Chromebook-layouten är hela poängen med v1.1 och får inte brytas**: `.app` är exakt
  `100dvh` hög, `body{overflow:hidden}`, och varje läge fyller resten via `.panel.fyll`
  + `.scrollyta`. Lägg ALDRIG till innehåll som växer sidan nedåt – lägg det i en
  `.scrollyta` i stället. Målskärm: 1366×657 CSS-px (Chromebook), och mindre i en
  inbäddad ram.
- `satMemoryRutnat()` räknar fram det kolumnantal som ger STÖRST kort i den yta som
  finns kvar och låser brädets bredd/höjd i px. Den måste köras efter layout
  (`requestAnimationFrame`) – annars mäter den ett dolt element (0 px).
- Instruktionstexterna (`p.info`) göms automatiskt under 780 px skärmhöjd och visas
  med ❓-knappen. Skriv därför aldrig spelregler som BARA står i `p.info`.
- Öka versionsnumret i `<title>` vid varje leverans.
- Filen heter `index.html` för att GitHub Pages ska servera den på repots rot-URL.

# Övningsappen – ovning.html

Dannes personliga övningsapp (elgitarr, bas, trummor). **Fristående från elevspelet**: delar
ingen kod med `index.html`. Reglerna ovan (Chromebook-layout, ljud av osv.) gäller inte här.

- En självbärande HTML-fil, svenska, tonnamn **B/Bb** (aldrig H). Målskärm: iPad i Safari.
- Vyer: Idag, Pass, Moment, Teori, Mer. Innehållet ligger i `FARD`, `MOMENT`, `DELMAL`, `TEORI` och `FORDJUP`.
- **Teorin är egna texter.** Danne äger The Beato Book, men den är upphovsrättsskyddad och repot är
  publikt: hänvisa till sida och lektion, kopiera aldrig text, tabeller eller diagram därifrån.
- Samma sak gäller PDF:en *3 Things To Practice*: övningarna om femmor och spridda treklanger är egna och
  hänvisar bara till takter (`kurs`). Nya moment läggs sist i `MOMENT`, så att befintliga pass inte ändras.
- Teorifrågornas svar räknas ut med `ton()`, `FORMEL` och `SKAL`, aldrig för hand. Två svar som klingar
  likadant får inte finnas i samma fråga (`klang`), utom i lektionen om enharmonik.
- Teoripassen ligger utanför 60-minuterspasset och får inte ändra ett pågående pass.
- Passet är alltid 25 + 5 + 25 + 5 min. Klockan räknas från tidsstämplar (`fasTid`), aldrig
  med en räknare, eftersom Safari fryser sidan när iPaden låses.
- Ett moment blir "säkrat" först vid godkänt omtest **en annan dag**. `nastaLage()` räknar ut
  nästa steg, `utfall()` sparar det. Omtestets nästa steg ska synas i nästa passförslag (`folj`).
- Ackordmoment med `foljd:1` bedöms som hel följd: flyt, jämn rytm, byten.
- Startprofilen läggs in **en gång** (`S.profil`), fyller bara tomma fält och är preliminär (`S.prel`).
- **Övningens tempo (`it.bpm`) är alltid samma tal som metronomen.** All tempoändring går genom
  `andraBpm()`, som också nollställer bedömningen. Omtestets krav ligger i `it.plan`: spelas det
  långsammare får momentet aldrig säkras (`underTest`), och inte heller med brister (`brister`).
- **"Behärskar redan" respekteras alltid** (`bort`). När tillämpningarna är slut ger `reserv()` en
  svårare teknikövning och i sista hand en egen tillämpning (`typ:'egen'`), alltid sist i blocket.
- `spara(true)` används i bakgrunden och får aldrig skriva över en annan fliks ändringar.
- All data ligger i localStorage-nyckeln `ovning_v1`. Allt som läses in går genom `tvatta()`:
  lägg till nya fält där, annars försvinner de vid omladdning och import.
- Repot är publikt: **skriv aldrig in Dannes nivå eller logg i filen**. Startnivån läggs in via
  adressens `#profil=`-del.
- Låttempon med `cirka:1` är ungefärliga och ska stämmas av av användaren.
- Tabbarnas toner ska ligga i den skala som anges i `tab.sk`. Kontrollera vid ändring.
- Väntar till efter provpassen: greppbräda, låtsegment, uppspelning av övningar, statistik.
- **Kör testerna före varje leverans:** `node --test tester/*.test.js`
  (kräver bara Node). `tester/backup-v1.2.json` är påhittad data och ska fortsätta gå att läsa in.
- **Installerbar (PWA) och nedladdningsbar.** `ovning.html` ska alltid fungera ensam, även från `file://`.
  `ovning.webmanifest`, `ovning-sw.js` och `ovning-*.png` ger bara installation och offline. Service workern
  har scope `ovning.html` och får aldrig utvidgas, eftersom elevspelet ligger i samma mapp.
