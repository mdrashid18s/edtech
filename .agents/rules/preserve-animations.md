# Mandatory Rule: Preserve Existing Animations, Features & Layout Hierarchy

## 1. Preserve Existing Animations & Components
- **Strict Requirement**: Never remove, delete, or replace existing animations, interactive components, 3D effects, or visual elements (e.g. `ClientWall` 3D tilted scrolling marquee, `WorkStack`, `TiltCard`, `PointerGlow`, and all rich transitions).
- **Content Integration**: When integrating new brief content or updating text, keep all existing animations and structural visual components fully active and intact.
- **No Downgrades**: Do not replace rich dynamic components with simplified or static versions.

## 2. Strict Home Page Section Layout Hierarchy (DO NOT REORDER)
The sections on the home page (`HomeClient.jsx`) must ALWAYS follow this exact order:
1. `<Hero />` — Full-bleed carousel hero with headline, subhead & CTAs
2. `<CapabilitiesTicker />` — Kinetic capabilities ticker strip placed directly beneath the Hero image
3. `<ClientStrip />` — "Trusted by Brands" compact single-row logo marquee strip
4. `<StatsSection />` — "Built to Deliver at Scale" (5+ Years, 80+, 15,000+ Sq. Ft., Pan-India)
5. `<WhatWeDo />` — "What We Do" 6 core pillars with cards and images
6. `<WorkStack />` & `<OurWork />` — Featured work with video banner and showcase gallery
7. `<WhyBrandBits />` — "Why BrandBits" core differentiators
8. `<ProcessSteps />` — 7-step process from Discover to Dismantle
9. `<IndustriesSection />` — Industries served
10. `<Testimonials />` — Client quotes
11. `<WhoWeAre />` — Who We Are company narrative
12. `<TrustedByClients />` — **"Brands We've Worked With"** featuring the full-bleed 25° tilted 3D looping logo wall (`ClientWall`). MUST ALWAYS remain placed directly above `CTASection`.
13. `<CTASection />` — "Planning Your Next Exhibition or Event?" call-to-action banner right before the footer.
