# THE Brown

Website for THE Brown, a coffee and eatery at Plot No. 2, Pocket C8, Sector 17,
Dwarka, New Delhi 110075. Open every day, 8:00 AM to 11:00 PM.

Plain HTML, CSS and JavaScript. No build step, no package manager, no server.

## Run it locally

```
python3 -m http.server 3000
```

Then open `http://localhost:3000`.

## Publish it

The site is static, so any file host works. For GitHub Pages, set the source to
the `main` branch and the `/` folder. The `.nojekyll` file stops Jekyll from
processing the folder.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | The home page: seven sections, the header, the mobile menu and the footer |
| `privacy.html` | Privacy Policy |
| `terms.html` | Terms and Conditions |
| `styles.css` | All styling, the mobile breakpoints and the reduced-motion rules |
| `site.js` | Scrolling, the menu preview, the enquiry form and the 3D coffee bean |
| `manifest.webmanifest` | App name, colours and icons for installed web apps |
| `favicon.ico`, `assets/icons/` | Every icon, all made from the official logo |
| `assets/photo-01.jpg` … `photo-09.jpg` | The cafe photos |
| `assets/README.txt` | Which photo goes in which section |
| `fonts/` | The three web fonts |
| `tools/make-icons.py` | Rebuilds every icon from `assets/photo-02.jpg` |

## What the site does now

The Query Book form has no server. It writes the answers into a WhatsApp
message on the visitor's own device and opens WhatsApp. Nothing is sent until
the visitor presses Send there. The phone number is `919911777496`.

The 3D coffee bean uses three.js, loaded from jsDelivr. Smooth scrolling uses
Lenis, also from jsDelivr. Both are fetched at run time, not stored here.

## There is no database and no schema yet

This project has no backend, no database and no schema of any kind. The only
data path is the WhatsApp message above.

If a backend is added later, the natural fit is to keep the current form and
post its fields to a server function instead of opening WhatsApp. The fields
are already named in `index.html`: `name`, `phone`, `topic`, `date`, `time`,
`guests`, `message`. A schema would need a table for enquiries with those
columns plus a created-at time and a status. Nothing in this repository
assumes a particular provider.

## Brand

`assets/photo-02.jpg` is the only brand mark. Do not redraw it, recolour it or
replace it with text. Every icon is generated from it by `tools/make-icons.py`.
