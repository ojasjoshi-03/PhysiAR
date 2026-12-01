/* SI models and marker-space apparatus for the PhysiAR experiments. */
const LabARExperiments = (() => {
    const gravity = 9.81;
    const radians = degrees => degrees * Math.PI / 180;
    const number = (label, value, min, max, step) => ({ label, value, min, max, step });
    const fixed = (value, unit) => `${value.toFixed(2)} ${unit}`;
    const steel = '#566572';
    const blue = '#2443a8';
    const red = '#c43d2d';
    const green = '#1f6e43';
    const brass = '#e6a23c';

    return {
        incline: {
            title: 'Inclined Plane',
            action: 'Release Block',
            inputs: { angle: number('Ramp angle (°)', 30, 10, 60, 1) },
            simulate({ angle }) {
                const acceleration = gravity * Math.sin(radians(angle));
                const duration = Math.sqrt(2 / acceleration);
                return {
                    results: {
                        'Frictionless acceleration': fixed(acceleration, 'm/s²'),
                        'Time over 1 m': fixed(duration, 's')
                    },
                    duration,
                    fraction: time => Math.min(1, 0.5 * acceleration * time ** 2)
                };
            },
            draw(scene, { angle }, model) {
                const theta = radians(angle);
                const length = 0.72;
                const bottom = [length * Math.cos(theta) / 2, -0.28, 0];
                const top = [-bottom[0], bottom[1] + length * Math.sin(theta), 0];
                scene.box([0, -0.38, 0], [0.9, 0.06, 0.24], steel);
                scene.link([top[0], -0.35, 0], top, 0.026, steel);
                scene.link([0, -0.35, 0], [0, (top[1] + bottom[1]) / 2, 0], 0.018, steel);
                scene.link([bottom[0], -0.35, 0], bottom, 0.022, steel);
                const ramp = scene.box(top.map((coordinate, index) => (coordinate + bottom[index]) / 2),
                    [length + 0.14, 0.035, 0.21], blue);
                ramp.rotation.z = -theta;
                const block = scene.box([0, 0, 0], [0.10, 0.10, 0.13], brass);
                block.rotation.z = -theta;

                return time => {
                    const fraction = model.fraction(time);
                    block.position.set(
                        top[0] + (bottom[0] - top[0]) * fraction + 0.0675 * Math.sin(theta),
                        top[1] + (bottom[1] - top[1]) * fraction + 0.0675 * Math.cos(theta),
                        0
                    );
                };
            }
        },

        spring: {
            title: 'Spring Mass',
            action: 'Release Mass',
            inputs: {
                mass: number('Mass (kg)', 1, 0.5, 3, 0.1),
                stiffness: number('Spring stiffness (N/m)', 40, 20, 100, 1)
            },
            simulate({ mass, stiffness }) {
                const period = 2 * Math.PI * Math.sqrt(mass / stiffness);
                const extension = mass * gravity / stiffness;
                return {
                    results: { 'Period': fixed(period, 's'), 'Static extension': fixed(extension, 'm') },
                    duration: 4 * period,
                    extension,
                    displacement: time => 0.08 * Math.cos(2 * Math.PI * time / period)
                };
            },
            draw(scene, inputs, model) {
                scene.box([0, -0.40, 0], [0.70, 0.05, 0.28], steel);
                scene.box([-0.29, -0.025, 0], [0.05, 0.72, 0.07], steel);
                scene.box([-0.12, 0.33, 0], [0.39, 0.05, 0.10], steel);
                const mass = scene.box([0, 0, 0], [0.16, 0.12, 0.15], brass);
                const turns = 7;
                const segments = Array.from({ length: turns * 12 }, () =>
                    scene.link([0, 0, 0], [0, 1, 0], 0.005, blue));
                const point = (fraction, end) => {
                    const phase = 2 * Math.PI * turns * fraction;
                    return [0.045 * Math.cos(phase), 0.305 + (end - 0.305) * fraction, 0.045 * Math.sin(phase)];
                };
                return time => {
                    const end = 0.10 - 0.18 * (model.extension + model.displacement(time));
                    mass.position.y = end - 0.06;
                    segments.forEach((segment, index) => {
                        scene.placeLink(segment, point(index / segments.length, end),
                            point((index + 1) / segments.length, end));
                    });
                };
            }
        },

        'two-force': {
            title: 'Two-Force Equilibrium',
            inputs: { right: number('Right pull (N)', 5, 1, 8, 0.5) },
            simulate({ right }) {
                const net = right - 5;
                return {
                    results: {
                        'Left pull': fixed(5, 'N'),
                        'Net horizontal force': fixed(net, 'N'),
                        'State': Math.abs(net) < 0.005 ? 'Balanced' : net > 0 ? 'Rightward' : 'Leftward'
                    }
                };
            },
            draw(scene, { right }) {
                scene.box([0, -0.04, 0], [0.27, 0.21, 0.09], steel);
                scene.pin([0, -0.04, 0.052], brass);
                scene.arrow([-0.12, -0.04, 0.06], 180, 5 * 0.038, red);
                scene.arrow([0.12, -0.04, 0.06], 0, right * 0.038, blue);
            }
        },

        'three-force': {
            title: 'Three-Force Equilibrium',
            inputs: {
                angle: number('Upper pulls above horizontal (°)', 30, 15, 65, 1),
                down: number('Downward pull (N)', 5, 1, 10, 0.5)
            },
            simulate({ angle, down }) {
                const net = 10 * Math.sin(radians(angle)) - down;
                return {
                    results: {
                        'Each upper pull': fixed(5, 'N'),
                        'Net vertical force': fixed(Math.abs(net) < 0.005 ? 0 : net, 'N'),
                        'State': Math.abs(net) < 0.005 ? 'Balanced' : net > 0 ? 'Upward' : 'Downward'
                    }
                };
            },
            draw(scene, { angle, down }) {
                scene.box([0, 0, 0], [0.27, 0.22, 0.09], steel);
                const junction = [0, 0, 0.065];
                scene.pin(junction, brass);
                scene.arrow(junction, 180 - angle, 5 * 0.039, red);
                scene.arrow(junction, angle, 5 * 0.039, blue);
                scene.arrow(junction, -90, down * 0.039, green);
            }
        },

        moment: {
            title: 'Moment Plate',
            inputs: {
                force: number('Right load (N)', 4, 1, 8, 0.5),
                distance: number('Right lever arm (m)', 0.2, 0.1, 0.4, 0.05)
            },
            simulate({ force, distance }) {
                const torque = 4 * 0.2 - force * distance;
                return {
                    results: {
                        'Net torque (CCW positive)': fixed(Math.abs(torque) < 0.005 ? 0 : torque, 'N·m'),
                        'Tendency': Math.abs(torque) < 0.005 ? 'Balanced' : torque > 0 ? 'Counterclockwise' : 'Clockwise'
                    }
                };
            },
            draw(scene, { force, distance }) {
                scene.box([0, -0.32, 0], [0.38, 0.05, 0.21], steel);
                scene.link([0, -0.30, 0], [0, 0, 0], 0.045, steel);
                scene.box([0.06, 0, 0], [0.82, 0.12, 0.09], blue);
                scene.pin([0, 0, 0.055], brass);
                for (let tick = -2; tick <= 4; tick++) {
                    if (tick === 0) continue;
                    scene.box([tick * 0.1, 0.035, 0.047], [0.008, 0.033, 0.008], '#f5f0e4');
                }
                scene.arrow([-0.2, 0, 0.075], -90, 4 * 0.036, red);
                scene.arrow([distance, 0, 0.075], -90, force * 0.036, green);
            }
        },

        electricity: {
            title: 'DC Electricity Bench',
            inputs: {
                voltage: number('Supply voltage (V)', 6, 0, 12, 0.5),
                resistance: number('Resistance (Ω)', 100, 50, 500, 10),
                closed: { value: true }
            },
            toggle: {
                label: ({ closed }) => closed ? 'Open Switch' : 'Close Switch',
                change: values => { values.closed = !values.closed; }
            },
            simulate({ voltage, resistance, closed }) {
                const current = closed ? 1000 * voltage / resistance : 0;
                return {
                    current,
                    results: {
                        'Ammeter': `${Number(current.toFixed(2))} mA`,
                        'Resistance': `${resistance} Ω`,
                        'Switch': closed ? 'Closed' : 'Open'
                    }
                };
            },
            draw(scene, { voltage, resistance, closed }, model) {
                const cream = '#f5f0e4';
                const dark = '#222421';
                const face = 0.099;
                const terminal = (x, y, color) => scene.pin([x, y, face], color);
                const lead = (points, color, depth = face) => {
                    for (let index = 1; index < points.length; index++) {
                        scene.link([...points[index - 1], depth], [...points[index], depth], 0.009, color);
                    }
                };
                const label = (x, y, width, content, color = cream) =>
                    scene.text([x, y, face], width, 0.045, content, color);

                scene.box([0, 0, -0.045], [1.06, 0.69, 0.10], '#c5b99c');
                scene.box([-0.35, 0, 0.046], [0.25, 0.34, 0.10], blue);
                scene.box([0.35, 0, 0.046], [0.25, 0.34, 0.10], steel);
                label(-0.35, 0.118, 0.22, 'DC SUPPLY');
                label(0.35, 0.118, 0.22, 'AMMETER');
                scene.box([-0.35, 0.035, 0.097], [0.20, 0.08, 0.01], dark);
                scene.box([0.35, 0.035, 0.097], [0.20, 0.08, 0.01], dark);
                scene.text([-0.35, 0.035, 0.104], 0.19, 0.062, `${voltage.toFixed(1)} V`, '#b9ffd0');
                scene.text([0.35, 0.035, 0.104], 0.19, 0.062, model.results.Ammeter, '#b9ffd0');
                for (const x of [-0.35, 0.35]) {
                    terminal(x - 0.055, -0.10, red);
                    terminal(x + 0.055, -0.10, dark);
                }
                label(-0.405, -0.062, 0.05, '+');
                label(-0.295, -0.062, 0.05, '−');

                scene.box([-0.16, 0.24, 0.034], [0.24, 0.11, 0.06], cream);
                terminal(-0.24, 0.24, brass);
                terminal(-0.08, 0.24, brass);
                scene.link([-0.24, 0.24, face + 0.014],
                    closed ? [-0.08, 0.24, face + 0.014] : [-0.108, 0.292, face + 0.075], 0.014, steel);
                label(-0.16, 0.166, 0.19, 'SWITCH', dark);

                scene.box([0.15, 0.24, 0.034], [0.22, 0.11, 0.06], cream);
                scene.box([0.15, 0.24, 0.093], [0.16, 0.055, 0.067], brass);
                for (const x of [0.106, 0.138, 0.174]) {
                    scene.box([x, 0.24, 0.094], [0.009, 0.058, 0.070], steel);
                }
                label(0.15, 0.166, 0.20, `R · ${resistance} Ω`, dark);

                const supplyLead = [[-0.405, -0.10], [-0.488, -0.10], [-0.488, 0.24], [-0.24, 0.24]];
                const switchLead = [[-0.08, 0.24], [0.07, 0.24]];
                const meterLead = [[0.23, 0.24], [0.49, 0.24], [0.49, -0.245], [0.295, -0.245], [0.295, -0.10]];
                const returnLead = [[0.405, -0.10], [0.405, -0.29], [-0.295, -0.29], [-0.295, -0.10]];
                lead(supplyLead, red);
                lead(switchLead, red);
                lead(meterLead, red);
                lead(returnLead, dark, face - 0.025);

                if (model.current === 0) return;

                // The gaps between leads span the switch, resistor, and ammeter in that order.
                const path = [...supplyLead, ...switchLead, ...meterLead, ...returnLead];
                let pathLength = 0;
                const segments = path.slice(1).map(([x, y], index) => {
                    const [startX, startY] = path[index];
                    const dx = x - startX;
                    const dy = y - startY;
                    const length = Math.hypot(dx, dy);
                    const start = pathLength;
                    pathLength += length;
                    return { startX, startY, dx, dy, length, start, end: pathLength, angle: Math.atan2(dy, dx) };
                });
                const arrowLength = 0.055;
                const arrows = Array.from({ length: 9 }, () =>
                    scene.arrow([-arrowLength / 2, 0, 0], 0, arrowLength, '#fff19c'));
                const speed = 0.28; // Marker units per second, independent of amperage.

                return time => {
                    arrows.forEach((arrow, index) => {
                        const distance = (time * speed + index * pathLength / arrows.length) % pathLength;
                        const segment = segments.find(part => distance < part.end);
                        const fraction = (distance - segment.start) / segment.length;
                        arrow.position.set(segment.startX + segment.dx * fraction,
                            segment.startY + segment.dy * fraction, 0.155);
                        arrow.rotation.z = segment.angle;
                    });
                };
            }
        }
    };
})();

if (typeof module !== 'undefined') module.exports = LabARExperiments;
