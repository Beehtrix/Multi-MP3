// The round's content: page.js draws the comparison page from this. Fields named in page.js as
// HTML (summary, facts' values, moves, findings, the callouts, record) are this round's own prose.
window.ROUND = {
  states: [
    { id: '01-links', label: 'Links' },
    { id: '03-links-text-editor', label: 'Links: edit as text' },
    { id: '04-live', label: 'Live, mid-run' },
    { id: '05-live-playlist-open', label: 'Live: a playlist open' },
    { id: '06-live-run-log', label: 'Live: the run log' },
    { id: '07-library', label: 'Library' },
    { id: '08-library-failed-report', label: 'Library: the failed report' },
    { id: '09-library-search', label: 'Library: searched for "mix"' },
    { id: '10-library-reset-dialog', label: 'Library: the Reset all dialog' },
    { id: '11-history', label: 'History' },
    { id: '12-system', label: 'System' },
    { id: '13-playlist-page', label: 'Playlist page, a song playing' },
    { id: '14-playlist-page-long-name', label: 'Playlist page, a very long name' },
  ],

  summary: `
    <p><strong>What this is.</strong> Three ways the whole web UI could look, next to how it looks
    today. Every pane is the real page: the product's own markup and stylesheet on a made-up demo
    library, with one extra stylesheet per direction. Click inside a pane to move between tabs,
    open the failed report or the Reset all dialog (its buttons do nothing here). Pick a screen,
    a theme and the sizes in the bar above.</p>
    <p><strong>All three fix every problem the audit found</strong> (below): the 2,241px of blank
    page under an open Live playlist, the phone run bar that covers a quarter of the screen, the
    History table that loses its labels on a phone, two light-mode colours under 4.5:1 and a track
    list a keyboard can't reach. Those fixes are shared, so the choice is only about the look.</p>
    <p><strong>My pick: A, Tidy.</strong> It fixes everything with the smallest stylesheet and
    moves nothing anyone has learned, which suits an app one person uses daily. B is the one to
    take if you want more on screen; C if you want the Library to feel like a music app.
    Nothing is built until you choose: tell me A, B, C, a mix ("A, with B's Library rows"), or
    "none of these".</p>`,

  options: [
    {
      name: 'Original',
      dir: '',
      idea: 'Today, unchanged: the real stylesheet with none of the fixes below, so every audit problem shows.',
      facts: [
        ['Phone, Links', 'Run bar 237px tall (28% of a 390×844 screen, 42% at 320×568); page 1,680px.'],
        ['Phone, Library', 'Rows 152px on average; page 1,785px; 20 buttons on screen, eight of them red Reset.'],
        ['Desktop, Library', 'Rows 74px; page 962px at 1280×800.'],
        ['Known faults', 'All eight audit findings. axe: a track list without keyboard access, two light-mode contrast failures.'],
      ],
      moves: [],
    },
    {
      name: 'A · Tidy',
      dir: 'a-tidy',
      pick: true,
      idea: 'Keep the look you have; fix what the audit found and calm the Library down. Nothing moves to a new place on desktop.',
      facts: [
        ['The idea', 'Today\'s design was audited to 19/20 a month ago. The problems are on phones and in a few details, so fix those and leave the rest alone.'],
        ['Signature move', 'Each Library row\'s Reset goes quiet (grey until you point at it or tab to it); only Reset all stays red, set apart by a gap. The Library tab\'s failure count turns the warning colour instead of the accent.'],
        ['Phone', 'Library rows: cover on the left spanning two lines, the actions on one scrolling line. Rows 129px (from 152), page 1,575px. Link rows put the sync status on a second line. Run bar 115px.'],
        ['Reuses', 'Every token, font and component as it is. Meta numbers use the text face\'s tabular figures instead of switching to the mono face at 11px.'],
        ['Motion', 'None added. The spinning in-flight icon stays the only motion.'],
        ['Cost when shipped', 'About 2.5 KB of CSS (1.2 KB gzipped) plus the shared fixes. No markup changes besides the shared ones.'],
        ['Honest risk', 'The least visible change. If what you want is a fresh look, this isn\'t it.'],
      ],
      moves: [
        { what: 'Phone Library row actions', from: 'a wrapped block under the file count', to: 'one scrolling line beside the cover', why: 'Rows shrink by about 23px each and the eight Reset buttons stop reading as a wall of red.' },
      ],
    },
    {
      name: 'B · Ledger',
      dir: 'b-ledger',
      idea: 'Denser and plainer: a tool that shows more of the library per screen, like a well-kept ledger.',
      facts: [
        ['The idea', 'The app is a list of playlists and songs you check on. Smaller radii, text-only buttons and dot-plus-word statuses get more rows on screen.'],
        ['Signature move', 'The run status leaves the top bar for a 30px status line fixed at the bottom of the window, like an editor\'s.'],
        ['Desktop', 'Library rows 57px (from 74): the demo library fits on one 1280×800 screen. Covers 36px, progress bars 2px, the failed report and the queue ruled like a table.'],
        ['Phone', 'Library rows 112px, page 1,365px (from 1,785). Links\' first row starts 44px higher.'],
        ['Reuses', 'The same tokens and fonts; body text 14px; radii 4/3/3px. Pills become a coloured dot and a word.'],
        ['Motion', 'None added.'],
        ['Cost when shipped', 'About 3.8 KB of CSS (1.6 KB gzipped). The top bar loses its blur so the status line can be fixed (a blurred parent traps fixed children).'],
        ['Honest risk', 'The status line is a new place to look for "is it running?". Text-only buttons are less obviously buttons until you point at them.'],
      ],
      moves: [
        { what: 'Run status', from: 'the top bar, beside the title', to: 'a status line along the bottom of the window', why: 'It is read at a glance while scrolling a long Live list, and the bottom stays put.' },
      ],
    },
    {
      name: 'C · Covers',
      dir: 'c-covers',
      idea: 'Make the Library look like a record shelf: cover art first, the way Apple Music shows playlists.',
      facts: [
        ['The idea', 'These are music playlists that end up in Apple Music. Showing the covers big makes the Library recognisable at a glance.'],
        ['Signature move', 'The desktop Library becomes a grid of tiles (square cover, name on two lines, counts, actions) instead of rows.'],
        ['Desktop', 'The run bar floats as a raised dock, at most 760px wide. Live lanes sit on surfaces. The playlist page cover grows to 220px.'],
        ['Phone', 'One-column shelf rows with an 88px cover; page 1,882px (about the same as today). Actions on one scrolling line.'],
        ['Reuses', 'The same tokens and fonts, and the covers the app already saves in <code>.icons/</code>.'],
        ['Motion', 'None added.'],
        ['Cost when shipped', 'About 3.4 KB of CSS (1.3 KB gzipped). The desktop Library page grows from 962px to 1,594px for eight playlists.'],
        ['Honest risk', 'Playlists without a cover (one in the demo, more for engine playlists whose thumbnail failed) leave a blank tile. Fewer playlists per screen, and the only shadows in the app.'],
      ],
      moves: [
        { what: 'Run bar', from: 'a full-width bar along the bottom', to: 'a raised dock floating above the page', why: 'It reads as the one main control.' },
        { what: 'Library layout', from: 'rows', to: 'a grid of cover tiles', why: 'Covers are how you recognise a playlist.' },
      ],
    },
  ],

  auditIntro: `Measured on the demo library with the layout sweep, axe and a browser, at 1280×800,
    390×844 and 320×568, dark and light. The Impeccable detector reports 0 findings today; these are
    the things it can't see. File and line point at today's code.`,

  findings: [
    {
      title: 'Opening a playlist on Live adds 2,241px of empty page',
      body: 'The screen-reader text inside each track row is positioned against the page, not the scrolling list, so the page grows to 3,439px while its content is 1,198px. You can scroll far below the last thing on screen.',
      where: '<code>static/style.css:370</code> (<code>.track-list</code> has no <code>position</code>), <code>templates/index.html:1127</code>. Shared fix: <code>.track-list{position:relative}</code>.',
      img: 'audit/f1-live-blank.webp',
      alt: 'The Live tab at 1280 wide with a playlist open; the page continues far below the content as empty space.',
    },
    {
      title: 'The open track list can\'t be reached by keyboard',
      body: 'It scrolls, but nothing in it takes focus, so arrow keys can\'t scroll it (axe, serious).',
      where: '<code>templates/index.html</code> (the <code>.track-list</code> built in the Live renderer). Shared fix: <code>tabindex="0"</code>, <code>role="region"</code> and a name.',
    },
    {
      title: 'Two light-mode colours under 4.5:1',
      body: 'The green "Up to date" and "All done" chips are 4.21:1; the size of the song that\'s playing is 4.4:1.',
      where: '<code>static/style.css:70-71</code> (light <code>--ok</code>/<code>--ok-soft</code>), <code>:232</code>, <code>:435</code>. Shared fix: a darker light <code>--ok</code> (passes axe) and <code>--text-2</code> for the playing size.',
      img: 'audit/f3-light-chips.webp',
      alt: 'Light-mode link rows with green "Up to date" chips.',
    },
    {
      title: 'On a phone the run bar covers a quarter of the screen',
      body: '237px tall: 28% of a 390×844 screen, 42% of a 320×568 one, where it starts at y=331. The provider chips, the speed control and the legend each take their own row.',
      where: '<code>static/style.css:259-268</code>, <code>:501-511</code>. Shared fix: chips on one scrolling line, the legend hidden on phones, Download takes the rest of its row: 115px.',
      img: 'audit/f4-run-bar.webp',
      alt: 'The Links tab on a 390 wide phone; the run bar fills the bottom quarter.',
    },
    {
      title: 'The tab strip cuts "System" off at 390 with no cue that it scrolls',
      body: 'The fifth tab shows as "Systen" against the edge.',
      where: '<code>static/style.css:503</code>. Shared fix: tighter tab padding under 760px and 400px, scroll snapping.',
      img: 'audit/f5-tabs.webp',
      alt: 'The tab strip at 390 wide; the last tab is cut off.',
    },
    {
      title: 'The phone Library is long and loud',
      body: 'Rows are 151 to 186px tall (1,785px for eight playlists), with 20 buttons on screen, eight of them red Reset buttons.',
      where: '<code>static/style.css:417</code>, <code>:517-519</code>. Each direction answers this its own way.',
      img: 'audit/f6-library-phone.webp',
      alt: 'The Library at 390 wide: tall rows, each ending in a red Reset button.',
    },
    {
      title: 'History on a phone shows values without labels',
      body: 'The table head is hidden under 760px, so "2", "42/42" and "7m 58s" stand alone.',
      where: '<code>static/style.css:522</code>. Shared fix: each cell shows its column name before the value.',
      img: 'audit/f7-history-phone.webp',
      alt: 'History at 390 wide: rows of numbers with no column names.',
    },
    {
      title: 'Meta lines mix two type faces at 11.3px',
      body: 'Library and Live meta lines switch from the system face to JetBrains Mono mid-sentence for each number, at the smallest size in the app.',
      where: '<code>static/style.css:102</code>, <code>:414</code>. A and B use the text face\'s tabular figures; C keeps the mono face and raises the size.',
      img: 'audit/f8-meta-faces.webp',
      alt: 'A Library meta line where the numbers are in a different, monospaced face.',
    },
  ],

  sharedFixes: `<p><strong>Shared by A, B and C</strong> (<code>kit/shared.css</code>,
    <code>kit/shared.js</code>): findings 1, 2, 3, 4, 5 and 7. They aren't a matter of taste, so
    they'd ship whichever direction you pick, or alone if you pick the Original. The Library tab's
    failure count also stops using the accent colour (the accent means "go", not "something
    failed").</p>`,

  keptByAll: `<p><strong>Kept by all three:</strong> tokens only, one ice-cyan accent and no
    provider colours; the banned list in CLAUDE.md (no side stripes, gradients, glows, hover lifts,
    uppercase labels); Bricolage Grotesque, system UI and JetBrains Mono; no new actions, statuses
    or words; the same data; the Live tab's O(1) updates and no <code>innerHTML</code> with data.
    axe is clean for every direction in both themes at 1280 and 390.</p>`,

  record: `
    <p>Run overnight on 2026-12-18 with the <code>mmp-visual-redesign</code> skill, without the
    owner; the choices that would have been questions are in this round's <code>DECISIONS.md</code>.</p>
    <ul>
      <li><strong>Demo library only.</strong> <code>seed_demo.py</code> builds eight made-up
      playlists across Spotify, YouTube and SoundCloud through the app's own StateStore, served on
      port 8082. No real library, links or account appear anywhere.</li>
      <li><strong>Today</strong> was photographed by the <code>mmp-today-capture</code> agent: 14
      states at 1280 and 390, dark and light (<code>today/</code>, 56 frames).</li>
      <li><strong>The panes</strong> are each state's real markup saved by <code>kit/snap.mjs</code>,
      with <code>kit/app.css</code> (today's stylesheet; light mode switchable, phone touch rules
      keyed on width) and one <code>dirs/&lt;code&gt;.css</code> per direction.</li>
      <li><strong>Checked:</strong> axe on 10 states × 4 options × 2 themes × 2 sizes; the layout
      sweep on 13 states × 3 directions at 1280, 390 and 320 (only C's two-line name clamp
      reports, a known limit of the sweep, checked by eye).</li>
    </ul>`,
};
