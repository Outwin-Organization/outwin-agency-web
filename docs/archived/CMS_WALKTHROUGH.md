# Outwin CMS Walkthrough Guide

This guide explains how to manage content in Sanity Studio and see changes live on the website.

## Table of Contents
1. [Accessing Sanity Studio](#accessing-sanity-studio)
2. [Adding a New Project](#adding-a-new-project)
3. [Adding a Blog Post](#adding-a-blog-post)
4. [Updating Homepage Content](#updating-homepage-content)
5. [Managing Site Settings](#managing-site-settings)
6. [How Revalidation Works](#how-revalidation-works)
7. [Troubleshooting](#troubleshooting)

---

## Accessing Sanity Studio

1. Navigate to your Sanity Studio URL:
   - **Local:** `http://localhost:3333`
   - **Production:** `https://your-project.sanity.studio`

2. Log in with your Sanity account credentials.

---

## Adding a New Project

### Step 1: Navigate to Projects
1. In the Studio sidebar, click **Project**
2. Click the **+ Create new** button

### Step 2: Fill in Content (Tab 1)
| Field | Description | Required |
|-------|-------------|----------|
| **Title** | Project name (5-100 chars) | ✅ |
| **Slug** | URL-friendly identifier (auto-generated) | ✅ |
| **Excerpt** | Short summary for cards (max 200 chars) | Recommended |
| **Description** | Detailed project description | Recommended |
| **Category** | Select from dropdown | Recommended |

### Step 3: Add Media (Tab 2)
| Field | Description |
|-------|-------------|
| **Main Image** | Primary project image (used in cards) |
| **Gallery** | Additional images for project detail page |
| **Video** | Optional - select Embed (YouTube/Vimeo) or Upload |

#### Adding a Video:
1. Click on **Project Video** to expand
2. Select **Video Type**: 
   - **Embed:** Paste YouTube/Vimeo URL
   - **Upload:** Upload MP4 file
3. Upload a **Poster** image (thumbnail)

### Step 4: Fill Details (Tab 3)
- **Client Name:** Client who commissioned the project
- **Year:** When the project was completed
- **Duration:** How long the project took
- **Technologies:** Tools/tech used (tags)
- **Live URL:** Link to live project
- **Challenge:** What problem did you solve?
- **Solution:** How did you solve it?
- **Results:** Key achievements (add multiple)
- **Featured:** Toggle ON to show on homepage

### Step 5: SEO (Tab 4 - Optional)
- **Meta Title:** Custom title for search engines
- **Meta Description:** Custom description for SEO
- **OG Image:** Custom image for social sharing

### Step 6: Publish
1. Click the green **Publish** button
2. Wait 30-60 seconds for revalidation
3. Refresh the live website to see changes

---

## Adding a Blog Post

### Step 1: Create New Post
1. Click **Post** in sidebar
2. Click **+ Create new**

### Step 2: Fill Required Fields
- **Title:** Blog post title
- **Slug:** Auto-generated from title
- **Excerpt:** Short preview text
- **Main Image:** Featured image
- **Author:** Select or create author
- **Body:** Rich text content (use Portable Text editor)

### Step 3: Publish
- Click **Publish** to make live

---

## Updating Homepage Content

The homepage is managed via the **Homepage** document type.

### Sections You Can Edit:

#### Hero Section
- Heading and subheading text
- Hero buttons (text, link, action type)
- Background image

#### Stats/Counters
- Label and value for each stat
- Dynamic source (auto-count projects/clients)

#### About Section
- Heading and highlighted heading
- Paragraph text
- Button text and link
- Side image

#### Reasons (Why Choose Us)
- Title and description for each reason
- Icon name

#### FAQs
- Select FAQ documents to display

#### Bottom CTA
- Heading, subheading, button text and link

#### Portfolio PDF
- Upload the portfolio PDF file

---

## Managing Site Settings

Navigate to **Site Settings** to manage:

- Company name and logo
- Favicon
- Portfolio PDF (global)
- Contact email and phone
- Social media links

---

## How Revalidation Works

### Automatic (Webhook)
When you publish content in Sanity:
1. Sanity sends a webhook to `/api/webhook/sanity`
2. The API identifies which pages to refresh
3. Pages are revalidated (ISR - Incremental Static Regeneration)
4. Next visitor sees updated content

### Manual Revalidation
If automatic doesn't work, trigger manually:

```bash
curl -X POST https://yourdomain.com/api/revalidate \
  -H "Authorization: Bearer YOUR_REVALIDATION_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"path": "/"}'
```

Paths you can revalidate:
- `/` - Homepage
- `/projects` - All projects
- `/projects/[slug]` - Specific project
- `/blogs` - All blog posts
- `/contact` - Contact page

---

## Troubleshooting

### Content Not Updating
1. **Wait 60 seconds** - ISR revalidation takes time
2. **Hard refresh** - Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
3. **Check webhook** - Verify Sanity webhook is configured correctly
4. **Manual revalidate** - Use the API endpoint

### Image Not Showing
1. Ensure image is uploaded (not just selected)
2. Check alt text is provided
3. Verify the image asset URL exists in Sanity

### Video Not Playing
1. For YouTube: Use full URL (not shortened)
2. For uploads: Ensure file is under 100MB
3. Verify poster image is uploaded

### Build Errors
1. Check Sanity connection in `.env.local`:
   ```
   NEXT_PUBLIC_SANITY_PROJECT_ID=your_id
   NEXT_PUBLIC_SANITY_DATASET=production
   ```
2. Verify all required fields are filled in Sanity

---

## Environment Variables Checklist

```env
# Sanity
NEXT_PUBLIC_SANITY_PROJECT_ID=26620ltj
NEXT_PUBLIC_SANITY_DATASET=production
SANITY_API_TOKEN=your_token

# Revalidation
REVALIDATION_TOKEN=your_secret_token
SANITY_WEBHOOK_SECRET=your_webhook_secret

# Site
NEXT_PUBLIC_SITE_URL=https://outwin.com
```

---

## Contact Support

If you encounter issues not covered here:
1. Check the terminal/console for error messages
2. Verify Vercel deployment logs
3. Contact the development team

---

*Last updated: January 2026*
