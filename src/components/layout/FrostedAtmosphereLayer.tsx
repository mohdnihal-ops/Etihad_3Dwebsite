export function FrostedAtmosphereLayer() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#ADB5C2]"
    >
      {/* Smooth desaturated grey-blue base field (#ADB5C2 -> #C5CCD6 -> #E6EAF0) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(168deg, #C5CCD6 0%, #D9DFE7 34%, #C5CCD6 68%, #ADB5C2 100%)',
        }}
      />

      {/* Soft diffused cloud & misty atmospheric volumes */}
      <div
        className="absolute -top-[18%] left-[12%] h-[68vh] w-[72vw] rounded-full opacity-90"
        style={{
          background:
            'radial-gradient(circle, #F2F3F5 0%, #E6EAF0 42%, rgba(230,234,240,0) 76%)',
          filter: 'blur(72px)',
        }}
      />

      <div
        className="absolute top-[10%] -left-[12%] h-[64vh] w-[54vw] rounded-full opacity-85"
        style={{
          background:
            'radial-gradient(circle, #E6EAF0 0%, #C5CCD6 50%, rgba(197,204,214,0) 78%)',
          filter: 'blur(84px)',
        }}
      />

      <div
        className="absolute top-[14%] -right-[10%] h-[70vh] w-[58vw] rounded-full opacity-85"
        style={{
          background:
            'radial-gradient(circle, #E6EAF0 0%, #C5CCD6 48%, rgba(173,181,194,0) 80%)',
          filter: 'blur(88px)',
        }}
      />

      <div
        className="absolute -bottom-[16%] left-[18%] h-[58vh] w-[70vw] rounded-full opacity-90"
        style={{
          background:
            'radial-gradient(circle, #C5CCD6 0%, #ADB5C2 55%, rgba(173,181,194,0) 82%)',
          filter: 'blur(90px)',
        }}
      />

      {/* Gentle white atmospheric highlight behind upper-center aircraft horizon */}
      <div
        className="absolute top-[16%] left-[22%] h-[38vh] w-[58vw] rounded-full opacity-80"
        style={{
          background:
            'radial-gradient(ellipse at center, #F2F3F5 0%, rgba(242,243,245,0.48) 46%, rgba(230,234,240,0) 78%)',
          filter: 'blur(64px)',
        }}
      />

      {/* Seamless full-width smooth light-grey studio floor transition */}
      <div
        className="absolute inset-x-0 top-[46%] bottom-0 opacity-85"
        style={{
          background:
            'linear-gradient(180deg, rgba(230,234,240,0) 0%, rgba(212,217,225,0.52) 14%, rgba(197,204,214,0.78) 38%, rgba(173,181,194,0.92) 100%)',
        }}
      />

      {/* Full-bleed frosted-glass diffusion veil (blur 25px) */}
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: 'rgba(230, 234, 240, 0.16)',
          backdropFilter: 'blur(25px)',
          WebkitBackdropFilter: 'blur(25px)',
        }}
      />

      {/* Ultra-fine micro-frost grain to eliminate any gradient banding */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.032] mix-blend-overlay"
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id="meridian-frost-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.75"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#meridian-frost-grain)" />
      </svg>
    </div>
  )
}
