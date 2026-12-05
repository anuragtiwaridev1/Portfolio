# My Portfolio Website

This is a personal website that shows my skills, projects, experience and certificates. It has a dark look with purple and blue glow, a light/dark switch, a project slider, pop-up project stories and a contact form.

It has no database and nothing to install. It is built once into plain web files, and those files are put online for free.

---

## What is in this folder

| Name | What it is |
|---|---|
| `data/content.json` | **The one file you edit.** All the words, links and lists on the website live here. |
| `public/` | Pictures and other files: your photo, your resume, the small tab icon, the preview picture. |
| `src/` | The look (colours, layout) and the behaviour (buttons, slider, form). You do not need to touch this. |
| `build.js` | A small program that turns your content into the finished website. |
| `resumes/` | Six ready one-page resumes (PDF and the LaTeX file each came from): general, Full Stack, Cloud/Network/Security, Python/Data, AI/ML and QA Intern. Send the one that fits the job you are applying for. |
| `dist/` | **The finished website.** This is the folder that goes online. It is rebuilt every time you run the build. |

---

## Before you start

You need two free things on your computer:

1. **Node.js** (from nodejs.org, pick the "LTS" button). This runs the small build program.
2. A free **Cloudflare** account (cloudflare.com) to put the site online. Turn on two-step login for it.

---

## Step 1: Fill in your details

Open `data/content.json` in any text editor (Notepad or VS Code).

Your projects, experience, skills and education are already filled in from your resumes. Please read them once and correct anything that is wrong. Look for text that starts with **YOUR-** or **REPLACE_WITH**. Those are placeholders that must be replaced:

- `site.url`: the web address your site will have (you will know it after Step 6, then come back and fix it).
- `contact.formId`: the code from the contact form service (Step 3).
- `projects` links: add a GitHub or live link for each project when you have one (the `links` list is empty for now).
- The photo (Step 2).

Take care to keep the quote marks and commas exactly as they are. If the file breaks, the build will tell you.

Do not write your phone number or home address anywhere.

## Step 2: Check your resume and add your photo

1. The resume on the website is already in place (`public/resume.pdf`, the same as `resumes/Anurag_Tiwari_Resume.pdf`). It has your email, LinkedIn and GitHub but **no phone number and no home address**, on purpose.
2. To change a resume, edit its `.tex` file in the `resumes` folder and make a new PDF from it (for example in Overleaf, which is free and needs no install). Then copy the new PDF over `public/resume.pdf` if it is the general one.
3. The CGPA on the resumes and website says 9.01/10 (till 6th semester). Update it in `resumes/*.tex` and in `data/content.json` when you get new results.
4. Put your photo in the `public` folder. A small file is best, under 300 KB. If it is not called `photo.svg`, change the name next to `"photo"` in the content file. Also change the text next to `"photoAlt"` to describe the photo.

## Step 3: Set up the contact form

The contact form sends messages to your email without showing your email on the site. It uses a free service called FormSubmit.

1. Open the site once (see Step 5) and send a test message from the contact form. Before that, in `data/content.json`, you can temporarily put your email in `formId`. Only do this on your own computer and never put it online.
2. FormSubmit sends you an email asking you to confirm. Click the confirm button.
3. FormSubmit then sends you a long random code. Put **only that code** in the content file next to `"formId"`.
4. Make sure your own email address is **not** left anywhere in the files.

After the site is online, send yourself a real test message. Also check your spam folder, since the first message may land there.

## Step 4: Build the website

1. Open a terminal window inside this folder.
2. Type `node build.js` and press Enter.
3. It prints a list of anything you have not filled in yet. Keep fixing and rebuilding until it says **"No placeholders left."**

The finished website is now in the `dist` folder.

## Step 5: Look at it on your own computer

Open the `dist` folder and double-click `index.html`. Your browser will show the site. (The contact form will not work this way. It only works once the site is online.)

Check every section, try it on your phone, click every link, and try the light/dark switch.

## Step 6: Put it online for free (Cloudflare Pages)

1. Log in to Cloudflare and go to **Workers & Pages**, then choose to create a **Pages** project.
2. Choose **Connect to Git** and pick this repository (Portfolio).
3. When asked, fill in:
   - **Build command:** `node build.js`
   - **Build output folder:** `dist`
4. Press **Save and Deploy**. After a minute you get a free web address that ends in `.pages.dev`.
5. Put that address in `site.url` in the content file, save, and push the change. The site updates by itself.

If you prefer, you can skip Git and just upload the `dist` folder by hand in Cloudflare.

## Step 7: Check before you tell anyone

- Open the live site on a phone and on a computer.
- Send a test message through the contact form and make sure it arrives.
- Click every link and open every project story.
- Open your resume and your certificates and check they show no phone number, home address or other private details.
- Make sure two-step login is on for GitHub, Cloudflare and your email.

---

## How to change things later

1. Edit `data/content.json` (or swap a file in `public`).
2. Run `node build.js` again.
3. Save and push your changes to GitHub. Cloudflare updates the live site on its own.

## If something goes wrong

- **"Cannot find module" or nothing happens when you run the build:** Node.js is not installed, or you are in the wrong folder. Make sure the terminal is inside this project folder.
- **The build shows an error about the content file:** a quote mark or comma is missing or extra. Fix it and run the build again.
- **The Download Resume button is missing:** the file `public/resume.pdf` is not there yet.
- **Contact form says it is not set up:** the `formId` still has the placeholder text. Do Step 3.
- **Contact messages do not arrive:** check your spam folder, make sure you clicked the confirm email from FormSubmit, and make sure the code was copied exactly.
- **The site looks old after a change:** run the build again, push the change, then refresh the page with Ctrl+Shift+R (or Cmd+Shift+R on a Mac).

## Safety notes

- The website sends no information to anyone except the contact form messages, which go through FormSubmit.
- Do not put passwords, secret codes or your email address into any of these files.
- Before every update, check that nothing private slipped into the content, pictures or PDFs.
