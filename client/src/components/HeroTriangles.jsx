import React from 'react';
import { Link } from 'react-router-dom';
import { SERVICE_GROUPS } from '../data/site';
import { DataCenterScene, NeuralNetworkScene, ProcessorScene } from './HeroScenes';

// Same geometry as the triangles in the Elogixa logo. Each one leads to a service group:
// `base` is the edge that carries the coloured label band, `apex` is the opposite corner.
const PIECES = [
    {
        name: 'Run',
        base: [[690, 360], [970, 155]],
        apex: [655, 10],
        band: 0.27,
        scene: <DataCenterScene />,
    },
    {
        name: 'Build',
        base: [[408, 485], [668, 540]],
        apex: [587, 285],
        band: 0.32,
        scene: <NeuralNetworkScene />,
    },
    {
        name: 'Repair',
        base: [[668, 725], [1040, 655]],
        apex: [800, 370],
        band: 0.26,
        scene: <ProcessorScene />,
    },
];

const toPoints = (points) => points.map((point) => point.join(',')).join(' ');
const between = (from, to, amount) => from.map((value, axis) => value + (to[axis] - value) * amount);

const HeroTriangles = ({ className = '', onActiveChange }) => (
    <svg viewBox="400 0 650 735" className={className} role="group" aria-label="Services">
        {PIECES.map(({ name, base: [start, end], apex, band, scene }) => {
            const slug = name.toLowerCase();
            const { services } = SERVICE_GROUPS.find((group) => group.name === name);
            const activate = () => onActiveChange(name);
            const deactivate = () => onActiveChange(null);
            const [dx, dy] = [end[0] - start[0], end[1] - start[1]];
            const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
            const triangle = toPoints([start, end, apex]);
            return (
                <g key={name} className={`hero-piece hero-piece-${slug}`}>
                    <Link
                        to={`/services#${slug}`}
                        className="hero-link"
                        aria-label={`${name}: ${services.map(({ title }) => title).join(', ')}`}
                        onMouseEnter={activate}
                        onMouseLeave={deactivate}
                        onFocus={activate}
                        onBlur={deactivate}
                    >
                        <clipPath id={`hero-${slug}`}><polygon points={triangle} /></clipPath>
                        <g clipPath={`url(#hero-${slug})`}>
                            {scene}
                        </g>
                        <polygon
                            className={`hero-band-${slug}`}
                            points={toPoints([start, end, between(end, apex, band), between(start, apex, band)])}
                        />
                        <text
                            className={`hero-label hero-label-${slug}`}
                            transform={`translate(${start}) rotate(${angle})`}
                            x={Math.hypot(dx, dy) / 2}
                            y={-22}
                            textAnchor="middle"
                        >
                            {name}
                        </text>
                        <polygon className="hero-focus" points={triangle} />
                    </Link>
                </g>
            );
        })}
    </svg>
);

export default HeroTriangles;
