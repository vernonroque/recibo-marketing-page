# Recibo — landing page

A single, static landing page validating the Recibo expense tracker (iOS, built on your receipt parser API). Plain HTML/CSS/JS, no build step, no frameworks.

## Structure

```
index.html      → markup/content only
css/styles.css  → all design tokens, layout, light + dark themes
js/main.js      → theme toggle, form handling, small animations
```

Content, styling, and behavior are kept in separate files on purpose — edit copy in `index.html` without touching layout, and vice versa.

## Deploying to Netlify

1. Drag this whole folder onto [app.netlify.com/drop](https://app.netlify.com/drop), **or** connect it as a Git repo and let Netlify build it (no build command needed — it's static).
2. The two email signup forms already use **Netlify Forms** (`data-netlify="true"`). Once deployed, submissions will show up automatically under your site's **Forms** tab in the Netlify dashboard — no backend, database, or third-party form service required.
3. Optional: in Netlify's dashboard, turn on email notifications (Site settings → Forms → Form notifications) so you get pinged the moment someone signs up.

## Customizing

- **Copy / name**: "Recibo" is a placeholder name (Spanish for "receipt") — search-and-replace it in `index.html` if you land on something else.
- **Colors / fonts**: everything lives in the `:root` and `html[data-theme="dark"]` blocks at the top of `css/styles.css`. Change `--accent` to re-theme the whole site in one edit.
- **Dashboard mockups**: the three "phone" screens are built from plain CSS/HTML (no images), so the numbers, bars, and labels can be edited directly in the markup.
- **Netlify Forms plan limits**: the free tier includes 100 form submissions/month — worth knowing before a launch push (e.g. Product Hunt, Reddit, IndieHackers).

## Theme behavior

The toggle in the nav switches between light and dark and remembers the choice (`localStorage`). Until someone clicks it, the page follows the visitor's OS-level light/dark setting automatically.
