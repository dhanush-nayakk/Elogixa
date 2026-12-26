// The three triangles from the Elogixa logo. Pass colours in the order top, left, bottom.
const LogoMark = ({ colors, className = '', ...svgProps }) => (
    <svg viewBox="400 0 650 735" className={className} aria-hidden="true" {...svgProps}>
        <polygon className="hero-piece hero-piece-run" points="655,10 970,155 690,360" fill={colors[0]} />
        <polygon className="hero-piece hero-piece-build" points="587,285 408,485 668,540" fill={colors[1]} />
        <polygon className="hero-piece hero-piece-repair" points="800,370 1040,655 668,725" fill={colors[2]} />
    </svg>
);

export default LogoMark;
