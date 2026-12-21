// the logo, with the parts of the eyes that move marked for useGaze
export function Seal() {
  return (
    <svg viewBox="8 72 500 368" aria-hidden="true">
      <g transform="translate(-18 0)">
        <path fill="#4A63E0" d="M190 84C112 84 66 140 66 214C66 262 78 300 78 344C78 388 96 412 130 412H318C388 412 430 372 446 300L412 276C396 304 350 300 324 226C304 150 268 84 190 84Z" />
        <path fill="#3347B8" d="M410 290C396 246 408 206 440 180C458 202 460 226 450 250C470 234 494 232 514 244C506 284 478 314 440 318C424 318 414 306 410 290Z" />
        <path fill="#DCE4FF" d="M118 411C100 372 112 326 190 326C268 326 280 372 262 412H130Q124 412 118 411Z" />
        <path fill="#3347B8" d="M262 330C300 338 330 372 344 412C346 424 336 428 324 426C288 422 254 408 244 384C238 360 246 334 262 330Z" />
        <path fill="#3347B8" d="M102 334C74 346 48 378 38 410C36 422 44 428 56 426C88 422 116 408 124 384C130 360 120 336 102 334Z" />
        <g transform="translate(192 222)">
          <Eyes />
          <path fill="#DCE4FF" d="M0 14C14 2 58 8 58 42C58 68 22 76 0 60C-22 76-58 68-58 42C-58 8-14 2 0 14Z" />
          <path fill="#12163A" d="M-20 14C-20 4 20 4 20 14C20 27 8 35 0 35C-8 35-20 27-20 14Z" />
          <path fill="none" stroke="#12163A" strokeWidth="6" strokeLinecap="round" d="M0 34V46M-20 48C-14 58-4 56 0 46C4 56 14 58 20 48" />
          <g fill="#12163A">
            <circle cx="-36" cy="36" r="3.4" /><circle cx="-42" cy="48" r="3.4" />
            <circle cx="36" cy="36" r="3.4" /><circle cx="42" cy="48" r="3.4" />
          </g>
        </g>
      </g>
    </svg>
  );
}

export function Eyes() {
  return (
    <>
      <g className="lids">
        <ellipse cx="-62" cy="-8" rx="23" ry="26" fill="#12163A" />
        <ellipse cx="62" cy="-8" rx="23" ry="26" fill="#12163A" />
        <g data-gaze fill="#fff">
          <circle cx="-54" cy="-18" r="8.5" /><circle cx="70" cy="-18" r="8.5" />
          <circle cx="-69" cy="3" r="4" /><circle cx="55" cy="3" r="4" />
        </g>
      </g>
    </>
  );
}

export function SealHead({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path fill="#4A63E0" d="M32 5C13 5 3 19 3 34C3 51 16 59 32 59S61 51 61 34C61 19 51 5 32 5Z" />
      <ellipse cx="16.5" cy="30" rx="6" ry="7" fill="#12163A" /><ellipse cx="47.5" cy="30" rx="6" ry="7" fill="#12163A" />
      <circle cx="18.5" cy="27.5" r="2.3" fill="#fff" /><circle cx="49.5" cy="27.5" r="2.3" fill="#fff" />
      <path fill="#fff" d="M32 36C36 33 47 35 47 43C47 50 38 52 32 48C26 52 17 50 17 43C17 35 28 33 32 36Z" />
      <path fill="#12163A" d="M26.5 36C26.5 33 37.5 33 37.5 36C37.5 39.5 34 41.5 32 41.5S26.5 39.5 26.5 36Z" />
    </svg>
  );
}
