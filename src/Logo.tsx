/** Nome e pipoca no mesmo desenho: dividem a linha de base e a espessura do traço. */
export function Logo() {
  return (
    <svg className="logo" viewBox="3 1 195 55" role="img" aria-label="Lume">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 10V52H25M36 28V41a11 11 0 0 0 22 0V28M58 41V52M71 28V52M71 37a9 9 0 0 1 18 0V52M89 37a9 9 0 0 1 18 0V52M116.5 40H140.5A12 12 0 1 0 137 48.5"
      />
      <image href="pipoca.svg" x="141" y="0" width="57" height="57" />
    </svg>
  )
}
