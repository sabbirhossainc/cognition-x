# site-metadata Specification

## Purpose

Defines how the app identifies itself to browsers, search engines and link previews (icons, page titles, descriptions, share cards, crawl rules and the web app manifest) while keeping private conversations out of search results.

## Requirements

### Requirement: App icons show the brand mark
The app SHALL use the brand mark (two intersecting circles in the brand primary and secondary colors) for all its icons: an SVG browser-tab icon that switches to the dark-theme brand shades when the browser prefers a dark color scheme, a `favicon.ico` with 16, 32 and 48px images, a 180px opaque Apple touch icon, and 192px and 512px icons for the web app manifest.

#### Scenario: Icon links on a page
- **WHEN** any page is loaded
- **THEN** its head links an `image/svg+xml` icon, the `image/x-icon` favicon, and a 180x180 `apple-touch-icon`, each showing the brand mark

#### Scenario: Default favicon path
- **WHEN** a client requests `/favicon.ico`
- **THEN** it receives an `image/x-icon` file showing the brand mark

#### Scenario: Dark browser UI
- **GIVEN** a browser whose color-scheme preference is dark
- **WHEN** it shows the SVG tab icon
- **THEN** the circles use the dark-theme brand shades

### Requirement: Page titles identify the page and the app
The home page title SHALL be "CognitionX — AI chat assistant". A conversation page title SHALL be the conversation's title followed by " · CognitionX".

#### Scenario: Home page
- **WHEN** a user opens `/`
- **THEN** the document title is "CognitionX — AI chat assistant"

#### Scenario: Conversation page
- **GIVEN** a conversation titled "time"
- **WHEN** a user opens its page
- **THEN** the document title is "time · CognitionX"

### Requirement: Pages carry a description and share cards
Every page SHALL include a meta description, an Open Graph card (type website, site name, title, description, URL, locale) and a Twitter `summary_large_image` card. Both cards SHALL use the same generated 1200x630 PNG share image, which shows the brand mark and the app name, with alt text.

#### Scenario: Link preview tags
- **WHEN** the home page is fetched
- **THEN** it has `og:title`, `og:description`, `og:url`, `og:type` = website, an `og:image` of 1200x630 `image/png` with `og:image:alt`, and `twitter:card` = summary_large_image with the same image

#### Scenario: Share image
- **WHEN** a client requests the share image URL from `og:image`
- **THEN** it receives a 1200x630 PNG showing the brand mark and "CognitionX"

### Requirement: Absolute URLs use the configured public origin
Canonical links, share-card URLs, the sitemap and the robots sitemap reference SHALL be absolute URLs on the origin set by `NEXT_PUBLIC_SITE_URL`. Without it, they SHALL use the Vercel production domain when available, and otherwise `http://localhost:3000`.

#### Scenario: Configured origin
- **GIVEN** `NEXT_PUBLIC_SITE_URL` is `https://example.com`
- **WHEN** the app is built
- **THEN** the home page canonical and `og:url` are `https://example.com`, `og:image` is on `https://example.com`, and the sitemap and robots.txt reference `https://example.com`

#### Scenario: No configuration
- **GIVEN** no site URL is configured and the app isn't on Vercel
- **THEN** those URLs use `http://localhost:3000`

### Requirement: Only the home page is offered to crawlers
The home page SHALL be indexable and carry a canonical link. `robots.txt` SHALL allow `/`, disallow `/api/` and `/conversation/`, and reference the sitemap. `sitemap.xml` SHALL list only the home page.

#### Scenario: robots.txt
- **WHEN** a crawler requests `/robots.txt`
- **THEN** it allows `/`, disallows `/api/` and `/conversation/`, and names the sitemap URL

#### Scenario: sitemap.xml
- **WHEN** a crawler requests `/sitemap.xml`
- **THEN** it lists exactly one URL, the home page

#### Scenario: Home page indexing
- **WHEN** the home page is fetched
- **THEN** its robots meta is `index, follow` and it has a canonical link to the home page

### Requirement: Conversations are never indexed
Every conversation page SHALL carry a robots meta of `noindex, nofollow`, so a shared or leaked conversation link is not indexed even if a crawler ignores robots.txt.

#### Scenario: Conversation robots meta
- **WHEN** an existing conversation's page is fetched
- **THEN** its robots meta is `noindex, nofollow`

### Requirement: The app has an installable web app manifest
The app SHALL serve a web app manifest with its name, short name, description, `start_url` of `/`, `standalone` display, theme and background colors, and the SVG, 192px and 512px icons, linked from every page.

#### Scenario: Manifest content
- **WHEN** a client requests the manifest linked from a page
- **THEN** it has name, short_name "CognitionX", description, start_url "/", display "standalone", and icons of sizes any (SVG), 192x192 and 512x512

### Requirement: Browser theme color follows the OS color scheme
Pages SHALL declare a theme color of the light background for a light OS color-scheme preference and the dark background for a dark one, and SHALL declare support for both color schemes.

#### Scenario: Theme color tags
- **WHEN** any page is fetched
- **THEN** it has `theme-color` `#ffffff` for `(prefers-color-scheme: light)`, `#0f0f10` for `(prefers-color-scheme: dark)`, and `color-scheme` `light dark`
