# PhysiAR

PhysiAR is an AR/VR course project adapted from AtlasPhysics. It pairs browser-based physics labs with Hiro-marker AR so students can adjust an experiment, see the apparatus move, and read the result.

## Run locally on Windows

With Node.js installed, run this from the repository folder:

```powershell
npx.cmd --yes http-server . -p 8000
```

Open [PhysiAR on localhost](http://localhost:8000/index%20.html). The entry file is [`index .html`](index%20.html), with a space before `.html`. Keep an internet connection for the browser libraries and marker image.

## Set up the Hiro marker

1. Use [Get Hiro Marker](hiro-marker.html) to print or download the official Hiro PNG. You can also display it on a second screen. Keep the border and white margin visible.
2. Open an AR experiment from the home screen and allow camera access. Use localhost on the computer running the server, or HTTPS when accessing it from another device.
3. Hold the marker upright in the camera view. For a flat marker, choose **Tabletop** in the orientation controls. In Projectile Motion, open those controls with the gear button.

## Mechanics in AR

Choose **Explore Mechanics in AR** to open Projectile Motion, Inclined Plane, Spring Mass, Two-Force Equilibrium, Three-Force Equilibrium, or Moment Plate. The home screen also links to the browser labs.

- Projectile Motion uses constant gravity and ignores air resistance. Launch height is measured from the landing plane.
- The AR ramp models release from rest over a frictionless 1 m path. The browser ramp uses Matter.js contact friction and restitution.
- The AR spring uses an ideal undamped vertical oscillator. The browser spring uses a damped radial Hooke force and a scale of 80 pixels per metre. It can also swing.
- The AR equilibrium rigs and Moment Plate are static force diagrams. The two-force plate is supported against gravity, the three-force pulls meet at one point, and the moment plate uses vertical loads and counterclockwise-positive torque. Browser equilibrium gauges estimate force from Matter.js constraint extension. Browser moment readings estimate string tension as the hanging load's weight, so readings during motion are approximate.

Use **Dark Mode** or **Light Mode** on any lab page to change the shared preference. In AR, use **Switch Camera** to change cameras without clearing the experiment.

## DC Electricity Bench demo

Choose **View Bench in AR** under Electricity & Circuits. The bench opens at **6 V**, with a **100 Ω** resistor and the switch closed.

| Action | Ammeter |
| --- | ---: |
| Start at 100 Ω with the switch closed | 60 mA |
| Select **200 Ω** in the control strip | 30 mA |
| Press **Open Switch** | 0 mA |

The arrows show conventional current from the positive terminal through the switch, resistor, and ammeter to the negative terminal. The arrows move at a steady visual speed and disappear when current is zero. Read the ammeter for the current in milliamps.

In the browser Circuit Builder, choose **View My Circuit in AR** to preview your own layout and solver readings. Arrows show conventional current on wires with a resolved current above the builder's 0.5 mA tolerance. Open **Component and wire readings** for magnitudes and use **Builder** to return to the editable circuit.

## Submission ZIP

From the repository folder, run:

```powershell
tar.exe -a -cf ..\PhysiAR-submission.zip -- 'index .html' projectile-ar.html lab-ar.html hiro-marker.html assets/hiro.png css/style.css css/lab-ar.css css/ar-theme.css js/main.js js/projectile-model.js js/lab-ar.js js/lab-ar-experiments.js js/circuit-ar.js js/theme.js js/ar-camera.js README.md licenses/AtlasPhysics-MIT.txt
```

## Credits

PhysiAR builds on [AtlasPhysics by Saad Barch (Saadbarch)](https://github.com/Saadbarch/AtlasPhysics). See the [AtlasPhysics MIT license](licenses/AtlasPhysics-MIT.txt).
The Hiro PNG is from the [AR.js project](https://github.com/AR-js-org/AR.js/blob/master/data/images/hiro.png).
