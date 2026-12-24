const fs = require('node:fs');
const path = require('node:path');
const services = require('./site-data.json');
const icons = {
  funnel:'<path d="M3 4h18l-7 8v7l-4 2v-9z"/>',
  payment:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  award:'<circle cx="12" cy="9" r="6"/><path d="m8 14-1 7 5-3 5 3-1-7m-6-5 1.5 1.5L15 7"/>',
  web:'<rect x="3" y="4" width="18" height="15" rx="2"/><path d="M3 9h18M7 6.5h.1M10 6.5h.1"/>',
  crm:'<rect x="3" y="4" width="7" height="7" rx="1"/><rect x="14" y="4" width="7" height="7" rx="1"/><rect x="8" y="15" width="8" height="6" rx="1"/><path d="M6.5 11v2h11v-2M12 13v2"/>',
  phone:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 18h4"/>',
  growth:'<path d="M3 19h18M5 15l5-5 4 3 7-9M16 4h5v5"/>',
  shop:'<path d="M4 9l2-6h12l2 6M4 9v2a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 4-2M6 14v7h12v-7M10 21v-6h4v6"/>',
  doc:'<path d="M6 3h8l5 5v13H6zM14 3v6h5M9 13h7M9 17h7"/>',
  code:'<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 16"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0z"/><circle cx="12" cy="10" r="2"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/>',
  phonecall:'<path d="M6 3l4 4-2 3c2 4 3 5 7 7l3-2 3 4c-1 3-4 3-6 2C8 18 4 14 3 7c0-2 1-4 3-4z"/>'
};
const icon = key => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[key]}</svg>`;
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const button = (href,label,secondary=false) => `<a class="button ${secondary?'secondary':''}" href="${href}">${label} ${icon('arrow')}</a>`;
const brand = p => `<a class="brand" href="${p}index.html"><span class="brandmark">VS<span>.</span></span><span>Vishal Sarkar<small>Freelance Studio</small></span></a>`;
function header(p,active) {
 const links = [['Home','index.html'],['Services','services.html'],['Portfolio','portfolio.html'],['About','about.html']].map(([label,url])=>`<a class="${active===url?'active':''}" href="${p}${url}">${label}</a>`).join('');
 return `<header class="header"><div class="nav wrap">${brand(p)}<button class="menu" aria-expanded="false" aria-label="Toggle navigation">☰</button><nav>${links}<a class="navcontact" href="${p}contact.html">Contact me ${icon('arrow')}</a></nav></div></header>`;
}
function footer(p) {
 return `<footer><div class="wrap footgrid"><div>${brand(p)}<p>Digital solutions and business registration support for growing businesses.</p></div><div><h3>Explore</h3><a href="${p}services.html">All services</a><a href="${p}portfolio.html">Portfolio</a><a href="${p}about.html">About</a><a href="${p}contact.html">Contact</a></div><div><h3>Get in touch</h3><a href="tel:+919907537245">+91 99075 37245</a><a href="tel:+919907994968">+91 99079 94968</a><a href="mailto:vishalsarkar.info@gamil.com">vishalsarkar.info@gamil.com</a><p>Mathabhanga, Cooch Behar, West Bengal 735303</p></div></div><div class="wrap footbottom"><span>© <span class="year">2026</span> Vishal Sarkar</span><span>Proprietorship · GSTIN 19UEBPS4035G1ZY</span></div></footer>`;
}
function page(file,title,body,p='',active='') {
 const out=path.join(__dirname,file);
 fs.mkdirSync(path.dirname(out),{recursive:true});
 fs.writeFileSync(out,`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Vishal Sarkar offers website, app, CRM, digital marketing and business registration support in West Bengal."><title>${esc(title)} | Vishal Sarkar</title><link rel="stylesheet" href="${p}assets/style.css"><script defer src="${p}assets/site.js"></script></head><body>${header(p,active)}<main>${body}</main>${footer(p)}</body></html>`,'utf8');
}
const card = (s,p) => `<a class="servicecard" href="${p}services/${s.slug}.html"><span class="tile">${icon(s.icon)}</span><span class="category">${esc(s.category)}</span><h3>${esc(s.name)}</h3><p>${esc(s.short)}</p><span class="cardlink">Explore service ${icon('arrow')}</span></a>`;
const cards = (ss,p='') => `<div class="cards">${ss.map(s=>card(s,p)).join('')}</div>`;
const cta = (p='') => `<section class="wrap cta"><div><span class="eyebrow">LET’S TALK</span><h2>Have a project in mind?</h2><p>Share your requirements and let’s discuss the next steps.</p></div>${button(p+'contact.html','Contact me')}</section>`;
function serviceEnquiry(s) {
 if (s.slug === 'website-development') {
  return `<aside class="service-lead-card gst-lead-card" id="service-enquiry"><div class="gst-form-heading"><h2>Get Free Consultation &amp; Start Your Website Project</h2><p>Fill in your details to request a callback about website development.</p></div><form class="service-enquiry-form gst-enquiry-form" action="/api/enquiries" method="post"><input type="hidden" name="service" value="${s.slug}"><label>Full Name<input name="name" autocomplete="name" placeholder="Enter full name" required maxlength="100"></label><label>Mobile Number<input name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="10-digit number" pattern="[0-9]{10}" minlength="10" maxlength="10" title="Enter a 10-digit mobile number" required></label><label>Email Address<input name="email" type="email" autocomplete="email" placeholder="Enter email address" maxlength="254" required></label><label>Project Details<textarea name="message" rows="1" placeholder="What website do you need?" maxlength="3000" required></textarea></label><button class="button" type="submit">Submit &amp; Get Callback ${icon('arrow')}</button><p class="note enquiry-status" aria-live="polite"></p><p class="lead-privacy"><span>✓ Free consultation</span><span>✓ No obligation</span></p></form></aside>`;
 }
 if (s.slug === 'gst-registration') {
  const businessTypes = ['Proprietorship','Partnership','LLP','Private Limited Company','Public Limited Company','HUF','Other'];
  return `<aside class="service-lead-card gst-lead-card" id="service-enquiry"><div class="gst-form-heading"><h2>Get Free Consultation &amp; Start Your GST Application</h2><p>Fill in your details to request a callback about GST registration.</p></div><form class="service-enquiry-form gst-enquiry-form" action="/api/enquiries" method="post"><input type="hidden" name="service" value="${s.slug}"><input type="hidden" name="plan" value=""><p class="selected-plan" aria-live="polite" hidden></p><label>Full Name<input name="name" autocomplete="name" placeholder="Enter full name" required maxlength="100"></label><label>Mobile Number<input name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="10-digit number" pattern="[0-9]{10}" minlength="10" maxlength="10" title="Enter a 10-digit mobile number" required></label><label>Email Address<input name="email" type="email" autocomplete="email" placeholder="Enter email address" maxlength="254" required></label><label>Business Type<select name="businessType" required><option value="">Select business type</option>${businessTypes.map(type=>`<option value="${esc(type)}">${esc(type)}</option>`).join('')}</select></label><button class="button" type="submit">Submit &amp; Get Callback ${icon('arrow')}</button><p class="note enquiry-status" aria-live="polite"></p><p class="lead-privacy"><span>✓ Free consultation</span><span>✓ No obligation</span></p></form></aside>`;
 }
 return `<aside class="service-lead-card" id="service-enquiry"><span class="eyebrow">SERVICE ENQUIRY</span><h2>Send your enquiry</h2><p>Share your details about ${esc(s.name)} to get in touch.</p><form class="service-enquiry-form" action="/api/enquiries" method="post"><input type="hidden" name="service" value="${s.slug}"><label>Your name<input name="name" autocomplete="name" placeholder="Enter your full name" required maxlength="100"></label><label>Mobile number<input name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="10-digit mobile number" pattern="[0-9]{10}" minlength="10" maxlength="10" title="Enter a 10-digit mobile number" required></label><label>Email address<input name="email" type="email" autocomplete="email" placeholder="Enter your email address" maxlength="254" required></label><label>Your message<textarea name="message" rows="3" placeholder="Tell me briefly what you need" maxlength="3000" required></textarea></label><button class="button" type="submit">Submit enquiry ${icon('arrow')}</button><p class="note enquiry-status" aria-live="polite"></p><p class="lead-privacy">Your details will be used to respond to this enquiry.</p></form></aside>`;
}
const crumb = (p,title) => `<div class="crumb"><a href="${p}index.html">Home</a><span>/</span>${esc(title)}</div>`;
const visual = `<div class="visual video-visual"><div class="video-frame"><div class="video-caption"><span>▶</span> Vishal Sarkar promo video</div><video autoplay muted controls playsinline preload="auto" aria-label="Vishal Sarkar promotional video"><source src="assets/Vishal-Sarkar-Promo-Video-1-min.mp4" type="video/mp4">Your browser does not support video playback.</video></div></div>`;
const platforms = [
 ['ChatGPT','chatgpt.svg'],['Claude Code','claude.svg'],['GST.gov.in','gst.ico'],
 ['FoSCoS','foscos.ico'],['PhonePe','phonepe.svg'],['Paytm','paytm.ico'],
 ['GitHub','github.svg'],['VS Code','vscode.svg'],['Hostinger','hostinger.svg'],
 ['Meta Ads','meta-ads.svg'],['Google AdSense','google-adsense.svg','https://adsense.google.com/intl/en_in/start/'],
 ['Canva','canva.ico'],['Shopify','shopify.svg'],['WordPress','wordpress.svg'],
 ['Amazon','amazon.ico'],['Meesho','meesho.ico'],['Flipkart','flipkart.png'],['Myntra','myntra.ico']
];
const platformItems = (duplicate=false) => platforms.map(([name,logo,url]) => {
 const content = `<img src="assets/${logo}" alt="" width="30" height="30"><b>${name}</b>`;
 return url ? `<a class="platform-item" href="${url}" target="_blank" rel="noopener"${duplicate?' tabindex="-1"':''}>${content}</a>` : `<div class="platform-item">${content}</div>`;
}).join('');
const platformSection = `<section class="platforms"><div class="wrap"><div class="platform-heading"><div><span class="eyebrow">TOOLS &amp; SERVICES</span><h2>Technology &amp; Platforms We Use</h2></div></div><div class="platform-window"><div class="platform-track"><div class="platform-group">${platformItems()}</div><div class="platform-group" aria-hidden="true">${platformItems(true)}</div></div></div></div></section>`;
page('index.html','Freelance Digital Services',`<section class="hero"><div class="wrap herogrid"><div><span class="eyebrow"><i></i> INDEPENDENT FREELANCER</span><h1>Digital solutions for <em>growing businesses.</em></h1><p class="lead">I’m Vishal Sarkar. I build websites, apps and business software, and help entrepreneurs with digital marketing and registration services.</p><div class="actions">${button('services.html','Explore services')}${button('contact.html','Contact me',true)}</div><div class="location">${icon('pin')} Mathabhanga, West Bengal, India</div></div>${visual}</div></section>
${platformSection}
<section class="wrap about-feature"><div class="about-image"><img src="assets/developer-workspace-v2.jpg" alt="Laptop on a desk beside a plant and a mug" width="1400" height="933" loading="lazy"><div class="about-image-caption"><strong>Vishal Sarkar</strong><span>Freelance Developer &amp; Digital Solutions Provider</span></div></div><div class="about-copy"><span class="eyebrow">THE DEVELOPER. THE PARTNER.</span><h2>Ideas are a start. Let’s make them <em>something real.</em></h2><p>I’m Vishal Sarkar, an independent freelancer and digital solutions provider based in West Bengal, India.</p><p>I help businesses and entrepreneurs build their digital presence through websites, custom CRM systems, software, mobile applications, digital marketing and e-commerce solutions.</p>${button('about.html','More about me',true)}</div></section>
<section class="section wrap"><div class="sectionhead"><div><span class="eyebrow">WHAT I DO</span><h2>Services for your business</h2><p>Choose a service to explore the scope and how we can get started.</p></div><a class="textlink" href="services.html">View all services ${icon('arrow')}</a></div>${cards(services)}</section>
<section class="wrap homepage-block"><div class="sectionhead"><div><span class="eyebrow">HOW WE WORK</span><h2>From first conversation to delivery</h2><p>Every project starts with understanding what your business needs.</p></div></div><div class="process-grid">
<article><span>01</span><h3>Discuss your goals</h3><p>Tell me about your business, audience and the outcome you have in mind.</p></article>
<article><span>02</span><h3>Plan the scope</h3><p>We agree on the deliverables, timeline and information needed to begin.</p></article>
<article><span>03</span><h3>Build or prepare</h3><p>I work through the agreed tasks and share progress for review.</p></article>
<article><span>04</span><h3>Review and hand over</h3><p>We review the work together and discuss any next steps or ongoing support.</p></article>
</div></section>
<section class="audience-section"><div class="wrap homepage-block"><div class="sectionhead"><div><span class="eyebrow">WHO I HELP</span><h2>Support for different businesses</h2><p>Choose a starting point based on the kind of work you need.</p></div></div><div class="audience-grid">
<article><span class="tile">${icon('web')}</span><h3>Startups &amp; founders</h3><p>Launch a business website, plan a mobile app or explore registration support.</p><a class="textlink" href="services/website-development.html">Website development ${icon('arrow')}</a></article>
<article><span class="tile">${icon('shop')}</span><h3>Online sellers</h3><p>Get help with marketplace onboarding, product listings and storefront development.</p><a class="textlink" href="services/ecommerce-management.html">E-commerce support ${icon('arrow')}</a></article>
<article><span class="tile">${icon('crm')}</span><h3>Growing teams</h3><p>Organize customer records and sales workflows with a tailored CRM.</p><a class="textlink" href="services/crm-development.html">CRM development ${icon('arrow')}</a></article>
<article><span class="tile">${icon('growth')}</span><h3>Local businesses</h3><p>Build your online presence and discuss digital campaigns for your audience.</p><a class="textlink" href="services/digital-marketing.html">Digital marketing ${icon('arrow')}</a></article>
</div></div></section>
<section class="wrap projectstrip featured-project"><div><span class="eyebrow">FEATURED WORK</span><h2>Akshay B2B Solutions</h2><p>A client website for a business registration and tax services provider.</p>${button('portfolio.html','View portfolio',true)}</div><a class="project-shot" href="portfolio.html" aria-label="View Akshay B2B Solutions in the portfolio"><img src="assets/akshay-b2b-homepage.png" alt="Akshay B2B Solutions website homepage screenshot" width="1882" height="911" loading="lazy"></a></section>
<section class="wrap homepage-block"><div class="sectionhead"><div><span class="eyebrow">PROJECT PLANNING</span><h2>Ready to start? Here’s what to prepare</h2><p>A few details help us make the first conversation more productive.</p></div></div>
<div class="planning-grid">
<article><span class="tile">${icon('web')}</span><h3>Website or app</h3><p>Share your business goals, preferred pages or features, brand materials and any examples you like.</p><a class="textlink" href="services/website-development.html">Explore websites ${icon('arrow')}</a></article>
<article><span class="tile">${icon('crm')}</span><h3>CRM or software</h3><p>Describe your current workflow, the people who will use the tool and the tasks you want to simplify.</p><a class="textlink" href="services/crm-development.html">Explore CRM ${icon('arrow')}</a></article>
<article><span class="tile">${icon('shop')}</span><h3>Online marketplace</h3><p>Prepare your product categories, listing details and the marketplace you want to start with.</p><a class="textlink" href="services/ecommerce-management.html">Explore marketplace support ${icon('arrow')}</a></article>
<article><span class="tile">${icon('doc')}</span><h3>Business registration</h3><p>Tell me your business activity, location and the registration you need. We can discuss the document checklist next.</p><a class="textlink" href="services/msme-registration.html">Explore registration support ${icon('arrow')}</a></article>
</div></section>
<section class="value-section"><div class="wrap homepage-block value-grid"><div><span class="eyebrow">WORKING TOGETHER</span><h2>A personal approach to your project</h2><p>As an independent freelancer, I work directly with you to understand your goals and agree on a practical scope.</p>${button('contact.html','Discuss your project')}</div><div class="value-list"><article><h3>Direct communication</h3><p>Discuss requirements, questions and feedback with me throughout the agreed work.</p></article><article><h3>Clear project scope</h3><p>We identify the pages, features or registration tasks involved before work begins.</p></article><article><h3>Support across services</h3><p>Explore websites, apps, marketing and business registration assistance from one point of contact.</p></article></div></div></section>
<section class="wrap homepage-block faq-block"><div><span class="eyebrow">FAQ</span><h2>Common questions</h2><p>Have another question? <a href="contact.html">Get in touch.</a></p></div><div class="faq-list">
<details><summary>How do I start a project?</summary><p>Use the contact form or call me with a short description of your requirements. We can discuss the scope and next steps.</p></details>
<details><summary>Can you build a custom website?</summary><p>Yes. I offer custom-coded websites, WordPress, Shopify and AI-assisted development. The approach depends on your goals.</p></details>
<details><summary>How long will my project take?</summary><p>Timelines depend on the features, content and review process. I’ll discuss an estimate after reviewing your requirements.</p></details>
<details><summary>Do you help with business registrations?</summary><p>I provide application and document coordination support for GST, Udyam/MSME, trade licences and FSSAI. Approval rests with the relevant authority.</p></details>
<details><summary>Can you help after launch?</summary><p>Ongoing updates and support can be discussed as part of the project scope.</p></details>
</div></section>${cta()}
<section class="trust"><div class="wrap trustgrid"><div><small>BUSINESS TYPE</small><b>Proprietorship</b></div><div><small>GSTIN</small><b>19UEBPS4035G1ZY</b></div><div><small>Udyam / MSME</small><b>UDYAM-WB-05-0059217</b></div><div><small>TRADE LICENCE</small><b>Registered business</b></div></div></section>`,'','index.html');
page('services.html','Services',`<section class="wrap section inner">${crumb('','Services')}<span class="eyebrow">SERVICE DIRECTORY</span><h1>Explore all services</h1><p class="lead">Digital development, marketing, marketplace support and business registrations.</p>${cards(services)}</section>${cta()}`,'','services.html');
for (const s of services) {
 const items=s.items.map(x=>`<li><span>✓</span>${esc(x)}</li>`).join('');
 const deliver=s.deliverables.map(x=>`<li>${esc(x)}</li>`).join('');
 const related=services.filter(x=>x.slug!==s.slug&&x.category===s.category).slice(0,3);
 let websiteReviews = '';
 let body=`<section class="wrap section inner">${crumb('../',s.name)}<span class="eyebrow">${esc(s.category)}</span><h1>${esc(s.name)}</h1><p class="lead">${esc(s.intro)}</p>${button('../contact.html?service='+s.slug,'Discuss this service')}<div class="detailgrid"><article class="panel"><h2>What’s included</h2><ul class="checklist">${items}</ul></article><article class="panel"><h2>Typical deliverables</h2><ul class="bullets">${deliver}</ul></article></div><h2>How we get started</h2><div class="steps"><div><b>01</b><h3>Discuss</h3><p>Share your goals and current requirements.</p></div><div><b>02</b><h3>Plan</h3><p>Agree on scope, documents and next steps.</p></div><div><b>03</b><h3>Deliver</h3><p>Work through the agreed tasks and review progress.</p></div></div><p class="note">Scope and timelines depend on your requirements. Registration approval is decided by the relevant authority.</p></section>`;
 if (s.slug === 'gst-registration') {
  const gstDetails = `<section class="gst-content">
  <article class="panel"><span class="eyebrow">OUR POLICY</span><h2>GST service policy</h2><ul class="bullets">
  <li>We discuss eligibility, scope and service charges before proceeding.</li><li>Applicants should provide accurate information and complete required authentication themselves.</li><li>Government approval is subject to the applicable rules and verification. No fixed approval time is promised.</li><li>Documents are requested only as needed for the agreed application assistance. Discuss the sharing method with me before sending personal documents.</li>
  </ul>${button('../contact.html?service=gst-registration','Enquire about GST registration')}</article></section>`;
  const whyChoose = `<section class="why-choose"><h2>Why Choose Vishal Sarkar</h2><div class="why-grid">
  <article><span class="why-icon">${icon('web')}</span><div><h3>Online Process</h3><p>Get guidance with your online GST application and document preparation.</p></div></article>
  <article><span class="why-icon">${icon('award')}</span><div><h3>Filing Support</h3><p>Receive help reviewing details and preparing your registration application.</p></div></article>
  <article><span class="why-icon">${icon('clock')}</span><div><h3>Application Tracking</h3><p>Stay informed about application progress and the next steps.</p></div></article>
  </div></section>`;
  const gstSteps = `<section class="gst-steps"><h2>3 Simple Steps to Get Your GSTIN</h2><div class="gst-steps-grid">
  <article><span>01.</span><div><h3>Submit Documents</h3><p>Share the required business details and documents using the agreed method.</p></div></article>
  <article><span>02.</span><div><h3>Review &amp; Filing</h3><p>Get help reviewing your details and preparing the application for submission.</p></div></article>
  <article><span>03.</span><div><h3>Receive GST Certificate</h3><p>After approval, download your registration certificate from the GST portal.</p></div></article>
  </div></section>`;
  const gstDocs = `<section class="gst-documents"><h2>Documents Required for Registration</h2><div class="gst-doc-grid">
  <article><h3>Proprietorship</h3><ul><li>Proprietor’s PAN</li><li>Aadhaar for applicable authentication</li><li>Photograph</li><li>Business address proof</li><li>Bank proof, when required</li></ul></article>
  <article><h3>Partnership / LLP</h3><ul><li>Partnership or LLP deed</li><li>Firm PAN</li><li>Partners’ details and applicable Aadhaar authentication</li><li>Office address proof</li><li>Authorisation letter, where applicable</li></ul></article>
  <article><h3>Private Limited Company</h3><ul><li>Certificate of incorporation</li><li>Company PAN</li><li>Director and authorised signatory details</li><li>Business address proof</li><li>Board resolution or authorisation, as applicable</li></ul></article>
  </div><p class="note">Requirements vary by business and premises. Bank details can be provided after registration where applicable. <a href="https://tutorial.gst.gov.in/cbt/registration/gstregistration/course/story_content/external_files/GST_Registration_Document_Checklist.pdf" target="_blank" rel="noopener">GST portal checklist ↗</a></p></section>`;
  const plans = [
   {id:'basic',name:'Basic Registration',price:'₹499',description:'GSTIN application assistance and document review.'},
   {id:'standard',name:'Standard + 3 Months Filing',price:'₹1,499',description:'Registration support and 3 months of GST return filing assistance.'},
   {id:'premium',name:'Premium Business Bundle',price:'₹2,999',description:'Registration support, 6 months of filing assistance and LUT guidance where applicable.'}
  ];
  const gstPackages = `<section class="gst-packages"><h2>Affordable &amp; Transparent Packages</h2><div class="package-grid">${plans.map(plan=>`<article class="${plan.id==='standard'?'featured-plan':''}"><h3>${esc(plan.name)}</h3><div class="plan-price">${plan.price}${plan.id==='standard'?'<span>Featured</span>':''}</div><p>${esc(plan.description)}</p><a class="plan-button" href="#service-enquiry" data-gst-plan="${plan.id}" data-plan-name="${esc(plan.name)}">Choose Plan</a></article>`).join('')}</div><p class="note">Confirm the final scope and any applicable government or third-party fees before proceeding.</p></section>`;
  const gstFaq = `<section class="gst-faq" aria-labelledby="gst-faq-title"><h2 id="gst-faq-title">Frequently Asked Questions</h2><div class="gst-faq-list">
    <details><summary>How long does GST registration take?</summary><p>Timelines depend on the application, Aadhaar authentication and any verification required by the GST department. We can help you prepare and track your application. Approval timing is subject to the department.</p></details>
    <details><summary>Is physical presence required?</summary><p>Many steps can be completed online. If the GST portal requires biometric or document verification at a designated centre, you may need to visit in person.</p></details>
    <details><summary>What documents are required?</summary><p>Typically you will need PAN, identity and address details, a photograph, proof of business premises and applicable business constitution or authorization documents. Requirements vary by business type.</p></details>
  </div></section>`;
  body = body.replace('<h2>How we get started</h2>', whyChoose + gstSteps + gstDocs + gstDetails + gstPackages + gstFaq + '<h2>How we get started</h2>');
  body = body.replace(/<h2>How we get started<\/h2><div class="steps">[\s\S]*?<\/div><p class="note">Scope and timelines/, '<p class="note">Scope and timelines');
 }
 if (s.slug === 'website-development') {
  const websitePlans = [
   ['Starter Website','₹4,999',['Up to 5 pages','Responsive design','Contact form','Basic on-page SEO']],
   ['Business Growth','₹9,999',['Up to 10 pages','Customised design','Lead enquiry forms','Analytics setup']],
   ['Custom Quote','Custom Quote',['E-commerce or web apps','Custom features','Third-party integrations','Scope-based timeline']]
  ];
  const pricing = `<section class="website-pricing" aria-labelledby="website-pricing-title"><div class="specialties-heading"><h2 id="website-pricing-title">Transparent Packages</h2><p>Choose a starting point for your website project.</p></div><div class="website-pricing-grid">${websitePlans.map(([name,price,features],index)=>`<article class="website-plan ${index===1?'website-plan-featured':''}">${index===1?'<span class="website-plan-badge">Featured</span>':''}<h3>${esc(name)}</h3><p class="website-plan-price">${esc(price)}</p><ul>${features.map(feature=>`<li>${esc(feature)}</li>`).join('')}</ul><a class="plan-button" href="#service-enquiry" data-website-plan="${esc(name)}">${index===2?'Request Quote':'Choose Plan'}</a></article>`).join('')}</div><p class="note">Final scope, hosting and any third-party costs will be discussed before work begins.</p></section>`;
  const projectStages = [
   ['pin','Discovery','Discuss goals and requirements.'],
   ['web','UI/UX Design','Plan the layout and user experience.'],
   ['code','Development','Build and review the website.'],
   ['growth','Launch & Support','Prepare for launch and handover.']
  ];
  const clientProjects = [
   {name:'Akshay B2B Solutions',image:'../assets/akshay-b2b-homepage.png',url:'https://akshayb2bsolutions.com/',category:'Website Development',description:'A business registration and tax services website.'},
   {name:'Suruchi Food Training',image:'../assets/suruchi-food-training-homepage.png',url:'https://vishalsarkarofficial2-star.github.io/suruchifoodtraining-1.0/',category:'Food Training Website',description:'A culinary training website featuring cooking classes, workshops and class enquiries.'},
   {name:'Darjeeling Trails',image:'../assets/darjeeling-trails-homepage.png',url:'https://demobyvishal-debug.github.io/travel/',category:'Travel Website',description:'A travel website showcasing Darjeeling destinations, holiday packages and trip planning.'},
   {name:'Astro Ankush Ji',image:'../assets/astro-ankush-ji-homepage.png',url:'https://demobyvishal-debug.github.io/astrologi/',category:'Astrology Website',description:'An astrology consultation website presenting services, booking options and FAQs.'}
  ];
  const sampleReviews = [
   [5,'The homepage presents business registration services with clear navigation and prominent consultation options.'],
   [5,'The warm visual style introduces cooking classes and makes the booking options easy to spot.'],
   [4,'The travel imagery creates a strong first impression, with trip planning placed near the top.'],
   [5,'The distinctive astrology theme brings the consultation options and service information together.']
  ];
  websiteReviews = `<section class="wrap website-reviews" aria-labelledby="website-reviews-title">
  <div class="specialties-heading"><h2 id="website-reviews-title">Project Ratings &amp; Reviews</h2><p>Illustrative ratings and review drafts. Replace with client-approved feedback before publishing.</p></div>
  <div class="review-carousel"><div class="review-track" tabindex="0" aria-label="Project review carousel">
  ${clientProjects.map((project,index)=>{
    const [rating,review]=sampleReviews[index]||[0,'Review draft pending.'];

    return `<article class="review-card"><div class="review-stars" aria-label="Sample rating: ${rating} out of 5"><span aria-hidden="true">${'★'.repeat(rating)}${'☆'.repeat(5-rating)}</span> <b>${rating}/5</b></div><p>${esc(review)}</p><h3>${esc(project.name)}</h3><a href="${esc(project.url)}" target="_blank" rel="noopener">Visit website ${icon('arrow')}</a></article>`;
  }).join('')}</div><div class="review-controls"><button type="button" data-review-prev aria-label="Previous review">←</button><span class="review-position" aria-live="polite">1 / ${clientProjects.length}</span><button type="button" data-review-next aria-label="Next review">→</button></div></div></section>`;
  const showcase = `<section class="website-showcase" aria-labelledby="showcase-title"><div class="specialties-heading"><h2 id="showcase-title">How We Build Your Success</h2><p>From the first conversation to launch and support.</p></div><ol class="showcase-stages">${projectStages.map(([symbol,title,description],index)=>`<li><span class="stage-icon">${icon(symbol)}</span><strong>0${index+1} / ${esc(title)}</strong><p>${esc(description)}</p></li>`).join('')}</ol><div class="showcase-projects">${clientProjects.map(project=>`<article class="showcase-project"><a class="showcase-image" href="${esc(project.url)}" target="_blank" rel="noopener" aria-label="Visit ${esc(project.name)} website"><img src="${esc(project.image)}" alt="${esc(project.name)} homepage screenshot" loading="lazy"></a><div class="showcase-project-copy"><span class="showcase-category">${esc(project.category)}</span><h3>${esc(project.name)}</h3><p>${esc(project.description)}</p><a href="${esc(project.url)}" target="_blank" rel="noopener">Visit website ${icon('arrow')}</a></div></article>`).join('')}</div></section>`;
  body = body.replace('<p class="note">Scope and timelines depend', pricing + showcase + '<p class="note">Scope and timelines depend');
 }
 let serviceVideo = '';
 if (s.slug === 'website-development' || s.slug === 'gst-registration') {
  const videoFile = s.slug === 'gst-registration' ? 'gst-registration-ad2.mp4' : 'website-development-video.mp4';
  serviceVideo = `<div class="service-lead-video"><span class="eyebrow">VIDEO OVERVIEW</span><div class="video-frame"><video controls playsinline preload="metadata" aria-label="${esc(s.name)} video"><source src="../assets/${videoFile}" type="video/mp4">Your browser does not support video playback.</video></div></div>`;
 }
 const intro = `<span class="eyebrow">${esc(s.category)}</span><h1>${esc(s.name)}</h1><p class="lead">${esc(s.intro)}</p>${button('../contact.html?service='+s.slug,'Discuss this service')}`;
 const leadCopy = `<div class="service-lead-copy"><span class="eyebrow">${esc(s.category)}</span><h1>${esc(s.name)}</h1><p class="lead">${esc(s.intro)}</p><ul class="service-highlights">${s.items.slice(0,3).map(item=>`<li>${esc(item)}</li>`).join('')}</ul>${button('#service-enquiry','Enquire now')}</div>`;
 const specializedServices = `<section class="website-specialties" aria-labelledby="specialties-title"><div class="specialties-heading"><h2 id="specialties-title">Our Specialized Services</h2><p>Website development solutions tailored to your business goals.</p></div><div class="specialties-grid">${[
  ['shop','Shopify & E-Commerce','Online storefronts, product catalogues and checkout setup.'],
  ['web','WordPress & Business Sites','Business websites, blogs and content management.'],
  ['code','Custom Code & Web Apps','Bespoke web applications built around your workflow.'],
  ['crm','UI/UX Redesign & Speed','Improve usability, mobile layouts and page performance.'],
  ['funnel','Landing Pages & Funnels','Focused landing pages for campaigns and enquiries.'],
  ['payment','API & Payment Integration','Connect payment providers and business tools.']
 ].map(([symbol,title,description])=>`<article class="specialty-card"><span class="specialty-icon">${icon(symbol)}</span><div><h3>${esc(title)}</h3><p>${esc(description)}</p></div></article>`).join('')}</div></section>`;
 if (s.slug === 'gst-registration' || s.slug === 'website-development') {
  body = body.replace(intro, `<div class="service-lead-hero gst-lead-hero">${leadCopy}${serviceVideo}</div><div class="service-form-below gst-form-below">${serviceEnquiry(s)}</div>${s.slug==='website-development'?specializedServices:''}`);
 } else {
  body = body.replace(intro, `<div class="service-lead-hero ${serviceVideo?'has-video':''}">${leadCopy}${serviceEnquiry(s)}${serviceVideo}</div>`);
 }
 if (s.slug === 'website-development') {
  const questions = [
   ['How long does a typical website project take?','Timing depends on the number of pages, features, content and feedback. We can discuss a project timeline after reviewing your requirements.'],
   ['Do you provide post-launch maintenance and support?','Yes, ongoing updates and maintenance can be arranged. We will agree on the scope and support period before starting.'],
   ['Can you redesign our existing WordPress or Shopify site?','Yes. I can review your current site and discuss improvements to its layout, content and user experience.'],
   ['Will my website be mobile-friendly and SEO-optimised?','The design will adapt to mobile, tablet and desktop screens. Basic on-page SEO can be included in the agreed project scope.']
  ];
  body += websiteReviews + `<section class="wrap website-faq" aria-labelledby="website-faq-title"><h2 id="website-faq-title">Frequently Asked Questions</h2><div class="website-faq-list">${questions.map(([question,answer])=>`<details><summary>${esc(question)}</summary><p>${esc(answer)}</p></details>`).join('')}</div></section>`;
 }
 if (related.length) body+=`<section class="wrap section"><h2>Related services</h2>${cards(related,'../')}</section>`;
 if (s.slug === 'gst-registration') body = `<div class="gst-page">${body}</div>`;
 if (s.slug === 'website-development') body = `<div class="website-page">${body}</div>`;
 page('services/'+s.slug+'.html',s.name,body+cta('../'),'../');
}
page('portfolio.html','Portfolio',`<section class="wrap section inner">${crumb('','Portfolio')}<span class="eyebrow">SELECTED WORK</span><h1>Portfolio</h1><p class="lead">A look at a website I built for a client.</p><div class="projectcard"><a class="project-shot" href="https://akshayb2bsolutions.com/" target="_blank" rel="noopener" aria-label="Visit Akshay B2B Solutions"><img src="assets/akshay-b2b-homepage.png" alt="Akshay B2B Solutions website homepage screenshot" width="1882" height="911" loading="lazy"></a><div><span class="eyebrow">WEBSITE DEVELOPMENT</span><h2>Akshay B2B Solutions</h2><p>A website presenting business registration and tax services to prospective clients.</p><a class="button" href="https://akshayb2bsolutions.com/" target="_blank" rel="noopener">Visit website ${icon('arrow')}</a></div></div></section>${cta()}`,'','portfolio.html');
page('about.html','About',`<section class="wrap section inner">${crumb('','About')}<span class="eyebrow">ABOUT ME</span><h1>Vishal Sarkar</h1><p class="lead">Independent freelancer based in Mathabhanga, Cooch Behar, West Bengal.</p><div class="detailgrid"><article class="panel"><h2>What I do</h2><p>I help businesses build their digital presence through websites, mobile apps, CRM and custom software. I also offer digital marketing, marketplace management and registration assistance.</p><a class="textlink" href="services.html">Explore services ${icon('arrow')}</a></article><article class="panel"><h2>Business details</h2><p>Proprietorship</p><p>GSTIN · 19UEBPS4035G1ZY</p><p>Udyam · UDYAM-WB-05-0059217</p><p>Trade licence available</p></article></div></section>${cta()}`,'','about.html');
page('contact.html','Contact',`<section class="wrap section inner">${crumb('','Contact')}<span class="eyebrow">GET IN TOUCH</span><h1>Let’s discuss your project</h1><p class="lead">Tell me what you need or contact me directly.</p><div class="detailgrid contactgrid"><article class="panel"><h2>Contact details</h2><div class="contactitem">${icon('phonecall')}<div><b>Phone</b><a href="tel:+919907537245">+91 99075 37245</a><a href="tel:+919907994968">+91 99079 94968</a></div></div><div class="contactitem">${icon('mail')}<div><b>Email</b><a href="mailto:vishalsarkar.info@gamil.com">vishalsarkar.info@gamil.com</a></div></div><div class="contactitem">${icon('pin')}<div><b>Address</b><p>Mathabhanga, Cooch Behar, West Bengal 735303</p></div></div></article><article class="panel"><h2>Project enquiry</h2><form id="enquiry"><label>Your name<input name="name" required autocomplete="name"></label><label>Email or phone<input name="contact" required></label><label>Service<select name="service"><option value="">Select a service</option>${services.map(s=>`<option value="${s.slug}">${esc(s.name)}</option>`).join('')}</select></label><label>Project details<textarea name="message" rows="4" required></textarea></label><button class="button" type="submit">Prepare email ${icon('arrow')}</button><p class="note" id="formstatus" aria-live="polite">This opens your email app with the enquiry filled in.</p></form></article></div></section>`,'','contact.html');




