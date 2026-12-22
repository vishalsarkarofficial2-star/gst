# Vishal Sarkar Freelance Studio

A responsive portfolio website with ten individual service pages and database-backed service enquiries.

## Preview

Install Node.js 24 or newer, then run `node server.cjs` in this folder. Open `http://127.0.0.1:4173` in your browser. `node preview.cjs` starts the same application. Opening the HTML file directly displays the pages but cannot save enquiries.

## Edit and rebuild

Edit service descriptions in `site-data.json`. Edit page content and business details in `build.cjs`, and styles in `assets/style.css`. Run `node build.cjs` to regenerate the HTML pages. Changes made directly to generated HTML will be overwritten on rebuild.

## Publish

Use a hosting service that runs Node.js and provides persistent disk storage. Deploy the project files and start `node server.cjs` using the host's application settings. Static-only hosting cannot save enquiries. Keep the folder structure intact and connect your domain through your host.

## Enquiries

Service-page forms save the name, 10-digit mobile number, email, service, message and submission time to `data/enquiries.sqlite`. Run `node enquiries.cjs` in the application folder to view saved enquiries. The forms check required fields and format only. They do not verify ownership or whether the visitor is human.

The separate Contact page still prepares an email in the visitor’s email app. Its address is `vishalsarkar.info@gamil.com` as supplied. Confirm the spelling before publishing. To change it, update `build.cjs` and `assets/site.js`, then rebuild.

Business registration numbers and contact details are publicly displayed. Confirm that these details are suitable for public publication before deployment.

## Workspace photo

The homepage workspace photo is from [Unsplash](https://images.unsplash.com/photo-1517694712202-14dd9538aa97). It illustrates a developer workspace.
