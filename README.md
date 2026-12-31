# Ryan Qin's Personal Website

Source code for Ryan Qin's portfolio at [ryanqin.com](https://ryanqin.com).

### Tech

- Framework: [Next.js](https://nextjs.org/)
- Hosting: [Vercel](https://vercel.com)
- Styling: [shadcn/ui](https://ui.shadcn.com/) with [Tailwind CSS](https://tailwindcss.com)
- Design: [Figma](https://figma.com)

### Features

- Statically generated posts from markdown, with search engine optimization ([writing](https://ryanqin.com/writing)).
- Stories written in Markdown, including [Leo & Cate](https://ryanqin.com/Leo&Cate) with an interactive terminal.
- WAV playback from a default music library or your own files, with stereo analog VU meters, adjustable RC response, and a live FFT spectrum analyzer.
- Thoroughly tested responsive design and ARIA compliance.

### Editing Projects

The Projects tab opens the local `/projects` page. Edit its project rows in
[`app/(projects)/projects/content.ts`](<app/(projects)/projects/content.ts>).
Add project images to `public/images/projects/`.

See the [Projects editing guide](docs/projects.md) for a complete example, all
editable fields, image sizing, links, and instructions for adding or removing projects.

### Cate voice chat

The Chatbot shortcut on Leo & Cate opens Chat.LC. See the
[setup guide](docs/cate-chat.md) for Grok credentials, the character notes,
session controls and Vercel deployment.

### Editing Experiences

Edit [`app/(home)/about/content.ts`](<app/(home)/about/content.ts>) to change roles,
dates, summaries, locations, and company links. See the
[Experiences editing guide](docs/experiences.md) for logo settings and adding entries.

### Default DSP music

Add mono or stereo `.wav` files directly to `public/music/`. The DSP page lists them
in the **Default music** combobox. During local development, the list refreshes
every 10 seconds while the page is visible, when you return to the tab, or when you
click **Refresh**. On Vercel, the catalog is generated during each production build:
commit and push added, renamed, or removed tracks to update the deployed library.

WAV files are served directly as static `/music/...` assets, outside server functions.
Choose a track, then press **Play**. The separate **My WAV** button loads a file from
your device. See [the music folder guide](public/music/README.md) for details.

<details>
<summary>Developer to-dos</summary>
<br>

</details>

### License

This portfolio is adapted from [plettj/plett.dev](https://github.com/plettj/plett.dev)
by Josiah Plett. The original template's terms are retained below:

1. If you intend to copy much of this website, simply fork the repo, and remove all my personal text and files before you deploy.
2. Drop a star and credit me if you found this repo useful. :-]
3. Otherwise, enjoy!
