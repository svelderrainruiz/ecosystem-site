import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import mdx from '@astrojs/mdx';
import { site, base } from './site.config.mjs';

export default defineConfig({
  site,
  base,
  integrations: [
    starlight({
      title: 'Ecosystem',
      description: 'A standardized wiki for every member of the ecosystem, and what it measured.',
      // The home page's hero carries the direction block in front of it (src/data/direction.json).
      components: { Hero: './src/components/HomeHero.astro', Footer: './src/components/Footer.astro' },
      customCss: ['./src/styles/theme.css'],
      sidebar: [
        { label: 'Direction', link: '/direction/' },
        { label: 'Briefing: Spec-Driven Design', link: '/briefing/' },
        { label: 'Ecosystem', link: '/ecosystem/' },
        {
          label: 'Results',
          items: [
            { label: 'What was measured', link: '/results/' },
            { slug: 'results/north-star-business-case' },
          ],
        },
        {
          label: 'Members',
          items: [
            { slug: 'members/rsr-summary' },
            { slug: 'members/labview-benchmark-actor' },
            { slug: 'members/vi-history-suite' },
            { slug: 'members/lbabus' },
            { slug: 'members/repo-standards-review-consumer-kit' },
            { slug: 'members/ecosystem' },
            { slug: 'members/mprr-summary' },
          ],
        },
      ],
    }),
    mdx(),
  ],
});
