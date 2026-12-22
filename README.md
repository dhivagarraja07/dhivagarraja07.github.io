# Dhivagar Raja Portfolio

Live site: https://dhivagarraja07.github.io/

## Run locally

From this folder, run `python -m http.server 8000`, then open
http://127.0.0.1:8000/.

## Add portfolio content

- **Certificates:** Copy the image into `assets/certificates/`, then add an
  object to `certifications.items` in `data.js`. Include `title`, `image`,
  descriptive `alt`, and a `category` such as `Programming` or `Course`.
- **Projects:** Add an object to `projects.items` in `data.js`. Include a
  `name`, a short `description`, and `category` (for example, `Programming` or
  `Hackathon`). Optional screenshots go in `assets/projects/`; provide their
  `image` path and descriptive `alt`.
- **Drawing and Football photos:** Copy photos into `assets/gallery/`, then add
  entries to `hobbies.items` in `data.js` with `category` (`Drawing` or
  `Football`), `image`, and descriptive `alt`. The “Beyond Code” section stays
  hidden until at least one valid photo is listed.
- **Resume:** Place the PDF at the path in `resume.path` (by default,
  `assets/resume.pdf`). The download links appear only when that file is
  available.

The certificate and project category chips are generated from each item's
`category`. Existing text and links should remain in `data.js`.

## GitHub repositories

The repositories section loads public, non-fork repositories for the account in
`github.username` in `data.js`. Cards show each repository link and available
description, language, default branch, last update, stars, and forks. Add a
description to a repository on GitHub if you want it shown instead of the
missing-description notice.

## Contact form

The contact form is configured with Formspree form ID `moewkgwg`. To change it,
update `contact.formspreeId` in `data.js` with the ID from your Formspree
endpoint. The form validates required fields and includes a spam honeypot.

## Publishing and search engines

The GitHub Pages workflow deploys the site when changes are pushed to `main`.
In the repository's **Settings > Pages**, choose **GitHub Actions** as the
deployment source. The default live URL is
https://dhivagarraja07.github.io/. The Open Graph and Twitter image metadata is
hydrated from `site.socialImage` in `data.js`.
