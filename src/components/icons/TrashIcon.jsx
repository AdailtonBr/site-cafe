// Ícone de lixeira inline (SVG) — usado no botão REMOVER do checkout
// A cor é controlada via CSS (currentColor) para ficar roxa
export default function TrashIcon({ size = 16, color = 'currentColor' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M2 4h12M6.5 7v4M9.5 7v4M3 4l.857 9.143A1 1 0 0 0 4.852 14h6.296a1 1 0 0 0 .995-.857L13 4M6 4V2.5A.5.5 0 0 1 6.5 2h3a.5.5 0 0 1 .5.5V4"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
