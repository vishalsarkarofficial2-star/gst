# Vishal Sarkar Freelance Studio

A responsive portfolio website with ten individual service pages and database-backed service enquiries.

## Preview

Install Node.js 24 or newer, then run `node server.cjs` in this folder. Open `http://127.0.0.1:4173` in your browser. `node preview.cjs` starts the same application. Opening the HTML file directly displays the pages but cannot save enquiries.

## Edit and rebuild

Edit service descriptions in `site-data.json`. Edit page content and business details in `build.cjs`, and styles in `assets/style.css`. Run `node build.cjs` to regenerate the HTML pages. Changes made directly to generated HTML will be overwritten on rebuild.

## Online hosting

This project needs a Node.js host. GitHub Pages is static hosting and cannot run its enquiry API or admin dashboard. The host must support Node.js 24 or newer, an environment secret for the admin password, and persistent storage for the SQLite database. Configure one app instance and mount the persistent storage at a path such as `/var/data`.

Use `npm run build` as the build command and `npm start` as the start command. Set these private environment values in the host dashboard:

- `NODE_ENV=production`
- `ADMIN_PASSWORD` to a new private password with at least 12 characters
- `DATABASE_PATH=/var/data/enquiries.sqlite` (replace `/var/data` with the host's persistent mount path)

The app reads the host-provided `PORT`, binds to `0.0.0.0` in production, and exposes `/healthz` for a health check. Keep the persistent volume attached to the app. Local enquiries in `data/enquiries.sqlite` are not copied to the online host automatically.

## Enquiries

Service-page forms save the name, 10-digit mobile number, email, service, message and submission time to `data/enquiries.sqlite`. Run `node enquiries.cjs` in the application folder to view saved enquiries. The forms check required fields and format only. They do not verify ownership or whether the visitor is human.

## Admin dashboard

Open `/admin.html` on the same Node.js website to view enquiries, search and filter them, update their status, or download a CSV file. The deployed app reads `ADMIN_PASSWORD` from the hosting provider's private environment settings. The local app can use an ignored `.admin-password` file.

For a local PowerShell session, set the variable and start the server:

```powershell
$env:ADMIN_PASSWORD = 'choose-a-private-password-of-12-or-more-characters'
node server.cjs
```

For an online deployment, set `ADMIN_PASSWORD` and `DATABASE_PATH` in the hosting provider's private environment settings. Do not upload `.admin-password`, `.env`, client data, or any password to GitHub. The password previously used for local admin was shared in chat, so do not reuse it for an internet-facing dashboard.

The separate Contact page still prepares an email in the visitor’s email app. Its address is `vishalsarkar.info@gamil.com` as supplied. Confirm the spelling before publishing. To change it, update `build.cjs` and `assets/site.js`, then rebuild.

Business registration numbers and contact details are publicly displayed. Confirm that these details are suitable for public publication before deployment.

## Workspace photo

The homepage workspace photo is from [Unsplash](https://images.unsplash.com/photo-1517694712202-14dd9538aa97). It illustrates a developer workspace.
