const paths = {
  out: 'M6 18 18 6M6 6h12v12',
  down: 'M12 4v16m-7-7 7 7 7-7',
  up: 'M12 20V4m7 7-7-7-7 7',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M5 5l14 14m0-14L5 19',
  mail: 'M4 4.5h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM3 6l9 7 9-7',
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  cap: 'M2 9l10-5 10 5-10 5Zm4 2v6q6 5 12 0v-6m4-2v7',
  messages: 'M20 11a6 6 0 0 1-6 6H8l-4 3v-6a6 6 0 0 1 4-10h6a6 6 0 0 1 6 7Zm-12 0h.01M12 11h.01M16 11h.01',
  database: 'M20 6c0 2.2-3.6 4-8 4S4 8.2 4 6s3.6-4 8-4 8 1.8 8 4ZM4 6v12c0 2.2 3.6 4 8 4s8-1.8 8-4V6M4 12c0 2.2 3.6 4 8 4s8-1.8 8-4',
  layout: 'M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 8h18M9 8v13M12 12h5m-5 4h3',
  code: 'm7 6-6 6 6 6m10-12 6 6-6 6M14.5 3l-5 18',
  check: 'm4 12 5 5L20 6',
  copy: 'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM4 16q-1 0-1-2V5q0-2 2-2h9q2 0 2 2',
}

export function Icon({ name, size = 20 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}

export function Brand({ icon, size = 28 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d={icon.path} /></svg>
}
