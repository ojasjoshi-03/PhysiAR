const CircuitAR = (() => {
    const names = {
        generator: 'DC supply', resistor: 'Resistor', switch: 'Switch', lamp: 'Lamp',
        ammeter: 'Ammeter', voltmeter: 'Voltmeter', fuse: 'Fuse'
    };

    function loadPreview() {
        try {
            return JSON.parse(sessionStorage.getItem('physiar-circuit-preview'))?.preview;
        } catch {
            return undefined;
        }
    }

    function create(preview = loadPreview()) {
        const components = (preview?.components || []).map((component, index) => ({
            ...component, label: `${index + 1}. ${names[component.type] || component.type}`
        }));
        const results = preview?.results || { Circuit: 'Open the Circuit Builder to transfer a circuit.' };
        const readings = components.map(component => {
            if (!Object.hasOwn(names, component.type)) return [component.label, 'Unsupported component'];
            const { type, properties = {}, reading } = component;
            if (properties.burned) return [component.label, 'Failed'];
            if (type === 'switch') return [component.label, component.state === 'on' ? 'Closed' : 'Open'];
            if (type === 'generator') return [component.label, `${properties.voltage ?? 12} V`];
            if (!reading) return [component.label, 'No reading'];
            if (type === 'ammeter') return [component.label, `${reading.current.toFixed(2)} A`];
            if (type === 'voltmeter') return [component.label, `${reading.voltage.toFixed(1)} V`];
            return [component.label, `${reading.voltage.toFixed(1)} V · ${reading.current.toFixed(3)} A · ${reading.power.toFixed(2)} W`];
        });
        const wires = preview?.wires || [];
        const junctions = preview?.junctions || [];
        const terminalLabels = new Map();
        components.forEach(({ id }, index) => {
            terminalLabels.set(id + '_A', `${index + 1}A`);
            terminalLabels.set(id + '_B', `${index + 1}B`);
        });
        junctions.forEach(({ id }, index) => terminalLabels.set(id, `J${index + 1}`));
        wires.forEach(({ from, to, current }, index) => {
            const ends = `${terminalLabels.get(from) || '?'}–${terminalLabels.get(to) || '?'}`;
            readings.push([`Wire ${index + 1} (${ends})`, current == null ? 'Unavailable' : `${(Math.abs(current) * 1000).toFixed(2)} mA`]);
        });

        return {
            title: 'My Circuit in AR',
            inputs: {},
            readings,
            simulate: () => ({ results }),
            draw(scene) {
                if (components.length) return drawCircuit(scene, components, wires, junctions);
            }
        };
    }

    function drawCircuit(scene, components, wires, junctions) {
        const bounds = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
        function include({ x, y }) {
            bounds.left = Math.min(bounds.left, x);
            bounds.right = Math.max(bounds.right, x);
            bounds.top = Math.min(bounds.top, y);
            bounds.bottom = Math.max(bounds.bottom, y);
        }
        wires.forEach(wire => wire.points.forEach(include));
        junctions.forEach(include);
        for (const { a, b, height } of components) {
            const margin = height / 2;
            include({ x: Math.min(a.x, b.x) - margin, y: Math.min(a.y, b.y) - margin });
            include({ x: Math.max(a.x, b.x) + margin, y: Math.max(a.y, b.y) + margin });
        }
        const width = bounds.right - bounds.left;
        const height = bounds.bottom - bounds.top;
        const scale = 1 / Math.max(width, height, 160);
        const centerX = (bounds.left + bounds.right) / 2;
        const centerY = (bounds.top + bounds.bottom) / 2;
        const point = ({ x, y }, depth) => [(x - centerX) * scale, (centerY - y) * scale, depth];
        const wireRadius = Math.max(0.002, Math.min(0.006, 2.6 * scale));
        const cream = '#fff7df';
        const dark = '#222421';
        const flows = [];

        scene.box([0, 0, 0], [width * scale + 0.06, height * scale + 0.06, 0.022], '#d9cdb1');
        for (const wire of wires) {
            for (let i = 1; i < wire.points.length; i++) {
                const start = point(wire.points[i - 1], 0.024);
                const end = point(wire.points[i], 0.024);
                if (start[0] !== end[0] || start[1] !== end[1]) {
                    scene.link(start, end, wireRadius, wire.powered ? '#ad570d' : '#595347');
                }
            }
            if (wire.powered && wire.current) {
                const path = wire.points.map(vertex => point(vertex, 0.039));
                if (wire.current < 0) path.reverse();
                const flow = scene.currentFlow(path, 0.039);
                if (flow) flows.push(flow);
            }
        }
        for (const junction of junctions) {
            scene.pin(point(junction, 0.024), dark).scale.setScalar(wireRadius * 1.7 / 0.022);
        }

        components.forEach(({ type, a, b, height, state, properties = {}, reading }, index) => {
            const start = point(a, 0.024);
            const end = point(b, 0.024);
            const cx = (start[0] + end[0]) / 2;
            const cy = (start[1] + end[1]) / 2;
            const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
            const angle = Math.atan2(end[1] - start[1], end[0] - start[0]);
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            const half = length / 2;
            const panelHeight = height * scale * 0.75;
            const local = (x, y, z) => [cx + cos * x - sin * y, cy + sin * x + cos * y, z];
            const colors = { generator: '#2443a8', resistor: '#9a5a14', switch: '#485262', lamp: '#454650', ammeter: '#285d57', voltmeter: '#285d57', fuse: '#784640' };
            const body = scene.box([cx, cy, 0.027], [length * 0.72, panelHeight, 0.029],
                properties.burned ? '#5f3434' : Object.hasOwn(colors, type) ? colors[type] : '#696969');
            body.rotation.z = angle;
            scene.link(start, local(-half * 0.72, 0, 0.027), wireRadius, dark);
            scene.link(local(half * 0.72, 0, 0.027), end, wireRadius, dark);
            const radius = Math.min(wireRadius * 1.7, length * 0.07);
            scene.pin(start, type === 'generator' ? '#252525' : '#e5ab50').scale.setScalar(radius / 0.022);
            scene.pin(end, type === 'generator' ? '#b42028' : '#e5ab50').scale.setScalar(radius / 0.022);

            const y = panelHeight * 0.13;
            const z = 0.048;
            if (type === 'switch') {
                scene.link(local(-half * 0.47, y, z),
                    local(half * 0.47, y + (state === 'on' ? 0 : panelHeight * 0.23), z), wireRadius * 0.78, cream);
            } else if (type === 'resistor') {
                const steps = [-0.57, -0.38, -0.19, 0, 0.19, 0.38, 0.57];
                const points = steps.map((step, i) =>
                    local(step * half, y + (i === 0 || i === steps.length - 1 ? 0 : (i % 2 ? 1 : -1) * panelHeight * 0.18), z));
                for (let i = 1; i < points.length; i++) scene.link(points[i - 1], points[i], wireRadius * 0.65, cream);
            } else if (type === 'lamp') {
                scene.pin(local(0, y, z), reading?.current > 0.005 ? '#ffd36c' : '#9b9daa')
                    .scale.setScalar(Math.min(length, panelHeight) * 0.19 / 0.022);
            } else {
                const symbols = { generator: `${properties.voltage ?? 12} V`, ammeter: 'A', voltmeter: 'V', fuse: 'Fuse' };
                scene.text([cx, cy, z], length * 0.68, panelHeight * 0.48, Object.hasOwn(symbols, type) ? symbols[type] : '?', cream);
            }
            scene.text([cx, cy - panelHeight * 0.56, 0.052], length * 0.6, panelHeight * 0.35, String(index + 1), dark);
        });
        if (flows.length) return time => flows.forEach(flow => flow(time));
    }

    return { create };
})();
if (typeof module !== 'undefined') module.exports = CircuitAR;
