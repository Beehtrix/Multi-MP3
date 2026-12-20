// Round 2 (2026-12-20): the new screens the backlog's decisions need. Fields: the visual-redesign skill's
// references/pick-page.md. Each view also carries how scripts/shoot.mjs photographs it (state, dev, t, page):
// scripts/snap/<page>.html?o=<id>-<a|b|today>&s=<state>&t=<t>, on the made-up demo library.
const PAGE = {
  title: 'Multi-MP3: eight new screens to pick',
  intro: 'You picked the overall look (A · Tidy) and what every feature does. These eight need a layout before they can be built. Each picture is the real app on a made-up demo library, with the option drawn in. None of it is built. Tap a picture to see it large, then use the arrow keys to switch between today and each option.',
  key: 'picks-2026-12-20-new-screens',
  issues: 'https://github.com/TC6IDM/Multi-MP3/issues/',
  scheme: 'light dark',
  fonts: 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600..700&display=swap',
  theme: {
    bg: 'light-dark(#f8f6f2, #191715)', panel: 'light-dark(#fefdfb, #211f1c)', line: 'light-dark(#dcd8d0, #3b3834)',
    ink: 'light-dark(#2b2723, #efebe4)', dim: 'light-dark(#5b5650, #c4bfb6)', accent: 'light-dark(#1f6f8b, #77d6e2)',
    'accent-ink': 'light-dark(#fbfdfe, #10262c)', body: 'system-ui, "Segoe UI", sans-serif', display: '"Bricolage Grotesque", system-ui, sans-serif',
  },
};

// The views: dark at 1280×800 and 390×844 for each state, plus one light desktop picture.
const V = (states, page) => [
  ...states.flatMap(([s, name, pg]) => [
    { key: `${s}-desk`, name: states.length > 1 ? `${name}, desktop` : 'Desktop', state: s, dev: 'desk', t: 'dark', page: pg || page },
    { key: `${s}-phone`, name: states.length > 1 ? `${name}, phone` : 'Phone', state: s, dev: 'phone', t: 'dark', page: pg || page },
  ]),
  { key: `${states[0][0]}-light`, name: states.length > 1 ? `${states[0][1]}, light` : 'Desktop, light', state: states[0][0], dev: 'desk', t: 'light', page: states[0][2] || page },
];

const TABS = [
  { id: 'songs', name: 'Songs and runs', lead: 'Where the song-level things you decided go: the playlist page, close YouTube matches, and a past run opened in History.', items: [
    { id: 'Q1', mock: 'playlist', name: 'The playlist page (#206, #207, #43, #39, #40, #41)',
      ask: 'The playlist page gains the songs’ real names, how many are missing, each song’s tags, the YouTube video a song came from, Ignore, and Use another source. Where do they go?',
      today: 'File names with the (0001) prefix, a size, a play button. Missing songs aren’t listed.',
      views: V([['details', 'A song’s details open'], ['missing', 'Fixing a missing song'], ['list', 'Just the list']], '13-playlist-page'),
      options: [
        { key: 'a', name: 'One list', pick: true, text: 'All 95 songs in order, the 13 missing ones in their places with the reason. An arrow opens a song’s tags and actions under it. Filters: All, Missing, From YouTube.' },
        { key: 'b', name: 'Missing first, details beside', text: 'A “13 songs are missing” box above the list with Use another source and Ignore on each. A song’s ⋯ opens its tags in a side panel, or a sheet on a phone.' },
      ],
      why: 'Gaps show where they are in the playlist, and there is one thing to learn (the arrow), the same on a phone.',
      risk: 'A: the missing songs are spread through a long list; the Missing filter is how you see them together. B: a side panel is a new kind of place in this app, and missing songs lose their place in the order.' },
    { id: 'Q2', mock: 'matches', name: 'Checking close YouTube matches (#42)',
      ask: 'When YouTube has something close but not sure, the app keeps the top 3 and asks you. How do you go through them?',
      today: 'Nothing to check: a close match below the bar is skipped without asking, and the song counts as failed.',
      views: V([['x', '']], '07-library'),
      options: [
        { key: 'a', name: 'A list in the Library', pick: true, text: 'A “Check matches (3)” button beside Failed tracks opens a list like the failed report: each wanted song, its candidates with length and what differs, Use this on each.' },
        { key: 'b', name: 'One at a time', text: 'The same button opens a dialog: your song and the YouTube video side by side, a tick or warning on title, artist and length. Use this one, Show another, or None of these.' },
      ],
      why: 'Quick to clear when the answers are obvious, and it is the same shape as the failed report you already know.',
      risk: 'A: comparing lengths and names across a row is more reading. B: slow with a dozen songs, one dialog each.' },
    { id: 'Q3', mock: 'history', name: 'History: opening a past run (#211, #36)',
      ask: 'Each History row opens to show its playlists, the songs that changed, and Retry failed. Grouped how?',
      today: 'One row per run with totals. Rows can’t be opened.',
      views: V([['x', '']], '11-history'),
      options: [
        { key: 'a', name: 'By playlist', pick: true, text: 'Each playlist of the run with its counts and its own Retry failed; under it the songs that were new, came from YouTube, failed or were removed.' },
        { key: 'b', name: 'By change', text: 'The run’s songs grouped by what happened: new, found on YouTube, failed, left. One Retry failed for the run.' },
      ],
      why: 'It matches how you think about the library, by playlist, and how a run is laid out on Live.',
      risk: 'A: a run over many playlists gets long. B: you don’t see which playlist did badly, and it changes the decided “its playlists with counts” (#211).' },
  ] },
  { id: 'adding', name: 'Adding and running', lead: 'The Links tab: adding a link, the first run, the run bar, and running one playlist.', items: [
    { id: 'Q4', mock: 'add', name: 'Adding a playlist link (#33, #198)',
      ask: 'Adding a link first checks it (name, songs, cover), keeps your text when the link is wrong, and takes a pasted list. Where does the check show?',
      today: 'A link field, a label field and Add. A wrong link clears what you typed.',
      views: V([['checked', 'A YouTube link'], ['spotify', 'A Spotify link'], ['rejected', 'A mistyped link'], ['many', 'Three links at once']], '01-links'),
      options: [
        { key: 'a', name: 'Under the field', pick: true, text: 'The field stays at the top of Links. Check shows what was found right under it, with Add playlist and Cancel. You rename it in the list, as today.' },
        { key: 'b', name: 'In a dialog', text: 'An Add playlist button by the heading opens a dialog: paste, see the cover and name large, rename it, Add.' },
      ],
      why: 'No new window, and it is where you add links today.',
      risk: 'A: the result pushes the list down while it shows. B: one more tap to start, and on a phone the dialog covers the list.' },
    { id: 'Q5', mock: 'first', name: 'The first run, with no playlists yet (#32)',
      ask: 'An empty Links tab explains what to paste and where the files go, and the Library shows a one-time note after the first run. How should it read?',
      today: 'An empty list and nothing else. The Library says nothing after the first run.',
      views: V([['empty', 'Links, empty'], ['after', 'Library, after the first run', '07-library']], '01-links'),
      options: [
        { key: 'a', name: 'Quiet guide', text: 'Under the field, the three services with the kind of link each takes. In the Library after the first run, one note on what to do with the files.' },
        { key: 'b', name: 'Three steps', pick: true, text: 'Paste a playlist, Download it, Put it on your iPhone, side by side. The Library shows the same steps after the first run, the first two ticked.' },
      ],
      why: 'The whole job in one look, and the same steps come back with progress, so it’s clear what’s next.',
      risk: 'B is bigger. Either is only seen once or twice.' },
    { id: 'Q6', mock: 'runbar', name: 'The run bar: format, Preview, an old yt-dlp (#31, #34, #37, #210)',
      ask: 'The bar gains the format (AAC or MP3, with the size), Preview, “Only from”, and a warning when yt-dlp is old. The audit cut it from 237px to 115px on a phone. How does it take four more things?',
      today: 'From chips, speed and Download. No format, no preview, no yt-dlp warning.',
      views: V([['idle', 'Ready to run'], ['options', 'Settings open'], ['preview', 'After Preview']], '01-links'),
      only: { 'options-desk': ['b'], 'options-phone': ['b'] },
      options: [
        { key: 'a', name: 'Everything on the bar', text: 'Only from, speed and format side by side, the size by the format, Preview next to Download, the yt-dlp warning on top. Preview opens a dialog.' },
        { key: 'b', name: 'Settings in one line', pick: true, text: 'One line, “Balanced, AAC · All services · about 1 MB a minute”. Tap it and Only from, Speed and Format unfold, each with a caption. Preview unfolds the bar the same way.' },
      ],
      why: 'The bar stays small on a phone, and the captions you asked for (#197) have room. You rarely change these.',
      risk: 'A: on a phone the bar grows back to about 190px. B: changing a setting is one tap more.' },
    { id: 'Q7', mock: 'rows', name: 'Running one playlist, and the speed on Library (#35, #212)',
      ask: 'Each link row gets a Run button (Library rows already have Resume and Check for new), and the Library shows the speed those buttons use. Visible buttons or a menu?',
      today: 'No Run on link rows. The Library doesn’t say which speed its buttons use.',
      views: V([['library', 'Library'], ['links', 'Links', '01-links']], '07-library'),
      options: [
        { key: 'a', name: 'Visible buttons', pick: true, text: 'A Run button on every link row beside the bin. The Library gets the same Careful / Balanced / Fast switch as the run bar. Library rows stay as A · Tidy drew them.' },
        { key: 'b', name: 'One button and a menu', text: 'Each row keeps one main action; Retry failed, Preview, Open on its site and Reset (or Remove) move into a ⋯ menu. A Speed drop-down on the Library.' },
      ],
      why: 'Nothing hidden, and the speed looks the same wherever you set it.',
      risk: 'A: link rows get a fourth control. B: Reset and Retry failed move into a menu, which changes what A · Tidy decided.' },
  ] },
  { id: 'live', name: 'Live', lead: 'How the Live tab says a run ended, and that it lost the server.', items: [
    { id: 'Q8', mock: 'ended', name: 'How a run ended, and a lost connection (#195, #155, #208, #152)',
      ask: 'Live shows how the last run ended until the next one starts, and says clearly when it can’t reach the server. What does that look like?',
      today: 'Only the top chip changes. With the server gone, the page keeps saying Downloading.',
      views: V([['finished', 'A run just finished'], ['offline', 'The server stopped answering']], '04-live'),
      options: [
        { key: 'a', name: 'A result banner', pick: true, text: 'One panel on top of Live: how it ended, the counts, Show failed and Retry failed. A lost server shows a bar under the top bar on every tab.' },
        { key: 'b', name: 'What changed', text: 'The top of Live lists the run’s changes (new, found on YouTube, failed, left), each opening to its songs. A lost server shows a panel in Live and dims the old figures.' },
      ],
      why: 'It says it in one read, and the lost-server bar can’t be missed on any tab. The list of songs is in History.',
      risk: 'A: which songs changed is one tap away, in History. B: it repeats History, and the lost-server panel is only on Live.' },
  ] },
];
