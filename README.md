# PhysiAR

PhysiAR is an AR/VR course project adapted from AtlasPhysics. It pairs browser-based physics labs with Hiro-marker AR so students can adjust an experiment, see the apparatus move, and read the result.

## Run locally on Windows

With Node.js installed, run this from the repository folder:

```powershell
npx.cmd --yes http-server . -p 8000
```

Open [PhysiAR on localhost](http://localhost:8000/index%20.html). The entry file is [`index .html`](index%20.html), with a space before `.html`. Keep an internet connection for the browser libraries and marker image.

## Set up the Hiro marker

1. Print the [standard Hiro marker](https://raw.githubusercontent.com/AR-js-org/AR.js/master/data/images/hiro.png) or display it on a second screen.
2. Open an AR experiment from the home screen and allow camera access. Use localhost on the computer running the server, or HTTPS when accessing it from another device.
3. Hold the marker upright in the camera view. For a flat marker, choose **Tabletop** in the orientation controls. In Projectile Motion, open those controls with the gear button.

## Mechanics in AR

Choose **Explore Mechanics in AR** to open Projectile Motion, Inclined Plane, Spring Mass, Two-Force Equilibrium, Three-Force Equilibrium, or Moment Plate. The home screen also links to the browser labs.

## DC Electricity Bench demo

Choose **View Bench in AR** under Electricity & Circuits. The bench opens at **6 V**, with a **100 Ω** resistor and the switch closed.

| Action | Ammeter |
| --- | ---: |
| Start at 100 Ω with the switch closed | 60 mA |
| Select **200 Ω** in the control strip | 30 mA |
| Press **Open Switch** | 0 mA |

The arrows show conventional current from the positive terminal through the switch, resistor, and ammeter to the negative terminal. The arrows move at a steady visual speed and disappear when current is zero. Read the ammeter for the current in milliamps.

## Submission ZIP

From the repository folder, run:

```powershell
tar.exe -a -cf ..\PhysiAR-submission.zip -- 'index .html' projectile-ar.html lab-ar.html css/style.css css/lab-ar.css js/main.js js/projectile-model.js js/lab-ar.js js/lab-ar-experiments.js README.md licenses/AtlasPhysics-MIT.txt
```

## Credits

PhysiAR builds on [AtlasPhysics by Saad Barch (Saadbarch)](https://github.com/Saadbarch/AtlasPhysics). See the [AtlasPhysics MIT license](licenses/AtlasPhysics-MIT.txt).
