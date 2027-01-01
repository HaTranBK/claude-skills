// node stills.mjs <slug>: one still per scene into out/<slug>/stills (no audio needed)
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import {bundle} from '@remotion/bundler';
import fs from 'node:fs';
const slug = process.argv[2];
const inputProps = {clean: process.argv.includes('--clean')}; // no captions: thumbnail backgrounds
const v = JSON.parse(fs.readFileSync(`src/videos/${slug}/voice.json`));
const serveUrl = await bundle({entryPoint: `src/videos/${slug}/index.tsx`, outDir: `${process.cwd()}/out/${slug}/bundle`});
const chromiumOptions = {gl: 'angle'};
const browser = await openBrowser('chrome', {chromiumOptions, browserExecutable: '/usr/bin/google-chrome', chromeMode: 'chrome-for-testing'});
const composition = await selectComposition({serveUrl, id: 'Video', inputProps, puppeteerInstance: browser});
fs.rmSync(`out/${slug}/stills`, {recursive: true, force: true});
let i = 0;
for (const s of v.scenes) await renderStill({serveUrl, composition, inputProps, frame: s.startFrame + Math.round(s.frames * 0.85), output: `out/${slug}/stills/${String(i++).padStart(2, '0')}.png`, scale: inputProps.clean ? 1 : 0.25, puppeteerInstance: browser, chromiumOptions});
await browser.close({silent: true});
