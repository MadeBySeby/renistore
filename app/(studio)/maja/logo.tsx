export function MajaLogo() {
  return (
    <svg
      width="91"
      height="28"
      viewBox="0 0 335 100"
      fill="currentColor"
      fillRule="evenodd"
      role="img"
      aria-label="მაჯა"
    >
      <path d="M3 28H0C0 7 20 0 44 0C69 0 85 12 85 34V64C85 86 68 100 43 100C17 100 0 87 0 66C0 46 13 34 33 34C43 34 51 37 56 42V31C56 24 51 20 44 20C37 20 32 23 32 28Z M43 54C34 54 29 59 29 67C29 75 34 79 43 79C51 79 56 75 56 67C56 59 51 54 43 54Z" />
      {[84, 251].map((x) => (
        <path
          key={x}
          transform={"translate(" + x + " 0)"}
          d="M3 49H32C28 66 31 77 42 77C50 77 54 71 54 63C54 44 23 31 26 1H57C55 20 84 34 84 62C84 86 67 100 42 100C12 100 -7 82 3 49Z"
        />
      ))}
      <path
        transform="translate(167 0)"
        d="M1 7L26 11V1H56V16L82 20V42L56 38C57 49 84 51 84 72C84 89 68 100 42 100C11 100 -5 87 2 63H31C28 73 33 80 42 80C50 80 55 76 55 69C55 57 26 62 26 34L1 30Z"
      />
    </svg>
  );
}
