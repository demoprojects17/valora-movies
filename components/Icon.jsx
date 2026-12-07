export default function Icon({ name, size = 20 }) {
  const filled = {
    playFill: "M7 5.2v13.6L18.4 12 7 5.2Z",
    starFill:
      "m12 2.4 2.95 6 6.62.96-4.79 4.67 1.13 6.59L12 17.5l-5.91 3.12 1.13-6.59L2.43 9.36l6.62-.96L12 2.4Z",
  };
  const paths = {
    moon: "M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z",
    sun: "M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5l1.5 1.5M5 19l1.5-1.5M17.5 6.5l1.5-1.5M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
    home: "M3 10 12 3l9 7M5 9v12h14V9M9 21v-7h6v7",
    film: "M4 3h16v18H4zM4 7h16M4 17h16M8 3v18M16 3v18",
    tv: "M3 7h18v13H3zM8 3l4 4 4-4",
    spark: "m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3z",
    bookmark: "M6 3h12v18l-6-4-6 4z",
    clock: "M12 8v5l4 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
    search: "M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
    plus: "M12 5v14M5 12h14",
    minus: "M5 12h14",
    tag: "M12 3H5a2 2 0 0 0-2 2v7l8.6 8.6a2 2 0 0 0 2.8 0l5.2-5.2a2 2 0 0 0 0-2.8L12 3ZM7.5 7.5h.01",
    arrow: "M5 12h14m-5-5 5 5-5 5",
    chevronLeft: "m15 18-6-6 6-6",
    chevronRight: "m9 18 6-6-6-6",
    chevronDown: "m6 9 6 6 6-6",
    pause: "M9 6.5v11M15 6.5v11",
    star: "m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.6Z",
    user: "M19 20a7 7 0 0 0-14 0M12 11a3.8 3.8 0 1 0 0-7.6 3.8 3.8 0 0 0 0 7.6Z",
    check: "m5 12 4 4L19 6",
    settings:
      "M9.5 2h5l.6 2.5 1.8 1 2.5-.7 2.5 4.4-1.9 1.8v2l1.9 1.8-2.5 4.4-2.5-.7-1.8 1-.6 2.5h-5l-.6-2.5-1.8-1-2.5.7L2.1 14.8 4 13v-2L2.1 9.2l2.5-4.4 2.5.7 1.8-1L9.5 2ZM15.2 12a3.2 3.2 0 1 1-6.4 0 3.2 3.2 0 0 1 6.4 0Z",
    close: "m6 6 12 12M6 18 18 6",
    grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
    clapper:
      "M4 11h16v8.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5V11Zm0 0V6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5V11M8.5 5 11 11M14 5l2.5 6",
    mask: "M5 4h14v7a7 7 0 0 1-14 0V4Zm4 5h.01M15 9h.01M9.5 13.5a3.5 3.5 0 0 0 5 0",
    smile:
      "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9 9.5h.01M15 9.5h.01M8.5 14a4.2 4.2 0 0 0 7 0",
    scifi:
      "m12 2.5 2.3 7.2 7.2 2.3-7.2 2.3L12 21.5l-2.3-7.2-7.2-2.3 7.2-2.3L12 2.5Z",
    ghost:
      "M12 3a7 7 0 0 0-7 7v10l2.3-1.8L9.7 20 12 18.2 14.3 20l2.4-1.8L19 20V10a7 7 0 0 0-7-7Zm-2.5 7.5h.01m4.99 0h.01",
    heart:
      "M12 20.3s-7.4-4.6-7.4-10A4.2 4.2 0 0 1 12 7.5a4.2 4.2 0 0 1 7.4 2.8c0 5.4-7.4 10-7.4 10Z",
    sword: "M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2",
    gamepad:
      "M6.2 8h11.6a3.8 3.8 0 0 1 3.7 4.7l-.8 3.8A2.5 2.5 0 0 1 16.3 18l-1.5-2H9.2l-1.5 2a2.5 2.5 0 0 1-4.4-1.5l-.8-3.8A3.8 3.8 0 0 1 6.2 8ZM8 12h2.4M9.2 10.8v2.4m5.6-1.7h.01m2.19 1.2h.01",
    calendar:
      "M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v10a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-10ZM8 3v3.5M16 3v3.5M4 10h16",
  };
  if (filled[name]) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d={filled[name]} />
      </svg>
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name] || paths.film} />
    </svg>
  );
}
