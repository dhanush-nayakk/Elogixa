// Drawings inside the hero triangles. Coordinates share the logo-mark space used by HeroTriangles.

const mix = ([ax, ay], [bx, by], amount) => [ax + (bx - ax) * amount, ay + (by - ay) * amount];
const toPoints = (points) => points.map((point) => point.map((value) => value.toFixed(1)).join(',')).join(' ');

// Data center: one row of racks receding to the triangle's far corner.
const AISLE_TOP = [655, 10];
const AISLE_BOTTOM = [681, 265];
const VANISHING_POINT = [885, 116];
const RACKS = [[0, 0.25], [0.275, 0.46], [0.48, 0.615], [0.63, 0.73], [0.74, 0.815], [0.823, 0.88]];
const UNITS = 11;
const LIGHTS = ['#f5b61b', '#5fd365', '#5fd365', '#ffffff'];

const onRack = (depth, height) => mix(mix(AISLE_TOP, AISLE_BOTTOM, height), VANISHING_POINT, depth);
const panel = (near, far, top, bottom) => toPoints([onRack(near, top), onRack(far, top), onRack(far, bottom), onRack(near, bottom)]);

export const DataCenterScene = () => (
    <>
        <rect x="640" y="0" width="340" height="370" fill="#151515" />
        {RACKS.map(([near, far], rack) => (
            <g key={near}>
                <polygon points={panel(near, far, 0, 1)} fill="#2e2e2e" />
                {Array.from({ length: UNITS }, (_, unit) => {
                    const top = (unit + 0.16) / UNITS;
                    const bottom = (unit + 0.84) / UNITS;
                    const at = (share) => near + (far - near) * share;
                    const seed = rack * 7 + unit * 5;
                    return (
                        <g key={unit}>
                            <polygon points={panel(at(0.07), at(0.93), top, bottom)} fill={seed % 3 ? '#4a4a4a' : '#5c5c5c'} />
                            {[0.14, 0.26, 0.38].slice(0, 1 + (seed % 3)).map((share, light) => (
                                <polygon
                                    key={share}
                                    className="scene-blink"
                                    style={{ animationDelay: `${((seed + light * 3) % 9) * 0.23}s` }}
                                    points={panel(at(share), at(share + 0.08), top + 0.02, bottom - 0.02)}
                                    fill={LIGHTS[(seed + light) % LIGHTS.length]}
                                />
                            ))}
                        </g>
                    );
                })}
            </g>
        ))}
    </>
);

// Neural network: each layer is one node wider than the last, so it fills the triangle.
const NETWORK_TOP = [580, 322];
const NETWORK_LEFT = [492, 415];
const NETWORK_RIGHT = [624, 443];
const LAYERS = [0, 1, 2, 3].map((layer) => {
    const left = mix(NETWORK_TOP, NETWORK_LEFT, layer / 3);
    const right = mix(NETWORK_TOP, NETWORK_RIGHT, layer / 3);
    return Array.from({ length: layer + 1 }, (_, node) => mix(left, right, layer ? node / layer : 0));
});
const CONNECTIONS = LAYERS.slice(1).flatMap((nodes, layer) => (
    nodes.flatMap((to) => LAYERS[layer].map((from) => ({ from, to, layer })))
));

export const NeuralNetworkScene = () => (
    <>
        <rect x="400" y="280" width="280" height="270" fill="#2b2b2b" />
        {CONNECTIONS.map(({ from, to, layer }, index) => {
            const line = { x1: to[0], y1: to[1], x2: from[0], y2: from[1] };
            return (
                <g key={index}>
                    <line {...line} stroke="#8a8a8a" strokeWidth="1.5" />
                    <line {...line} className="scene-signal" pathLength="100" stroke="#f5b61b" strokeWidth="3" style={{ animationDelay: `${(2 - layer) * 0.45 + (index % 3) * 0.12}s` }} />
                </g>
            );
        })}
        {LAYERS.flat().map(([x, y], index) => (
            <circle key={index} cx={x} cy={y} r="9" fill={index === 0 ? '#ffffff' : '#f5b61b'} />
        ))}
    </>
);

// Processor: a chip with traces running off every side, tilted to sit parallel to the label band.
const PINS = [-36, -18, 0, 18, 36];
const SIDES = [0, 90, 180, 270];

export const ProcessorScene = () => (
    <>
        <rect x="660" y="360" width="390" height="370" fill="#173d1a" />
        <g transform="translate(822 537) rotate(-10.7)">
            {SIDES.map((side) => (
                <g key={side} transform={`rotate(${side})`} fill="none" strokeLinejoin="round">
                    {PINS.map((pin, index) => {
                        const trace = `M${pin} -50 V${-68 - Math.abs(pin) * 0.4} L${pin * 2.1} ${-92 - Math.abs(pin) * 0.4} V-220`;
                        return (
                            <g key={pin}>
                                <path d={trace} stroke="#3c8f41" strokeWidth="5" />
                                <path d={trace} className="scene-signal" pathLength="100" stroke="#c9f5cb" strokeWidth="5" style={{ animationDelay: `${((index * 2 + side / 90) % 5) * 0.3}s` }} />
                            </g>
                        );
                    })}
                </g>
            ))}
            <rect x="-52" y="-52" width="104" height="104" rx="5" fill="#101010" />
            {[-36, -10, 16].flatMap((x) => [-36, -10, 16].map((y) => (
                <rect key={`${x},${y}`} x={x} y={y} width="20" height="20" fill="#44b649" />
            )))}
        </g>
    </>
);
