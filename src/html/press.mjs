export const STYLES = [['stack', 'Stacked'], ['sun', 'Sun'], ['cut', 'Cut paper'], ['wave', 'Waves'], ['tile', 'Tiles'], ['melt', 'Melted']];
/** The poster maker. */
export const pressSection = () => `<section class="press" id="press" data-head="k"><div class="press-say"><h2>Make a poster</h2><p>Type something, pick a style, then shuffle until you like it. The colours are the 1930s sets from <a class="link" href="/work/atlas" data-c="#f7c93b">Amelio Atlas</a>.</p>
<label class="press-in"><span>Your words</span><input type="text" maxlength="28" value="Slow Sunday" autocomplete="off" spellcheck="false"></label>
<label class="press-in"><span>A smaller line</span><input type="text" maxlength="48" value="Breakfast from seven, home by noon" autocomplete="off" spellcheck="false"></label>
<div class="press-styles" role="group" aria-label="Style">${STYLES.map(([k, n], i) => `<button type="button" data-style="${k}" aria-pressed="${!i}">${n}</button>`).join('')}</div>
<div class="press-do"><button type="button" class="btn" data-a="shuffle">Shuffle</button><button type="button" class="link" data-a="colour">New colours</button><button type="button" class="link" data-a="save">Save it as a picture</button></div><p class="press-note" role="status"></p></div>
<div class="press-bed"><canvas width="1080" height="1440" role="img" aria-label="Your poster"></canvas></div></section>`;
