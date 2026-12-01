(() => {
    const byId = id => document.getElementById(id);
    const experiments = LabARExperiments;
    const requested = new URLSearchParams(location.search).get('experiment');
    const isCircuit = requested === 'my-circuit';
    const experiment = isCircuit ? CircuitAR.create() : Object.hasOwn(experiments, requested) ? experiments[requested] : experiments.incline;
    const isBench = experiment === experiments.electricity;
    const continuousMotion = isBench || isCircuit;
    const scene = document.querySelector('a-scene');
    const marker = byId('hiro-marker');
    const root = byId('apparatus-root');
    const settings = byId('settings');
    const orientation = byId('orientation');
    const run = byId('run');
    const tracking = byId('tracking');
    const circuitState = byId('circuit-state');
    const presets = byId('resistance-presets');
    const presetButtons = presets.querySelectorAll('button');
    const defaults = Object.fromEntries(Object.entries(experiment.inputs).map(([key, input]) => [key, input.value]));
    const fields = {};
    let values = { ...defaults };
    let appliedOrientation = orientation.value;
    let model;
    let apparatus;
    let updateMotion;
    let elapsed = 0;
    let previousTime;
    let running = false;
    let tracked = false;
    let ready = false;
    let cameraReady = false;
    let cameraError = false;

    byId('experiment-title').textContent = experiment.title;
    document.title = `PhysiAR - ${experiment.title} AR`;
    circuitState.hidden = presets.hidden = !isBench;
    run.hidden = !experiment.action && !isBench;
    run.textContent = experiment.action || '';

    if (isCircuit) {
        const backLink = byId('ar-back');
        backLink.href = 'index%20.html?lab=circuit';
        backLink.textContent = '← Builder';
        byId('reset').hidden = true;
        byId('circuit-readings').hidden = !experiment.readings.length;
        for (const [label, value] of experiment.readings) {
            const term = document.createElement('dt');
            term.textContent = label;
            const reading = document.createElement('dd');
            reading.textContent = value;
            byId('circuit-reading-list').append(term, reading);
        }
    }

    for (const [key, input] of Object.entries(experiment.inputs)) {
        if (!input.label) continue;
        const row = document.createElement('div');
        row.className = 'setting';
        const label = document.createElement('label');
        label.htmlFor = `ar-input-${key}`;
        label.textContent = input.label;
        const field = document.createElement('input');
        field.id = label.htmlFor;
        field.type = 'number';
        field.required = true;
        Object.assign(field, { value: input.value, min: input.min, max: input.max, step: input.step });
        fields[key] = field;
        row.append(label, field);
        byId('experiment-inputs').append(row);
    }

    function showStatus() {
        const orientationName = appliedOrientation === 'upright' ? 'Upright' : 'Tabletop';
        const state = cameraError ? 'error' : tracked ? 'tracked' : running ? 'paused' : cameraReady ? 'searching' : 'starting';
        const messages = {
            error: 'Camera unavailable',
            starting: 'Starting camera…',
            searching: `Looking for Hiro marker (${orientationName})…`,
            paused: 'Tracking lost · motion paused',
            tracked: running ? 'Motion in progress…' : `Hiro tracked · ${orientationName}`
        };
        tracking.dataset.state = state;
        tracking.textContent = messages[state];
        run.disabled = experiment.toggle ? false : !ready || !tracked;
    }

    function showError(message) {
        cameraError = true;
        const banner = byId('camera-error');
        banner.hidden = false;
        banner.textContent = message;
        showStatus();
    }

    function build() {
        running = false;
        elapsed = 0;
        previousTime = undefined;
        model = experiment.simulate(values);
        const readouts = Object.entries(model.results).filter(([label]) => !isBench || label !== 'Switch');
        const metrics = readouts.map(([label, result]) => {
            const metric = document.createElement('div');
            metric.className = 'metric';
            const name = document.createElement('span');
            name.textContent = label;
            const output = document.createElement('strong');
            output.textContent = result;
            metric.append(name, output);
            return metric;
        });
        byId('results').replaceChildren(...metrics);
        if (experiment.toggle) run.textContent = experiment.toggle.label(values);
        if (isBench) {
            circuitState.textContent = `Circuit ${model.results.Switch}`;
            for (const button of presetButtons) {
                button.setAttribute('aria-pressed', String(Number(button.value) === values.resistance));
            }
        }
        if (ready) {
            if (apparatus) {
                root.removeObject3D('apparatus');
                apparatus.dispose();
            }
            apparatus = createApparatus(AFRAME.THREE);
            root.setObject3D('apparatus', apparatus.group);
            updateMotion = experiment.draw(apparatus, values, model);
            updateMotion?.(0);
            if (continuousMotion && updateMotion && tracked) scheduleFrame();
        }
        showStatus();
    }

    function tick(time) {
        if (!tracked || !updateMotion || (!continuousMotion && !running)) return;
        const duration = continuousMotion ? Infinity : model.duration;
        if (previousTime !== undefined) elapsed = Math.min(duration, elapsed + (time - previousTime) / 1000);
        previousTime = time;
        updateMotion(elapsed);
        if (elapsed < duration) {
            scheduleFrame();
        } else {
            running = false;
            showStatus();
        }
    }

    // A single pending frame also covers rapid release, reset and marker reacquisition.
    let frame;
    function scheduleFrame() {
        if (frame !== undefined) return;
        frame = requestAnimationFrame(time => {
            frame = undefined;
            tick(time);
        });
    }

    marker.addEventListener('markerFound', () => {
        tracked = cameraReady = true;
        previousTime = undefined;
        showStatus();
        if (running || (continuousMotion && updateMotion)) scheduleFrame();
    });
    marker.addEventListener('markerLost', () => {
        tracked = false;
        previousTime = undefined;
        showStatus();
    });
    window.addEventListener('camera-init', () => {
        cameraReady = true;
        showStatus();
    });
    window.addEventListener('camera-error', () => {
        showError('Check your browser camera permission and connection, then reload this page.');
    });

    function initScene() {
        ready = true;
        build();
    }

    function toggleSwitch() {
        experiment.toggle.change(values);
        build();
    }

    function setResistance(resistance) {
        values.resistance = resistance;
        fields.resistance.value = resistance;
        build();
    }

    if (isBench) {
        for (const button of presetButtons) {
            button.addEventListener('click', () => setResistance(Number(button.value)));
        }
    }

    settings.addEventListener('submit', event => {
        event.preventDefault();
        if (!settings.reportValidity()) return;
        for (const [key, field] of Object.entries(fields)) values[key] = field.valueAsNumber;
        appliedOrientation = orientation.value;
        const upright = appliedOrientation === 'upright';
        root.setAttribute('rotation', upright ? '-90 0 0' : '0 0 0');
        root.setAttribute('position', upright ? '0 0.02 0' : '0 0 0');
        settings.closest('details').open = false;
        build();
    });
    run.addEventListener('click', () => {
        if (experiment.toggle) {
            toggleSwitch();
            return;
        }
        if (!ready || !tracked || !updateMotion) return;
        elapsed = 0;
        previousTime = undefined;
        running = true;
        updateMotion(0);
        showStatus();
        scheduleFrame();
    });
    byId('reset').addEventListener('click', () => {
        if (experiment.toggle) {
            values = { ...defaults };
            for (const [key, field] of Object.entries(fields)) field.value = values[key];
        }
        build();
    });
    byId('show-marker').addEventListener('click', () => byId('marker-help').showModal());

    if (!window.isSecureContext) {
        showError('Open this lab from HTTPS or localhost to use the camera.');
    } else if (!window.AFRAME) {
        showError('The AR libraries could not load. Check your network and reload.');
    }
    if (scene.hasLoaded) {
        initScene();
    } else {
        scene.addEventListener('loaded', initScene, { once: true });
        build();
    }

    function createApparatus(three) {
        const group = new three.Group();
        const materials = new Map();
        const geometries = new Set();
        const textures = new Set();
        const up = new three.Vector3(0, 1, 0);

        function mesh(geometry, position, color) {
            if (!materials.has(color)) materials.set(color, new three.MeshStandardMaterial({ color }));
            const object = new three.Mesh(geometry, materials.get(color));
            geometries.add(geometry);
            object.position.set(...position);
            group.add(object);
            return object;
        }

        function placeLink(link, start, end) {
            const delta = new three.Vector3(...end).sub(new three.Vector3(...start));
            link.position.copy(delta).multiplyScalar(0.5).add(new three.Vector3(...start));
            link.scale.y = delta.length();
            link.quaternion.setFromUnitVectors(up, delta.normalize());
        }

        function link(start, end, radius, color) {
            const rod = mesh(new three.CylinderGeometry(radius, radius, 1, 10), start, color);
            placeLink(rod, start, end);
            return rod;
        }

        return {
            group,
            box: (position, size, color) => mesh(new three.BoxGeometry(...size), position, color),
            pin: (position, color) => mesh(new three.SphereGeometry(0.022, 12, 8), position, color),
            link,
            placeLink,
            currentFlow(path, depth, count) {
                const segments = [];
                let length = 0;
                for (let i = 1; i < path.length; i++) {
                    const [x, y] = path[i - 1];
                    const dx = path[i][0] - x;
                    const dy = path[i][1] - y;
                    const size = Math.hypot(dx, dy);
                    if (!size) continue;
                    segments.push({ x, y, dx, dy, size, start: length, end: length + size });
                    length += size;
                }
                if (!length) return;
                const arrowLength = Math.min(0.055, length / 2);
                const travel = length - arrowLength;
                const speed = 0.28;
                const arrows = Array.from({ length: count ?? Math.ceil(length / 0.32) }, () =>
                    this.arrow([-arrowLength / 2, 0, 0], 0, arrowLength, '#fff19c'));
                return time => arrows.forEach((arrow, index) => {
                    const distance = arrowLength / 2 + (time * speed + index * travel / arrows.length) % travel;
                    const segment = segments.find(part => distance < part.end);
                    const fraction = (distance - segment.start) / segment.size;
                    arrow.position.set(segment.x + segment.dx * fraction, segment.y + segment.dy * fraction, depth);
                    arrow.rotation.z = Math.atan2(segment.dy, segment.dx);
                });
            },
            arrow(start, degrees, length, color) {
                const angle = degrees * Math.PI / 180;
                const head = Math.min(0.042, length * 0.65);
                const point = distance => [
                    start[0] + distance * Math.cos(angle),
                    start[1] + distance * Math.sin(angle),
                    start[2]
                ];
                const shaft = link(start, point(length - head), 0.009, color);
                const tip = mesh(new three.ConeGeometry(Math.min(0.021, head / 2), head, 12),
                    point(length - head / 2), color);
                tip.rotation.z = angle - Math.PI / 2;
                const arrow = new three.Group();
                group.add(arrow);
                arrow.add(shaft, tip);
                return arrow;
            },
            text(position, width, height, content, color) {
                const canvas = document.createElement('canvas');
                canvas.width = 512;
                canvas.height = Math.round(512 * height / width);
                const context = canvas.getContext('2d');
                context.font = `bold ${Math.round(canvas.height * 0.68)}px monospace`;
                context.fillStyle = color;
                context.textAlign = 'center';
                context.textBaseline = 'middle';
                context.fillText(content, canvas.width / 2, canvas.height / 2, canvas.width - 16);
                const texture = new three.CanvasTexture(canvas);
                texture.colorSpace = three.SRGBColorSpace;
                textures.add(texture);
                const geometry = new three.PlaneGeometry(width, height);
                const material = new three.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
                geometries.add(geometry);
                materials.set(material, material);
                const label = new three.Mesh(geometry, material);
                label.position.set(...position);
                group.add(label);
            },
            dispose() {
                geometries.forEach(geometry => geometry.dispose());
                materials.forEach(material => material.dispose());
                textures.forEach(texture => texture.dispose());
            }
        };
    }
})();
