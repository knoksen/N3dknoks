# Norge i 3D

Norge i 3D er en interaktiv skrivebordsapp for utforsking av norsk arkitektur. Appen kombinerer 3D-visning, bygningsfaglig informasjon og enkle analyseverktøy i én opplevelse.

## Funksjoner

- Utforsk 10 norske byggverk med utvendig visning og interiør der dette er tilgjengelig.
- Bytt mellom fagfaner med informasjon om konstruksjon, energi og videre forskning.
- Finn bygningsdetaljer med klikkbare 3D-hotspots.
- Undersøk vind og snølast med en visuell klimasimulator.
- Samle PDF-er og bilder i tegningsarkivet, forhåndsvis dem i appen og eksporter prosjektdata som JSON.
- Last inn egne `.glb`- og `.gltf`-modeller ved å dra dem inn i appen.
- Gå rundt i bygget med WASD eller piltastene.
- Bruk snittplan, 3D-måleverktøy og BIM-egenskapsvisning for egne modeller.
- Prøv rollespillet «Veien til Olavsskrinet» i Nidarosdomen.

## Installer for Windows

1. Åpne [siste utgivelse på GitHub Releases](https://github.com/knoksen/N3dknoks/releases/latest).
2. Last ned og kjør `Norge i 3D Setup <versjon>.exe`.
3. Følg installasjonsveiviseren. Du kan velge installasjonsmappe og lage snarveier til skrivebordet og Start-menyen.

Appen ser etter oppdateringer ved oppstart. Når en oppdatering er lastet ned, spør appen om du vil installere den og starte på nytt.

## Bruk egne 3D-modeller

Appen støtter `.glb` og `.gltf`. `.glb` er ofte enklest fordi geometri, materialer og teksturer kan ligge samlet i én fil.

### Fra Revit

Revit-versjoner og eksportverktøy varierer. Bruk en glTF-eksportør som støtter din Revit-versjon. Hvis du ikke har en direkte glTF-eksportør, kan du eksportere modellen i et format som kan åpnes i Blender, og deretter eksportere den som glTF.

Før eksport bør du kontrollere modellens enheter, fjerne unødvendig geometri og sørge for at materialer og teksturer er med.

### Fra Blender

1. Åpne modellen i Blender og kontroller målestokk, orientering og materialer.
2. Velg **File → Export → glTF 2.0**.
3. Velg **glTF Binary (.glb)** for én samlet fil, eller **glTF Separate (.gltf)** hvis du vil beholde eksterne teksturer og binærfiler.
4. Ved `.gltf` må tilhørende `.bin`- og bildefiler bli liggende sammen med `.gltf`-filen.

I appen velger du **Åpne .glb / .gltf** eller drar modellen inn i 3D-visningen. Store modeller kan bruke tid på innlasting.

## Utvikling og bygging

Krev Node.js 22.12 eller nyere.

```powershell
git clone https://github.com/knoksen/N3dknoks.git
cd N3dknoks
npm install
npm start
```

Bygg Windows-installasjonsprogrammet lokalt:

```powershell
npm run dist
```

NSIS-installasjonsprogrammet blir lagt i `dist/`.

## Publiser en ny release

GitHub Actions bygger og publiserer Windows-installasjonsprogrammet når en versjonstag (`v*`) pushes. Workflowen ligger i `.github/workflows/release.yml`; den bruker `GITHUB_TOKEN` til å publisere releasen.

Første oppdatering er forberedt som **v1.0.1** i `package.json` og `package-lock.json`. Commit og push endringene til `main`, og push deretter versjonstaggen:

```powershell
git add README.md package.json package-lock.json
git commit -m "Prepare release v1.0.1"
git push origin main
git tag v1.0.1
git push origin v1.0.1
```

For senere utgivelser oppdaterer du versjonen i begge npm-filene, for eksempel med `npm version 1.0.2 --no-git-tag-version`. Commit og push endringene, opprett en matchende tag (`v1.0.2`), og push taggen. Taggen må samsvare med versjonen i `package.json`.

## Repo

[github.com/knoksen/N3dknoks](https://github.com/knoksen/N3dknoks)
