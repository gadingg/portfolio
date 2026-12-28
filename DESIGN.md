---
name: Gading Public Showcase
description: A dark, artwork-led portfolio for creative marketing and practical problem solving.
colors:
  canvas: "#0c0e10"
  surface: "#171a1d"
  ink: "#f3f0e8"
  secondary: "#b6b8ae"
  accent: "#5ab2f7"
  line: "#353a3e"
  control-line: "#858a8e"
  accent-end: "#12cff3"
  accent-gradient: "linear-gradient(110deg, #5ab2f7, #12cff3)"
  dark-hover: "#252820"
typography:
  display:
    fontFamily: "Manrope, Arial, sans-serif"
    fontSize: "clamp(32px,8.1vw,96px)"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-.035em"
  headline:
    fontFamily: "Manrope, Arial, sans-serif"
    fontSize: "clamp(32px,4.3vw,58px)"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-.035em"
  title:
    fontFamily: "Manrope, Arial, sans-serif"
    fontSize: "clamp(27px,3.1vw,42px)"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-.035em"
  body:
    fontFamily: "Manrope, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.8
  label:
    fontFamily: "Manrope, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 700
  button:
    fontFamily: "Manrope, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "normal"
rounded:
  filter: "6px"
  control: "8px"
  artwork: "12px"
spacing:
  compact: "8px"
  control-gap: "12px"
  small: "16px"
  inset: "20px"
  group: "24px"
  block: "32px"
  section-mobile: "64px"
  section-desktop: "104px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.canvas}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "12px 18px"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "12px 18px"
  button-dark:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "12px 18px"
  filter:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.filter}"
    padding: "9px 14px"
  filter-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.canvas}"
  dialog:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.artwork}"
    padding: "20px"
---

# Design System: Gading Public Showcase

## Overview

**Creative North Star: "The Work Leads"**

A near-black charcoal canvas gives actual work the visual space to carry Gading's creative marketing and problem-solving identity. Warm white, broad Manrope lettering, and crisp Arctic Sprint sky-to-cyan actions make the interface confident without competing with the artwork. English headings and UI controls support case studies written in English or Indonesian.

This records the implemented public showcase, work collections, and case-study system, scoped by the showcase body class. It does not govern the admin or CV surfaces. The palette and component rules are extracted from `public/assets/css/showcase.css`, the public homepage, and the public collection and case-study components; page composition remains in the surface briefs.

**Key Characteristics:**
- Large artwork leads; homepage design and video showcases use a bottom title overlay, while archive captions remain outside.
- Confident sans headings and quieter, readable explanations.
- Flat charcoal surfaces, thin borders, and compact rectangular controls (`6px` filters, `8px` buttons/inputs, `12px` media frames).
- Arctic Sprint blue-to-cyan actions and emphasis (`#5ab2f7` → `#12cff3`), keeping admin amber (`#d9a64b`) separate.
- Small interaction responses that respect reduced motion.

## Colors

Warm off-white text and Arctic Sprint sky blue sit on charcoal neutrals.

### Primary
- **Arctic Sprint** (`accent` `#5ab2f7`, `accent-end` `#12cff3`): primary gradient actions, selected emphasis in headings, small functional icons, focus outlines, and interactive pipeline states. Its hover variant brightens primary controls.

### Neutral
- **Charcoal Canvas** (`canvas` `#0c0e10`): page foundation, text on bright buttons, and dark actions.
- **Dark Slate Surface** (`surface` `#171a1d`): card surfaces, archive frames, dialogs, and media recovery states.
- **Warm White** (`ink` `#f3f0e8`): headings, main content, and selected filters.
- **Quiet Sage** (`secondary` `#b6b8ae`): explanatory copy, captions, and supporting navigation.
- **Charcoal Line** (`line` `#353a3e`): section and content dividers.
- **Control Slate** (`control-line` `#858a8e`): interactive outlines and link underlines; deliberately clearer than structural dividers.

Artwork also uses cream, sage, lime, and sky as local image-composition colors. These are not additional interface accents.

**The Action and Emphasis Rule.** Use Arctic Sprint sky-to-cyan intentionally for interactive emphasis and primary controls without turning whole background surfaces neon.

## Typography

**Display Font:** Manrope, with Arial and sans-serif fallbacks.
**Body Font:** The same locally hosted Manrope family.

The system pairs broad, tightly spaced headings with relaxed paragraph leading. Static `400` (regular) and `800` (extrabold) `.ttf` files map to `400–600` and `700–900`; fallback fonts are compatibility behavior rather than a separate display identity.

### Hierarchy
- **Display:** the fluid, extra-bold hero role in the frontmatter.
- **Headline:** fluid section headings with balanced wrapping.
- **Title:** project headings, using the smaller fluid range.
- **Body:** explanatory paragraphs; their observed maximum widths range from 43ch to 65ch depending on context. Base body defaults are 16px with 1.65 leading; the recurring explanatory role is recorded above.
- **Label:** compact captions and definition labels. Supporting caption lines may use regular weight.
- **Button:** sentence-case, bold action labels with normal tracking.

Case-study page titles use `clamp(34px,5.5vw,72px)` with 1.12 leading above the phone breakpoint. Supporting narrative and dialog headings use smaller role-specific sizes rather than another font family.

About follows the complete Works group, including Visual Design and Branding & Video. Its headline uses 80% of the responsive Hero size with orange emphasis on the brief. The introductory paragraph is removed. The supplied quote uses regular-weight italic Manrope at 18–22px, 1.6 leading, no decorative quotation mark and a 20px gap before one explanatory paragraph. View CV retains its inline 44px file-icon link. Known legacy default copy normalizes on read without database writes or replacement of later custom edits. Current browser captures are unavailable.

At widths up to 599px, main section, collection, and case headings follow the existing mobile hero scale: `clamp(32px,8.1vw,48px)`, 1.08 leading, and -.035em tracking. At 390px this is 32px with a 34.56px line height. Main content paragraphs use 15px with 1.8 leading, including About, toolkit explanations, contact, work summaries, and case narrative. About's English statement is the explicit quote exception to phone body sizing: it uses the 20px-to-26px italic quote scale with 1.45 leading, while surrounding paragraphs retain the phone body scale. Works and capability subgroup headings use 24px with 1.25 leading; project and toolkit titles use 20px with 1.3 leading. Metadata, captions, controls, and compact pipeline node labels keep their distinct smaller roles. These phone overrides do not change the hero, desktop scale, fonts, copy, or interactions. See `docs/briefs/2026-10-19-grid-mobile-type.md`.

**The One Family Rule.** Keep display, explanation, navigation, and controls in Manrope; hierarchy comes from scale, weight, spacing, and color.

## Layout

Content shells stop at 1280px. Mobile shells subtract 40px from the viewport; from 600px they subtract 64px. The sticky header is full-width and aligns its desktop contents to the same maximum width.

The system is mobile-first. Work grids use one column below 600px, two from 600px, and three from 960px. At 960px, desktop navigation replaces the menu button, existing case-study feature stories become two columns, and the process pipeline changes from vertical to horizontal. Paragraph columns remain constrained for reading.

The homepage order is Hero, Selected Works (Website / Apps, Visual Design and Branding & Video), About including What I Do, How I Work, Tools, Contact / Footer. Existing anchor IDs and links remain. Canonical markup and saved CMS layouts use this order without duplicating or fabricating missing sections. The hero retains content-driven height. Selected Works uses 48px top padding below 960px and 64px above it; its bottom padding is 64px and 88px respectively. Child groups have no redundant dividers or top insets, with 64px separation below 960px and 80px above it. The Selected Works heading has a 32px gap before its first group, and the removed helper copy remains in stored values only. Group headings precede content by 24px; all three View all links share borderless styling, 44px targets, and same-row alignment. About uses 56px vertical padding below 960px and 72px above it; its capability group follows after 48px on mobile and 64px from 960px. Process sections retain the mobile and desktop section spacing. Repeated gaps and insets use the frontmatter rhythm. The homepage Visual Design showcase follows `docs/briefs/2026-10-20-works-bento-refinement.md`; What I Do follows `docs/briefs/2026-10-20-capabilities-reference-redesign.md`, superseding both the five-card screenshot bento and older disclosures.

At viewport widths up to 379px, each Works group heading stacks its View all destination below the title, left-aligned with a 12px gap. This preserves readable titles and comfortable controls on narrow phones.

## Elevation & Depth

Depth comes mainly from tonal surfaces, thin borders, artwork cropping, and space. Buttons have no shadow or backdrop blur. The sticky public header is solid at the top and uses a soft glass surface while scrolling; this owner-approved navigation exception does not extend to ordinary cards, buttons, dialogs, or admin surfaces. What I Do has a separate owner-approved exception: four lightly translucent capability cards with 12px backdrop blur, a thin warm-white border, and a subtle warm-orange radial glow. Their miniature geometric scenes use soft black shadows and dark tonal gradients. These treatments are confined to capability cards. Dialogs use a dark translucent backdrop (`#060706e8`), a surface fill, and a fine border.

### Shadow Vocabulary
- **Captured interface:** `0 18px 40px #172c2233` under the tilted Listing Hub screenshot. This belongs to the artwork composition, not ordinary controls or content containers.

**The Flat Interface Rule.** Keep interface surfaces flat by default; preserve soft screenshot shadows within artwork. The owner-approved scrolling header and four capability cards are scoped glass exceptions, not new treatments for ordinary controls or content rows.

## Shapes

Controls are compact rounded rectangles, not pills. Work imagery and dialogs use the artwork radius. Retained archive styles use the control radius for imagery and the filter radius for filters. Borders are one pixel. Large artwork clips to its frame; captions remain outside except for homepage design and video showcases, which use a bottom-aligned title treatment; only video carries a play label.

Line icons use current color, rounded stroke ends, and a standard 20px size with 1.7 stroke width. Compact contextual icons use 16px or 17px. Pair icons with visible action labels; the lightbox's previous and next controls instead carry accessible names. Carousel pause/resume controls use icons with state-specific `aria-label` and `title` text. The mobile menu trigger and footer social links are also icon-only: 24px Lucide icons inside at least 44px targets, with accessible names and tooltips. These controls have transparent backgrounds and no border or surrounding rectangle.

## Components

### Buttons and text links

Primary, outline, and dark buttons share a minimum 48px height, the button typography, and a 12px icon gap. Outline controls use the control border, then invert to warm white on hover. Dark controls appear on orange and lighten on hover. Pressing a button moves it down one pixel. Disabled buttons reduce opacity to .4 and remove that motion.

The homepage hero primary action is a compact contextual variant: minimum 44px height, 10px by 14px padding, 13px text, and a 10px icon gap. Its secondary destination is an inline text link rather than another filled control.

Text links have a persistent underline, at least 44px height, and change to orange on hover. Action groups wrap rather than conceal labels.

### Collection selection and retained filters

Collection navigation uses outline links that wrap; `aria-current="page"` selects the warm-white fill and dark text. Retained archive filter styles use at least 44px height, a visible outline, and `aria-pressed="true"` for the same selected treatment. Collection links are page destinations rather than in-place archive filters.

### Artwork and content containers

Case-study imagery forms large standalone surfaces beside story copy. Work cards use landscape 4:3 app artwork and 3:4 video thumbnails. Design images retain their intrinsic proportions, transparent frameless containers, and no hover zoom. App and design titles sit below the artwork. Video titles and “Watch video” sit at bottom left over a bottom-only dark scrim; this is a media-readability treatment, not a new interface gradient. Design imagery exposes an “Enlarge” action. Loading, empty, and recovery content retains readable text and a retry action where implemented; missing media gets an explicit message. Example content carries a visible “Data contoh” label.

Website / Apps combines thumbnail, title, description, and arrow CTA into one semantic destination link with no nested controls. Examples without destinations use one button for the whole unit. Hover and keyboard focus turn the title orange; the arrow moves slightly on hover, and pressing the unit offsets it one pixel. Project spacing exceeds the spacing within each unit.

Internal Listing Hub uses a single 4:3 cover presenting All Database and Personal Listing as two mobile apps within the same case study. The cover contains two complete graphite phones with actual white/green interfaces, restrained opposing perspective, and soft physical shadows on a forest-green studio background. These materials belong to the project artwork and do not change public interface tokens. Keep copy outside the thumbnail. The cover, concise Indonesian problem/solution/outcome, and separate app link blocks remain editable through Works CMS. Authored Listing Hub copy uses no em dash or en dash, and makes no unverified quantitative impact claims. See `docs/briefs/2026-10-19-listing-hub-mobile.md` for the asset-specific composition.

PROGRAM MBG uses a 4:3 mobile raster cover built from three real screens: point mechanism, the dominant central leaderboard, and admin input. Complete graphite phones, an indigo studio surface, and soft physical shadows present the original navy, teal, and gold game interface as project artwork only. Its chunky headings, participant photos, and screenshot point totals are not public interface tokens or measured business outcomes. Keep the cover and narrative editable through Works CMS; describe the activity, points, ranking, and admin-processed reward loop without invented results or em dashes and en dashes. The 4:3 cover keeps the full composition visible on cards and case pages. See `docs/briefs/2026-10-19-mbg-mobile.md` for the asset-specific composition.

Meta Ads Report uses a 4:3 close-up cover of a single white/silver framed display. A static, elevated white panel magnifies the existing Rekap Iklan menu and real batch metrics, while the underlying dashboard stays visible but subdued. Preserve actual screenshot labels, figures, and blue/green accents; the panel is an artwork focus treatment, not a new application feature or command menu. Soft physical shadows and white/silver materials belong to this artwork only; the portfolio retains its dark/orange identity and Manrope. The cover and concise description remain editable through Works CMS, while the existing case narrative, claims, and blocks remain intact. This supersedes the prior two-MacBook composition. See `docs/briefs/2026-10-19-meta-report-focus.md` for the asset-specific composition.

Daily App Gading replaces the portfolio name Mega App Gading. Its 4:3 cover uses one regular diagonal grid plane of actual white interface panels on pale white/silver. Every panel has parallel edges, uniform gutters, matching radii, and the same rotation, with no overlap or independently floating screens. The large central-lower Kanban panel anchors the composition, with Prompt Generator upper left, Link Library upper right, Watermark Generator lower right, and cropped neighboring tiles. Uniform soft physical shadows and original small purple, blue, and teal UI accents belong to the artwork, not public interface tokens. No device frames are used. This owner correction supersedes the former floating three-panel collage. Cover, title, description, and case content remain editable through Works CMS; existing case narrative is retained with the name updated. The canonical route is now `/work/dailyapp`; both `/work/daily-app-gading` and `/work/mega-app-gading` remain permanent legacy aliases. Keep the stable internal item ID and external application destination. See `docs/briefs/2026-10-19-grid-mobile-type.md` for the current artwork composition.

Homepage Visual Design shares the Branding & Video showcase track: 84% card columns on mobile, 46% from 600px, and 36% from 960px, with 16px gaps and start-aligned mandatory scroll snapping. Every design frame is rounded (12px) and 3:4; images use contain fitting to preserve original artwork without cropping or stretching. Title and category sit over a lower gradient treatment rather than below the frame. Design titles use clamp(22px,2.5vw,32px) with 1.2 leading; categories remain 12px. Available title destinations remain independent links beside the artwork button in the semantic structure, with a minimum 44px target; no nested action is introduced. Design artwork carries neither Watch video text nor a play icon. Its ordinary click opens the existing lightbox, and no visible Enlarge action or demo label appears. All published design works retain CMS order, and stored homepage layouts receive the same presentation. The design archive retains its uncropped artwork-first grid.

The design showcase now shares the three-second carousel controls, indicator, icon-only pause/resume, suspension conditions, and reduced-motion behavior described below. This supersedes the former manual-only gallery. Native swipe and trackpad remain, plus mouse dragging after a 6px threshold with temporary snap suspension and trailing-click suppression. The focusable named rail supports Arrow keys, Home, and End without duplicate arrow-key handling. The old Drag / Swipe hint is removed. Artwork retains a zoom-in cursor, subtle .88 hover opacity, visible focus, and reduced-motion transition removal. Current browser captures were unavailable, so this source-derived update does not assert visual finish approval.

Branding & Video retains scroll snapping, previous/next buttons, arrow keys, a position indicator, and three-second advancement with an icon-only pause/resume control. Hover and focus pause advancement only within the artwork list; the separate controls do not hold the timer paused. Resume starts a fresh three-second interval even while its control retains focus. Touch interaction pauses the carousel; hidden tabs, offscreen content, and open dialogs suspend advancement. Reduced motion starts the carousel paused and removes smooth movement; explicit Resume permits automatic advancement. Collection pages reuse the cards in a grid.

Owner-uploaded video cards add one active, muted inline preview with contain-fit framing and poster fallback. Visibility, reduced motion, hidden tabs and dialogs gate playback. Sources load only when eligible. Selection opens native controls and keeps optional Instagram access. Admin reuses upload controls for batch video drafts, automatic 960px JPEG posters, manual cover replacement and a scrubbed-frame action, without changing the card design. Uploads allow 40 MiB via private signed transfer with progress and one retry; gateway authorization precedes a one-hour playback redirect. See `docs/briefs/2026-10-21-video-cms.md`.

Works card descriptions show the opening sentence and occupy at most two lines, with overflow clipped by an ellipsis. The Selected Works introduction has the same two-line limit. Full descriptions remain available in the CMS and case studies; this is a compact preview treatment rather than a content limit.

Req Take Video uses a 4:3 white/silver studio cover with two real browser panels: a dominant schedule panel at left/back and a supporting pending-request panel at right/front. Keep the original teal interface, schedule details, request card, pagination, and submit action. Restrained shared perspective, fine silver-white browser chrome, and soft physical shadows belong to the artwork only. Exclude the former aqua environment, rings, podium/stage, ribbons, and sparkles. The complete cover uses contain framing on cards and case pages, and remains editable through Works CMS. Preserve the existing project title, slug, case narrative, and application destination. See `docs/briefs/2026-10-19-req-take-video.md` for the asset-specific composition.

### Navigation

Case-study continuation is one **Next Project** section containing exactly one whole-card destination in both standard and custom-layout cases. It follows existing published order and wraps the last project to the first; an absent next project renders nothing. Artwork, original title, two-line description, and one **Next Case Study** arrow CTA share a semantic link with no nested actions. No UP NEXT cue or alternative card remains. Viewport prefetch stays disabled, and short canonical URLs and loading/recovery behavior remain intact.

The footer reuses Selected Works' article, link, media, title, description, metadata, and destination class structure with the existing ProjectArtwork component. Selected Works is rendered through vanilla JavaScript, so this is reuse of its actual markup/CSS contract rather than an importable React card. No bespoke card skin or separate typography ramp is introduced. The media is 4:3 with 12px corners, followed by the shared title, two-line summary, and 44px CTA area. The card stays vertically stacked at every breakpoint inside the existing case narrative column. A shared Works heading accepts h2 and h3 with a 24px content gap; the footer starts 48px after narrative. Hover and focus use the same orange title, shared keyboard outline, arrow response, active response, and reduced-motion rules as Selected Works. The only bridge sizes ProjectArtwork inside the existing media frame. This supersedes Explore More Work and its former paired-card layout without changing other sections. Current browser captures remain unavailable, so this source-derived record carries no visual approval. See `docs/briefs/2026-10-20-single-next-project.md`.

The header remains sticky and solid at the top. Beyond 16px of scroll, supported browsers use a near-black translucent surface (`rgba(6,7,6,.76)`), 16px backdrop blur with 120% saturation, and a quiet bottom rule (`rgba(243,240,232,.14)`). Returning to the top restores the solid canvas. The same treatment covers homepage, collection, and case-study headers, including restored scroll positions. Unsupported browsers retain the opaque header; forced colors use a solid system canvas and system text divider. The .22s background and border-color transition is removed for reduced motion. Header geometry, touch targets, links, and dialog behavior do not change between states. Desktop links are quiet until hovered; the contact destination has stronger weight. Below the desktop breakpoint, header vertical padding is 8px around its 44px controls, giving a 60px header, with a 26px wordmark. A borderless hamburger icon opens mobile navigation. Its 44px target contains a 24px icon, turns orange on hover, and keeps the shared keyboard-focus outline. Mobile navigation opens a native dialog with large stacked links, separating rules, and a labelled close button. Preserve the skip link and native dialog keyboard behavior.

Footer Instagram and LinkedIn links use the same 24px icon scale and minimum 44px targets, arranged with a 12px gap. They inherit dark text on the orange contact surface and reduce opacity on hover. Retain accessible destination names, tooltips, and the contact surface's dark focus outline. An empty configured destination omits its link.

### Dialogs and disclosures

Menu, retained image, and work dialogs share the surface, border, inset, and large corner treatment. Widths are constrained to 540px, 1100px, and 1000px respectively and to the viewport minus 24px; their maximum height is the viewport minus 24px. Image previews contain images without cropping and expose previous/next controls. Work dialogs restore focus to the trigger on close. Video embeds load on selection and retain an external Instagram link.

What I Do uses four title-focused, title-only capability cards with the exact titles Creative Strategy & Digital Marketing; Visual Design & Branding; Web Apps & Digital Solutions; Generative AI & Automation. No descriptions, numbering, large raster screenshots, or false action targets appear. Decorative CSS geometry and Lucide symbols convey strategy tiles, typography/palette/layers, browser windows, and an AI workflow; scenes are hidden from assistive technology.

Cards stack on mobile within existing 20px page gutters. From 768px the first and last span two columns, with the middle pair sharing a row. Gaps are 12px mobile and 16px from 768px. Insets are 20px mobile and 24px from 768px; the existing desktop 32px outer gutters and maximum 1280px shell remain. The section follows About after 48px mobile or 64px desktop with 24px heading separation. Cards use 16px corners, warm-white fill at .025 alpha, a 1px warm-white border at .1 alpha, and 12px backdrop blur. An upper-left radial orange glow at .075 alpha and miniature-scene shadows are explicit local exceptions to the flat interface. Minimum heights are 204px mobile and 224px from 768px; the full-width cards use 176px from that breakpoint, with their scenes at right in 44% width and headings at left in 48%. Titles use 20px/1.3, 18px below 380px, and 24px from 768px, paired with 20px orange icons. GSAP settles each card once from a 12px offset and 0.8 opacity over 0.7s using expo.out; reduced motion and script failure keep static readable content.

Four versioned CMS title fields replace the previous presentation. Older layouts migrate at render time, applying the supplied titles once while preserving future migrated-title edits. Old descriptions and fifth-title values remain stored without production writes. A sanitizer-safe class marker preserves future saved visual edits, and repeated rendering does not duplicate cards. About retains its default canvas, no section border, and orange heading emphasis. Current browser captures are unavailable, so these source-derived rules do not assert visual approval. See `docs/briefs/2026-10-20-capabilities-reference-redesign.md`.

### Case loading and recovery

Case-study navigation shows the existing themed header immediately while a genuine request is pending. A visible status, Memuat studi kasus…, accompanies an aria-busy main region; decorative placeholders are hidden from assistive technology. The shell contains a title, short description, 4:3 cover, and three copy blocks. Placeholders use the existing surface fill and 12px corners, with a quiet 1.5-second ease-in-out sweep; this is a transient loading effect, not an entrance delay. Reduced motion removes the sweep entirely. Title width is capped at 720px with clamp(40px,7vw,80px) height, description at 520px/20px, and copy blocks at 128px height. Copy blocks stack below 768px and form three columns above it, with 16px gaps. Real content replaces the shell as soon as available.

A local error state retains the header, a clear heading and alert message, a Coba lagi retry button, and a Kembali ke karya link to /#work. It uses existing typography, secondary text, action treatments, and focus behavior, with no endless placeholder. Next Project links disable viewport prefetch; their destinations and whole-card semantics remain intact. Public routes use the short canonical names /work/listinghub, /work/metaads, /work/mbg, /work/dailyapp, and /work/reqvideo; six historical routes remain permanent 308 aliases. Published content is request-memoized and cached for 60 seconds with publish/order invalidation and an 8-second upstream deadline, while admin/draft reads remain uncached. These constraints support loading and recovery behavior without changing artwork, identity, section composition, or saved production data. Current source and HTTP checks are functional evidence only, without browser captures or visual approval. See `docs/briefs/2026-10-20-case-loading-short-slugs.md`.

### Interaction states

Focus outlines are orange, three pixels wide with a five-pixel offset; the contact surface changes the outline to near-black for visibility. Common color transitions take .2s. Artwork transforms take .5–.7s with the custom ease recorded in the sidecar. Hover image transformations run only on hover-capable devices when reduced motion is not requested. Reduced motion removes animations and transitions and disables smooth scrolling.

### Process pipeline

How I Work uses a continuous pipe with rounded elbows connecting five compact process modules. Each module carries a 24px Lucide icon, a subdued tabular sequence number from 01 to 05, and the existing title. There is no supporting introduction or step paragraph. The pipe has a structural outer stroke, a dark inner channel, and a thin orange progress core; this geometry belongs to the process component rather than general navigation or content rows.

Below 960px, modules alternate left and right along the vertical pipe within a 650px section. From 960px, modules alternate above and below the horizontal pipe within a 280px section. Modules use the artwork corner radius, a fine outline, and a flat canvas fill. Reached modules gain an orange outline and icon; future modules retain quiet icons.

GSAP ScrollTrigger fills the pipe in direct relation to native scrolling, with .35s scrub catch-up and no pinning. A small bright packet follows the leading edge only while progress lies between the endpoints. Reverse scrolling reverses both fill and packet; there is no idle loop. Without JavaScript or with reduced motion, the fully connected static pipe and all titles remain visible without the packet. This presentation is also applied to stored homepage layouts without changing their saved step titles. The surface-specific revision is recorded in `docs/briefs/2026-10-17-pipe-refinement.md`.

## Do's and Don'ts

### Do:
- **Do** preserve separate structural and interactive border colors.
- **Do** keep actual artwork prominent, with captions outside its frame except for homepage design and video showcase bottom title overlays.
- **Do** retain visible action labels, keyboard focus, and explicit loading or failure messages; menu, social, and carousel pause/resume controls use icons with accessible names and tooltips, with state-specific names for pause/resume.
- **Do** respect reduced motion and let mobile action groups wrap.
- **Do** preserve PROGRAM MBG's three real mobile screens in its 4:3 cover, keep its navy, teal, and gold inside the artwork, and retain CMS editing of cover and narrative. Treat screenshot points as interface content rather than outcome metrics; authored copy uses no em dash or en dash.
- **Do** present Meta Ads Report as a single white/silver display close-up with a static magnified Rekap Iklan panel over a subdued real dashboard. Use existing batch metrics and blue/green accents without inventing application features. Keep the cover and description CMS editable, preserve existing case claims and blocks, and retain the portfolio's dark/orange interface.
- **Do** use Daily App Gading as the portfolio name, preserve its aligned diagonal white/silver grid with parallel panels and uniform gaps, and keep original UI accents confined to artwork. Retain editable CMS fields, the existing narrative, and the legacy Mega App route alias.

- **Do** keep Req Take Video's two browser panels on a white/silver studio background with the larger schedule at left and the supporting request panel at right. Preserve teal UI and actual content, soft physical shadows, 4:3 contain framing, CMS image editing, and the existing title, slug, case narrative, and destination. Keep aqua environments, rings, stages, and sparkles out of this artwork.

### Don't:
- **Don't** turn local artwork colors into new interface accents.
- **Don't** apply the screenshot shadow to ordinary buttons, navigation, or content rows.
- **Don't** import legacy admin or CV styling into the public showcase system.
- **Don't** promote small pre-heading context lines or artwork kickers into a reusable heading pattern; these existing exceptions are not canonized by this document.

## Admin refinement, 18 October 2026

The public tokens above remain unchanged. The separate admin Overview and related control refinement is documented in [docs/design/admin-overview.md](docs/design/admin-overview.md); its dark/amber identity follows the existing admin surface.

Live editor: panel konten dan daftar bagian mengikuti identitas admin incumbent (Manrope, #151713, #f3f0e8, amber #d9a64b). Lihat `docs/briefs/2026-10-18-live-editor.md`. Pengaturan teknis disembunyikan; tampilan publik tidak didesain ulang.

Admin video settings use one always-open Video & Thumbnail glass card plus native Sumber Video and Pengaturan Tambahan disclosures. Thin boundaries, 12px corners, restrained blur, Lucide icons and down/up chevrons replace navigation-like triangles. Main insets are 24px desktop and 16px mobile; optional headers remain 64px touch targets. Whole-header keyboard interaction and focus outline preserve expansion semantics. See docs/briefs/2026-10-21-settings-cards.md.

All admin-owned disclosure summaries suppress native triangle markers and expose down/up chevrons. Overview reuses the shared settings card; case blocks keep their existing card boundary and add a consistent keyboard-operable chevron. Work visibility is labeled Tampilkan di portfolio with state-specific publish timing. Mobile action bars use an opaque admin canvas and wrap whole buttons, preserving complete action labels. Supporting copy is short, friendly Indonesian; save and publish remain distinct. See docs/briefs/2026-10-21-admin-clean-copy.md.

## Admin surface tokens

The public artwork-led type ramp above and the compact CMS are separate surfaces. The CMS preserves its dark navy canvas (`--admin-bg`), warm neutral text and amber primary action. Operational body/control text uses 13px, 14px and 15px; 12px is secondary status copy. Section titles use 18px/20px and page titles 28px/36px. Control/card radii use 6px/8px/12px/16px. Public orange is not substituted for the admin amber. These are intentional surface differences, not a reason to force the CMS into the public display scale.

All admin editors share saved/unsaved/unpublished publication rules. Draft autosaves after two seconds without input, with device backup during offline editing. Publish saves the latest changes and publishes in one action; work details publish only the selected work, while collection order and bulk changes retain a separate reviewed publication. Navigation asks only when neither server nor device holds the current edits. Website/CV and Portfolio show a contextual action bar; the visual editor uses the same state rules inside its compact toolbar. Mobile Website/CV uses a section selector. Hidden portfolio records are distinct from newly created drafts. Placeholder media stays editable, with visitor-facing setup instructions and example labels removed.

Public Works render usable initial cards from published content on the server. The same snapshot bootstraps gallery/player interactions without a second initial collection fetch. Runtime failures retain existing cards; retries and reduced-motion skeletons cover genuinely missing data. Demo flags remain internal so engagement continues excluding temporary entries.


Public copy refinement (2026-11-01): preserve the public visual system. Use concise English hero and action labels, factual Indonesian case narratives, and dynamic collection totals. How I Work retains title-only steps, with Design & Build using one combined palette and code icon. Remove default promotional footer copy; preserve owner-customized text and all project evidence. See docs/briefs/2026-11-01-public-copy.md.


About editorial refinement (2026-11-01): pair the introduction with overlapping fragments of ready published visual-design and app work. On mobile, place the collage between the headline and three short action lines. Retain the existing palette, Manrope type ramp endpoints, and artwork radius. Capability scenes use distinct finite GSAP sequences on viewport entry, replay on desktop hover, and remain static under reduced motion. See docs/briefs/2026-11-01-about-editorial-motion.md.

How I Work update: Observe → Brainstorm → Design & Build → Collaborate → Improve. Design & Build uses one combined palette/code glyph from the existing Lucide vocabulary.

Admin flow refinement (2026-11-02): use a single route-specific skeleton during initialization, with screen-reader status and no following visible loading paragraph. Works and Website & CV hydrate authenticated initial snapshots. Retain text for primary actions and navigation; repeated row edit/open, media-library and AI field-refresh actions use named 44px icons with focus feedback. Show publish controls for pending changes and keep one saved-status location. Contextual explanations use disclosures. Preserve navy/amber tokens and draft/publication semantics. See docs/briefs/2026-11-02-admin-flow.md.

Portfolio authoring refinement (2026-11-03): use a single-column form per content type, visible case-story fields, a shared media picker, compact video thumbnails, and optional disclosures for supporting content and settings. Card preview appears only on request; authenticated case previews open in a separate tab after pending changes save. Validation opens/focuses the relevant field. See docs/briefs/2026-11-03-editor-authoring.md.

Public palette refinement (2026-11-09): charcoal canvas and surfaces with warm orange for primary actions and small brand details. Active portfolio filters use off-white with dark text. Hero and Contact use a faint static silver radial light inspired by Moonlight Silver and Dark Radial Glow. Galleries retain quiet solid backgrounds. Contact is charcoal with an orange action and visible accent focus outline. Project hover uses a neutral border without a colored halo. Admin tokens and artwork colors remain unchanged.

Selected Works card consistency (2026-11-09): homepage app, design and video cards share the same surface, 16px desktop/12px mobile inset, border, radius, 3:4 portrait media stage and thumbnail/title/button rhythm. Homepage web-app descriptions remain visible, while design and video descriptions are omitted without changing project data. Artwork stays contained at its original proportions. Video titles move below the image. Artwork and video triggers extend over the card; optional design-detail links remain separate keyboard targets. Archive and dedicated gallery layouts are preserved.

Public language and card rhythm (2026-11-10): English navigation, controls, search, status and recovery messages. Indonesian project narratives are preserved. Selected Works uses a 16px thumbnail-to-title gap, 8px title-to-description gap and borderless text actions with 44px targets. Dialog and menu dismiss controls share a centered X in a 44px icon button with an accessible name.

Hero CTA trial (2026-11-10): only View portfolio uses a static Mint to Cyan gradient (#5ef0b5 to #45d9f5), with a lighter hover pair and charcoal text. Other public accents and buttons retain the existing palette.

Public Arctic Sprint system (2026-11-10): supersedes the hero-only color trials and warm orange interface accents. Shared validated site.palette tokens control background, surfaces, text, borders, gradient endpoints, button text and angle. Primary buttons and display emphasis use the gradient; small icons, borders, focus rings and animated packets use its blue/cyan stops. What I Do progress/palette and the How I Work SVG pipeline follow the tokens. CMS Website & CV > Color Palette offers live local preview, color/HEX controls, angle, contrast readout and reset. Existing publication/revision flow persists settings. Artwork and source-app screenshots retain their own colors; admin operational amber remains separate.

Arctic Sprint cleanup (2026-11-10): public body backgrounds receive the published canvas token without the legacy orange radial light. Legacy manifesto/meta and hover rules use palette tokens. Built-in Meta Ads and Daily App walkthroughs resolve to versioned clean MP4/WebP media; their four-step indicators are DOM overlays synced to video time and colored by --accent-gradient. Owner-uploaded videos retain their own configuration. Reduced-motion retains a static poster and initial indicator state.

Case and archive rhythm (2026-11-10): Back begins 20px below the mobile header and 24px on desktop, retaining a 44px target, then 12px/16px to the intro. Intro uses one stable column with 12px description spacing and 20px before equal-style app links. Cover precedes overview in standard and normalized CMS layouts; each block uses 32px separation. Portfolio count sits with the heading; horizontal pills replace the 2x2 control grid. Search retains an accessible hidden label and sits beside filters on desktop or beneath them on mobile.

Case moments (2026-12-28): each case earns one interaction taken from what its app does, never a shared effect. Meta Ads and PROGRAM MBG use the scroll camera; Twibbon moves a photo behind the event frame; Mockup Studio switches eight shirt colours rendered by the app itself; Spin Wheel redraws four teams; GMD Sporty keeps two phones in sync. Demo data is labelled as illustration. Copy still comes from the CMS, and a renamed chapter falls back to regular blocks. Text and demo share the 4:7 columns from 960px and stack below. Motion only shows what changed, runs once per action and is skipped with reduced motion.
