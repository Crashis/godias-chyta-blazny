# Godias chytá blázny

Vtipná střílečka do prohlížeče ve stylu Vampire Survivors a Deep Rock Galactic: Survivor. Godias má noční v ústavu U Veselé kliky v Havlíčkově Brodě a všichni pacienti právě utekli.

**Hrát: https://crashis.github.io/godias-chyta-blazny/** (počítač i mobil)

![Úvodní obrazovka](assets/nahled.png)

## Ovládání

| | Počítač | Mobil |
|---|---|---|
| Pohyb | WASD nebo šipky | prst kdekoli na obrazovce |
| Skluz | mezerník | tlačítko s papučí |
| Velká akce | E | tlačítko s megafonem |
| Karty | 1 až 4, R přehodí | klepnutí |
| Pauza | Esc | tlačítko vpravo nahoře |

Zbraně střílejí samy. Postup se ukládá v prohlížeči, v Nastavení jde přenést kódem na jiné zařízení. Na mobilu si hru přes nabídku prohlížeče přidáš na plochu jako aplikaci.

## Vývoj

Čisté ES moduly bez závislostí a bez sestavení.

```
npm start          # http://127.0.0.1:8317
npm test
npm run sim        # robot odehraje směny a vypíše vyvážení
```

`js/data` obsah hry, `js/game` simulace bez DOM, `js/art` kreslení, `js/ui` obrazovky.

## Poznámky

Ústav, personál i pacienti jsou vymyšlení. Skutečný je Brod, brambory a kostlivec Hnát na staré radnici.

Písma Grandstander, Atkinson Hyperlegible a Kalam jsou pod licencí SIL OFL 1.1. Grafika, zvuky i hudba vznikají přímo v kódu.
